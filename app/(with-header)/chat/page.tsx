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
  const [sessionId, setSessionId] = useState<string | null>("");
  const [sessionClosed, setSessionClosed] = useState<boolean>(false);
  const [sessionMsg, setSessionMsg] = useState<string | null>("");
  const [sessionMsgPopup, setSessionMsgPopup] = useState<boolean>(false);
  const [createSessionLoader, setCreateSessionLoader] =
    useState<boolean>(false);
  const [closeSessionLoader, setCloseSessionLoader] = useState<boolean>(false);
  const [patientSessionClosePopup, setPatientSessionClosePopup] =
    useState<boolean>(false);
  const [sessionPopup, setSessionPopup] = useState<boolean>(true);
  const[ TypingLoader,setTypeLoader] = useState<boolean>(false)
  const [step, setStep] = useState<"summary" | "approve" | "email" | "success">(
    "summary"
  );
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
    if (!sessionId) return;
    const chatWs = new WebSocket(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/ws/chat/${sessionId}`
    );
    setSessionPopup(false);
    chatWs.onmessage = (evt) => {
      const data = JSON.parse(evt.data);

      if (data.type === "final_message") {
        setMessages((prev) => {
          if (prev.some((m) => m.id === data.id)) return prev;
          return [...prev, data];
        });
      }

      if (data.type === "session_closed") {
        setPatientSessionClosePopup(true);
      }
    };
    chatWsRef.current = chatWs;

    return () => {
      try {
        chatWs.close();
      } catch {}
      stopMic();
    };
  }, [sessionId]);

  async function closeSession() {
    if (!sessionId) return alert("No active session to close.");
    setCloseSessionLoader(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/close_session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.detail || "Failed to close session");
        return;
      }
      // Reset frontend state
      setMessages([]);
      setInput("");
      setInterim("");
      setSessionClosed(true);
      // setSessionPopup(true) Hold for Summary genration

      // Close WebSockets
      try {
        chatWsRef.current?.close();
      } catch {}
      try {
        audioWsRef.current?.close();
      } catch {}
      stopMic();

      if (res.ok) {
        setSessionMsg("Session closed successfully");
        setSessionMsgPopup(true);
         setCloseSessionLoader(false);
      }
    } catch (err) {
      console.error("Close session error:", err);
      alert("Failed to close session");
    }
  }
  console.log("message", messages);
  console.log("session id", sessionId);
  console.log("message", messages);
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
    if (!sessionId) {
      alert("Session not initialized yet. Wait for connection.");
      return;
    }
    try {
      if (role === "patient") {
        const newMsg = { role, text: input, session_id: sessionId };
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newMsg),
        });
        //  if(res.ok){
        // setTypeLoader(false);
        // }
      } else if (role === "doctor") {
         setTypeLoader(true);
        const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role, text: input, session_id: sessionId }),
        });
        await res.json();
        if(res.ok){
        setTypeLoader(false);
        }
      }

      setInput("");
      setInterim("");
    } catch (err) {
      console.error("Send exception:", err);
    }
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
    setSessionMsgPopup(false);
    setShowSummaryModal(true);
    setLoadingSummary(true);
    try {
      const req = {
        session_id: sessionId,
      };

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/summarize_session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req),
        }
      );
      const data = await res.json();
      console.log("/summarize_session data ", data);
      setSummary(data.summary);
    } catch {
      setSummary("Failed to fetch summary.");
    } finally {
      setLoadingSummary(false);
    }
  }

  async function handleApprove() {
    // alert("Waiting for API's");
    setApproving(true);
    setTimeout(() => {
      setApproving(false);
    }, 1500);
  }

  async function handleCreateSession() {
    setCreateSessionLoader(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/create_session`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ doctor_id: 1, patient_id: 2 }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        console.log(data, "ressssssss");
        // setSessionPopup(false); after the websocket is connected
        setCreateSessionLoader(false);
        setSessionId(data.session_id);
        // setTimeout(() => {
        //   setShowSummaryModal(false);
        //   setSuccess(false);
        //   setEmail("");
        // }, 2000);
      }
    } finally {
      setSending(false);
    }
  }
  async function handleGetActiveSessionId() {
    setCreateSessionLoader(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/get_active_session/${1}/${2}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        }
      );
      if (!res.ok) {
        // API returned an error (404, 500, etc.)
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.detail);
        throw new Error(
          errorData.detail || `Request failed with status ${res.status}`
        );
      }
      const data = await res.json();
      console.log("✅ Active session found:", data);

      // Example: save sessionId in state so websocket can use it
      if (data.session_id) {
        setSessionId(data.session_id);
      }
    } finally {
      setCreateSessionLoader(false); // Always stop loader
    }
  }

  async function handleSendEmail() {
    if (!email.trim()) return;
    setSending(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/send-summary-emails`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversation_id: sessionId,
            patient_email: email,
            patient_summary: summary,
          }),
        }
      );
      if (res.ok) {
        setSuccess(true);
        setStep("success");
        setTimeout(() => {
          setShowSummaryModal(false);
          setSuccess(false);
          setEmail("");
          setStep("summary");
          setSessionPopup(true);
        }, 3000);
      }
    } finally {
      setSending(false);
    }
  }

  const TypingIndicator = ({ sender }: { sender: string }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-start gap-2 justify-start"
    >
      <Image
        src={avatarMap[sender as "doctor" | "patient"]}
        alt={`${sender} avatar`}
        width={10}
        height={10}
        unoptimized
        className="w-8 h-8 rounded-full"
      />

      <div className="bg-gray-200 px-3 py-2 rounded-2xl text-gray-600 text-sm flex gap-1">
        <motion.span
          className="w-2 h-2 bg-gray-500 rounded-full"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1, delay: 0 }}
        />
        <motion.span
          className="w-2 h-2 bg-gray-500 rounded-full"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
        />
        <motion.span
          className="w-2 h-2 bg-gray-500 rounded-full"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
        />
      </div>
    </motion.div>
  );
};


  return (
    <div className="flex flex-col bg-gray-50" style={{ height: "100%" }}>
      <div
        className={` ${
          role === "doctor"
            ? "flex justify-end gap-3 p-3 bg-gray-100 border-b text-sm"
            : "border-b"
        }`}
      >
        {/* addon feature not required in POC */}

        {role === "patient" ? (
          <></>
        ) : (
          // <button
          //   onClick={() => setAutoSimplify(!autoSimplify)}
          //   className={`px-3 py-1 rounded-lg text-xs transition ${
          //     autoSimplify
          //       ? "bg-green-500 text-white hover:bg-green-600"
          //       : "bg-gray-300 text-gray-800 hover:bg-gray-400"
          //   }`}
          // >
          //   {autoSimplify ? "Disable Simplify" : "Enable Simplify"}
          // </button>
          <></>
        )}
        {role === "doctor" ? (
          <button
            onClick={closeSession}
            disabled={approving} // disable button while approving
            className=" py-1 px-3 rounded-lg bg-red-500 hover:bg-red-600 cursor-pointer text-white flex items-center justify-center gap-2"
          >
            {closeSessionLoader ? (
              <>
                <Loader2 className="animate-spin w-5 h-5 text-white" />
                Closing Session...
              </>
            ) : (
              "Close Session"
            )}
          </button>
        ) : (
          <></>
        )}
      </div>

      {/* CHAT ROOM */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
            {TypingLoader && <TypingIndicator sender={role === "doctor" ? "patient" : "doctor"} />}
        </AnimatePresence>

        <div ref={messagesEndRef} />
      </div>
      {/* ====== MODAL ====== */}
      <AnimatePresence>
        {sessionMsgPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-opacity-40 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="relative bg-white p-8 rounded-2xl shadow-xl w-[450px] text-center"
            >
              {/* Content */}
              <div className="flex flex-col items-center space-y-4">
                <p className="text-lg font-medium text-green-600">
                  {sessionMsg}
                </p>
                <button
                  onClick={handleGenerateSummary}
                  disabled={sending}
                  className="w-full py-3 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex justify-center items-center text-base font-medium"
                >
                  {loadingSummary ? (
                    <Loader2 className="animate-spin w-5 h-5" />
                  ) : (
                    "Generate Summary"
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* generate summary -> enter email -> send email-> return to start conversation */}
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
               {step !== "success" && step !== "email" && (<h2 className="text-lg font-semibold mb-3">Generated Summary</h2>)}
              <button
                onClick={() => {
                  setShowSummaryModal(false);
                  setSessionPopup(true);
                }}
                className="absolute top-3 right-3 text-gray-500 cursor-pointer hover:text-gray-600"
              >
                ✕
              </button>

              {/* STEP 1: Summary */}
              {step === "summary" && (
                <>
                  {loadingSummary ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="animate-spin w-6 h-6 text-blue-500" />
                    </div>
                  ) : (
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      className="w-full p-2 border rounded-lg text-sm h-40 resize-none focus:outline-none focus:ring focus:ring-blue-300 mb-4"
                    />
                  )}
                  <button
                    onClick={() => setStep("email")}
                    className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white"
                  >
                    Approve
                  </button>
                </>
              )}

              {/* STEP 2: Email Input */}
              {step === "email" && (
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
                    className="w-full py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex justify-center items-center gap-2"
                  >
                    {sending ? (
                      <Loader2 className="animate-spin w-5 h-5" />
                    ) : (
                      "Send Email"
                    )}
                  </button>
                </div>
              )}

              {/* STEP 3: Success */}
              {step === "success" && (
                <div className="flex flex-col items-center justify-center py-4 text-green-600">
                  <CheckCircle className="w-10 h-10 mb-2" />
                  <p>Email sent to {email}</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* create session -> for doctor -> and patient-> connect on same room */}
      <AnimatePresence>
        {sessionPopup && role === "doctor" ? (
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
              {/* STEP 1: Summary */}
              {sessionPopup && (
                <button
                  onClick={handleCreateSession}
                  disabled={approving} // disable button while approving
                  className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2"
                >
                  {createSessionLoader ? (
                    <>
                      <Loader2 className="animate-spin w-5 h-5 text-white" />
                      Start Session...
                    </>
                  ) : (
                    " Start Session"
                  )}
                </button>
              )}
            </motion.div>
          </motion.div>
        ) : (
          sessionPopup &&
          role === "patient" &&
          !patientSessionClosePopup && (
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
                {/* STEP 1: Summary */}
                {sessionPopup && (
                  <button
                    onClick={handleGetActiveSessionId}
                    disabled={approving} // disable button while approving
                    className="w-full py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2"
                  >
                    {createSessionLoader ? (
                      <>
                        <Loader2 className="animate-spin w-5 h-5 text-white" />
                        Start Session...
                      </>
                    ) : (
                      " Start Session"
                    )}
                  </button>
                )}
              </motion.div>
            </motion.div>
          )
        )}
      </AnimatePresence>

      <AnimatePresence>
        {patientSessionClosePopup && role === "patient" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-opacity-40 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white p-6 rounded-2xl shadow-lg w-80 text-center"
            >
              <h2 className="text-lg font-semibold text-red-600">
                Session Closed
              </h2>
              <p className="text-gray-600 mt-2">
                Your session was closed by the doctor.
              </p>
              <button
                onClick={() => {
                  setSessionPopup(true);
                  setPatientSessionClosePopup(false);
                  setMessages([]);
                  setInput("");
                  setInterim("");
                }}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                Okay
              </button>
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
