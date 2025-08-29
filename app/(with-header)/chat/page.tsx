"use client";
import { useState, useEffect, useRef } from "react";
import { Mic, Send, Square, Loader2, CheckCircle } from "lucide-react";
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
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summary, setSummary] = useState<string>(
    "Patient John Doe consulted for chest pain.\n\nDiagnosis: Possible gastritis, ECG normal.\nPrescription: Antacids, dietary changes, follow-up in 2 weeks."
  );
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);
  const [approving, setApproving] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [sending, setSending] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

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

  const avatarMap = {
    doctor: "https://i.pravatar.cc/40?img=12",
    patient: "https://i.pravatar.cc/40?img=32",
  };

  // Fetch messages + setup WS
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

  // AUDIO WS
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

  // MIC HANDLING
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
    if (listening) stopMic();
    else startMic();
  }

  async function sendMessage() {
    if (!input.trim()) return;

    if (role === "patient") {
      const newMsg = { id: Date.now(), role, text: input };
      await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMsg),
      });
    } else if (role === "doctor") {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, text: input }),
      });
      await res.json();
    }

    setInput("");
    setInterim("");
  }

  // Utils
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

  // ---- SUMMARY FLOW ----
  async function handleGenerateSummary() {
    setShowSummaryModal(true);
    setLoadingSummary(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/generate-summary`
      );
      const data = await res.json();
      setSummary(
        data.summary ||
          "Patient John Doe consulted for chest pain.\n\nDiagnosis: Possible gastritis, ECG normal.\nPrescription: Antacids, dietary changes, follow-up in 2 weeks."
      );
    } catch {
      setSummary("Failed to fetch summary.");
    } finally {
      setLoadingSummary(false);
    }
  }

  async function handleApprove() {
    alert("Waiting for API's")
    // setApproving(true);
    // setTimeout(() => {
    //   setApproving(false);
    // }, 1500);
  }

  async function handleSendEmail() {
    if (!email.trim()) return;
    setSending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/send-email`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, summary }),
        }
      );
      if (res.ok) {
        setSuccess(true);
        setTimeout(() => {
          setShowSummaryModal(false);
          setSuccess(false);
          setEmail("");
        }, 2000);
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <div className="flex justify-end gap-3 p-3 bg-gray-100 border-b text-sm">
        <button
          onClick={handleGenerateSummary}
          className="px-3 py-1 rounded-lg bg-blue-500 text-white text-xs hover:bg-blue-600"
        >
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
                    unoptimized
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
                    unoptimized
                    className="w-8 h-8 rounded-full"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>
      {/* ====== MODAL ====== */}
      <AnimatePresence>
        {showSummaryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0  bg-opacity-40 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="relative bg-white p-6 rounded-2xl shadow-lg w-96"
            >
             
              <h2 className="text-lg font-semibold mb-3">Generated Summary</h2>
            
             <button
           
                onClick={() => setShowSummaryModal(false)}
                className="absolute top-3 right-3 text-gray-500 cursor-pointer hover:text-gray-600"
              >
                ✕
              </button>  {loadingSummary ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="animate-spin w-6 h-6 text-blue-500" />
                </div>
              ) : (
                <p className="text-sm text-gray-700 mb-4">
                  {!loadingSummary && (
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="w-full p-2 border rounded-lg text-sm h-40 resize-none focus:outline-none focus:ring focus:ring-blue-300 mb-4"
                    />
                  )}
                </p>
              )}

              {!approving && !email && !success && (
                <button
                  onClick={handleApprove}
                  className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white"
                >
                  {approving ? "Approving..." : "Approve"}
                </button>
              )}

              {approving && (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="animate-spin w-6 h-6 text-green-500" />
                </div>
              )}

              {!approving && !success && email !== "" && (
                <div className="space-y-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter patient email"
                    className="w-full p-2 border rounded-lg text-sm"
                  />
                  <button
                    onClick={handleSendEmail}
                    disabled={sending}
                    className="w-full py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex justify-center items-center"
                  >
                    {sending ? (
                      <Loader2 className="animate-spin w-5 h-5" />
                    ) : (
                      "Send Email"
                    )}
                  </button>
                </div>
              )}

              {success && (
                <div className="flex flex-col items-center justify-center py-4 text-green-600">
                  <CheckCircle className="w-10 h-10 mb-2" />
                  <p>Email sent to {email}</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
