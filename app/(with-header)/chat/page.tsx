"use client";

import { useState, useEffect, useRef, MutableRefObject } from "react";
import { Mic, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SpeechRecognition, { useSpeechRecognition } from "react-speech-recognition";

// Type for a message
interface Message {
  id: number;
  sender: string;
  text: string;
}

export default function ChatApp() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>("");
  const [autoSimplify, setAutoSimplify] = useState<boolean>(true);
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [joined, setJoined] = useState<boolean>(false);
  const [username, setUsername] = useState<"doctor" | "patient" | "">("");
  const [listening, setListening] = useState<boolean>(false);
  const { transcript, resetTranscript } = useSpeechRecognition();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fill input with spoken text (append mode)
  useEffect(() => {
    if (transcript.trim()) {
      setInput((prev) => `${prev} ${transcript}`.trim());
    }
  }, [transcript]);

  // Connect WebSocket
  useEffect(() => {
    if (username && !socket) {
      const ws = new WebSocket(`ws://localhost:8000/ws/${username}`);
      ws.onopen = () => console.log("Connected as", username);
      ws.onmessage = (event: MessageEvent) => {
        const [sender, ...textParts] = event.data.split(": ");
        const text = textParts.join(": ");
        setMessages((prev) => [
          ...prev,
          { id: Date.now(), sender, text }
        ]);
      };
      ws.onclose = () => console.log("Disconnected");
      setSocket(ws);
    }
  }, [username, socket]);

  const sendMessage = () => {
    if (!input.trim() || !socket || socket.readyState !== WebSocket.OPEN) return;

    const msg: Message = {
      id: Date.now(),
      sender: username,
      text: input.trim(),
    };

    socket.send(input.trim());
    setMessages((prev) => [...prev, msg]);
    setInput("");
    resetTranscript();
  };

  const toggleListening = () => {
    if (listening) {
      SpeechRecognition.stopListening();
      setListening(false);
    } else {
      SpeechRecognition.startListening({ continuous: true });
      setListening(true);
    }
  };

  if (!joined) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <h1 className="text-2xl font-semibold mb-4">Join Chat as</h1>
        <div className="flex gap-4">
          <button
            onClick={() => {
              setUsername("doctor");
              setJoined(true);
            }}
            className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Doctor
          </button>
          <button
            onClick={() => {
              setUsername("patient");
              setJoined(true);
            }}
            className="px-6 py-3 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Patient
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white shadow border-b">
        <h1 className="text-lg font-semibold text-gray-800">MedBuddy</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">{username}</span>
          <span className={`px-2 py-1 text-xs rounded-full ${username === "doctor" ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"}`}>
            {username.charAt(0).toUpperCase() + username.slice(1)}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end gap-3 p-3 bg-gray-100 border-b text-sm">
        <button className="px-3 py-1 rounded-lg bg-blue-500 text-white text-xs hover:bg-blue-600">
          Generate Summary
        </button>
        <button
          onClick={() => setAutoSimplify(!autoSimplify)}
          className={`px-3 py-1 rounded-lg text-xs transition ${autoSimplify ? "bg-green-500 text-white hover:bg-green-600" : "bg-gray-300 text-gray-800 hover:bg-gray-400"}`}
        >
          {autoSimplify ? "Disable Simplify" : "Enable Simplify"}
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div className="flex justify-start">
          <span className="text-xs text-gray-500 px-3 py-1 bg-gray-200 rounded-full">8/27/2025</span>
        </div>

        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`max-w-[75%] p-3 rounded-2xl shadow-sm text-sm ${
                msg.sender === username
                  ? "ml-auto bg-blue-500 text-white"
                  : "mr-auto bg-gray-100 text-gray-800"
              }`}
            >
              {msg.text}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t shadow">
        <div className="flex items-center">
          <button
            onClick={toggleListening}
            className={`p-2 rounded-full transition ${listening ? "bg-green-100" : "hover:bg-gray-100"}`}
          >
            <Mic className={`w-5 h-5 ${listening ? "text-green-600" : "text-gray-600"}`} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or speak your message..."
            className="flex-1 mx-3 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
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
