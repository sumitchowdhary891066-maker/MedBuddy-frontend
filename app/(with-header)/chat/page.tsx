"use client";
import { useState, useEffect, useRef } from "react";
import { Mic, Send, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// Type for a message
interface Message {
  id: number;
  role: string;
  text: string;
}

export default function ChatApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [autoSimplify, setAutoSimplify] = useState<boolean>(true);
  const [listening, setListening] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [interim, setInterim] = useState("");
  const audioWsRef = useRef<WebSocket | null>(null);
  const chatWsRef = useRef<WebSocket | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const workRef = useRef<{
    audioCtx: AudioContext | null;
    source: MediaStreamAudioSourceNode | null;
    processor: AudioWorkletNode | null;
    wsReady: boolean;
  }>({
    audioCtx: null,
    source: null,
    processor: null,
    wsReady: false,
  });

  useEffect(() => {
    const storedRole: string | null = sessionStorage.getItem("user_type");
    setRole(storedRole);
  }, []);

  console.log("Role", role);
  const avatarMap = {
    doctor: "https://i.pravatar.cc/40?img=12", // doctor image
    patient: "https://i.pravatar.cc/40?img=32", // patient image
  };

  // Load existing messages and setup chat WS
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/messages`)
      .then((r) => r.json())
      .then(setMessages)
      .catch(console.error);

    const chatWs = new WebSocket(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/ws/chat`
    );
    chatWs.onmessage = (evt) => {
      const data = JSON.parse(evt.data);
      if (data.type === "final_message") {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.id === data.id)) return prev;
          return [...prev, data];
        });
      }
    };
    chatWsRef.current = chatWs;

    return () => {
      try {
        chatWs.close();
      } catch {}
      stopMic();
    };
  }, []);
  // Initialize Audio WS for given role
  useEffect(() => {
    if (!listening) return;
    const audioWs = new WebSocket(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/ws/audio?role=${role}`
    );
    audioWs.binaryType = "arraybuffer";
    audioWs.onopen = () => {
      workRef.current.wsReady = true;
    };
    audioWs.onmessage = (evt) => {
      const data = JSON.parse(evt.data);
      if (data.type === "transcript") {
        if (data.mode === "interim") {
          setInterim(data.text);
        } else if (data.mode === "final") {
          setInterim("");
          setInput((prev) => {
            // Avoid duplicate: only append if not already ending with this text
            if (prev.endsWith(data.text)) return prev;
            return prev ? prev + " " + data.text : data.text;
          });
        }
      }
    };
    audioWs.onclose = () => {
      workRef.current.wsReady = false;
    };
    audioWsRef.current = audioWs;
    return () => {
      try {
        audioWs.close();
      } catch {}
    };
  }, [role, listening]);
  // Start microphone
  async function startMic() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass: typeof AudioContext =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const audioCtx = new AudioContextClass({ sampleRate: 48000 });
      await audioCtx.audioWorklet.addModule("/pcm-processor.js");
      const processor = new AudioWorkletNode(audioCtx, "pcm-processor");

      processor.port.onmessage = (event) => {
        const float32Array = event.data;
        const downsampled = downsampleBuffer(
          float32Array,
          audioCtx.sampleRate,
          16000
        );
        const pcm16 = floatTo16BitPCM(downsampled);
        if (audioWsRef.current?.readyState === WebSocket.OPEN) {
          audioWsRef.current.send(pcm16.buffer);
        }
      };

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(processor);
      processor.connect(audioCtx.destination);

      workRef.current.audioCtx = audioCtx;
      workRef.current.source = source;
      workRef.current.processor = processor;

      setListening(true);
    } catch (err) {
      console.error("Mic error:", err);
      alert("Allow microphone access to test real-time transcription.");
    }
  }

  function stopMic() {
    try {
      workRef.current.processor?.disconnect();
      workRef.current.source?.disconnect();
      workRef.current.audioCtx?.close();
    } catch {}
    workRef.current.processor = null;
    workRef.current.source = null;
    workRef.current.audioCtx = null;
    setListening(false);
  }

  function toggleMic() {
    if (listening) {
      stopMic();
    } else {
      startMic();
    }
  }
  async function sendMessage() {
    if (!input.trim()) return;

    if (role === "patient") {
      // Directly add patient message
      const newMsg = { id: Date.now(), role, text: input };
      // setMessages((prev) => [...prev, newMsg]);

      // still notify backend (optional, for WS sync)
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMsg),
      });
    } else if (role === "doctor") {
      // Send to backend for modification
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, text: input }),
      });
      const msg = await res.json();
      console.log("msg", msg);
      // Only after response, update UI
      // setMessages((prev) => [...prev, msg]);
    }

    setInput("");
    setInterim("");
  }

  console.log("message ", messages);
  // Downsample + convert utilities
  function downsampleBuffer(
    buffer: Float32Array,
    sampleRate: number,
    outSampleRate: number
  ) {
    if (outSampleRate === sampleRate) return buffer;
    const sampleRateRatio = sampleRate / outSampleRate;
    const newLength = Math.round(buffer.length / sampleRateRatio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;
    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * sampleRateRatio);
      let accum = 0,
        count = 0;
      for (
        let i = offsetBuffer;
        i < nextOffsetBuffer && i < buffer.length;
        i++
      ) {
        accum += buffer[i];
        count++;
      }
      result[offsetResult] = accum / count || 0;
      offsetResult++;
      offsetBuffer = nextOffsetBuffer;
    }
    return result;
  }

  function floatTo16BitPCM(float32Array: Float32Array) {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < float32Array.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return new Uint8Array(buffer);
  }
  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="flex justify-end gap-3 p-3 bg-gray-100 border-b text-sm">
        <button className="px-3 py-1 rounded-lg bg-blue-500 text-white text-xs hover:bg-blue-600">
          Generate Summary
        </button>
        <button
          onClick={() => setAutoSimplify(!autoSimplify)}
          className={`px-3 py-1 rounded-lg text-xs transition ${
            autoSimplify
              ? "bg-green-500 text-white hover:bg-green-600"
              : "bg-gray-300 text-gray-800 hover:bg-gray-400"
          }`}
        >
          {autoSimplify ? "Disable Simplify" : "Enable Simplify"}
        </button>
      </div>

      {/* CHAT ROOM */}
      <div className="flex-1 max-h-[70%] overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((msg, index) => {
            const isSelf = msg.role === role;
            const senderLabel =
              msg.role.charAt(0).toUpperCase() + msg.role.slice(1);

            return (
              <motion.div
                key={`${msg.id}-${index}`} // ✅ unique key
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex items-start gap-2 ${
                  isSelf ? "justify-end" : "justify-start"
                }`}
              >
                {!isSelf && (
                  <Image
                    src={avatarMap[msg.role as "doctor" | "patient"]}
                    alt={`${msg.role} avatar`}
                    width={10}
                    height={10}
                    className="w-8 h-8 rounded-full"
                  />
                )}

                <div
                  className={`max-w-[70%] p-3 rounded-2xl shadow-sm text-sm relative ${
                    isSelf
                      ? "bg-blue-500 text-white ml-auto"
                      : "bg-gray-100 text-gray-800 mr-auto"
                  }`}
                >
                  {!isSelf && (
                    <div className="absolute -top-5 left-0 text-xs text-gray-500 font-medium">
                      {senderLabel}
                    </div>
                  )}
                  {msg.text}
                </div>

                {isSelf && (
                  <Image
                    src={avatarMap[msg.role as "doctor" | "patient"]}
                    alt={`${msg.role} avatar`}
                    width={10}
                    height={10}
                    className="w-8 h-8 rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      <div className="p-3 bg-white border-t shadow">
        {interim && (
          <div style={{ fontSize: 12, color: "#888" }}>Interim: {interim}</div>
        )}

        <div className="flex items-center">
          {/* Mic toggle */}
          <button
            onClick={toggleMic}
            className={`p-2 rounded-full transition ${
              listening ? "bg-red-100" : "hover:bg-gray-100"
            }`}
          >
            {listening ? (
              <Square className="w-5 h-5 text-red-600" />
            ) : (
              <Mic className="w-5 h-5 text-gray-600" />
            )}
          </button>

          {/* Text input */}
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or speak your message..."
            className="flex-1 mx-2 p-2 rounded-lg border text-sm resize-none focus:outline-none focus:ring focus:ring-blue-300"
          />

          {/* Send button */}
          <button
            onClick={sendMessage}
            className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 transition"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="mt-2 text-xs text-gray-500">
          Auto-simplify: {autoSimplify ? "Enabled" : "Disabled"}
        </div>
      </div>
    </div>
  );
}
