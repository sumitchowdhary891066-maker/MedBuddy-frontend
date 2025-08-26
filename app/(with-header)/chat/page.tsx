"use client";
import { useState } from "react";
import { Mic, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatApp() {
  const [messages, setMessages] = useState([
    { id: 1, sender: "doctor", text: "Is anything coming out of your nose? What color is it?" },
    { id: 2, sender: "patient", text: "Every morning I blow a lot of snot out of my nose, sometimes with blood, but I never look at it." },
  ]);
  const [input, setInput] = useState("");
  const [autoSimplify, setAutoSimplify] = useState(true);

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), sender: "patient", text: input }]);
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white shadow border-b">
        <h1 className="text-lg font-semibold text-gray-800">MedBuddy</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">demo_patient</span>
          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">Patient</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end gap-3 p-3 bg-gray-100 border-b text-sm">
        <button className="px-3 py-1 rounded-lg bg-blue-500 text-white text-xs hover:bg-blue-600">
          Generate Summary
        </button>
        <button
          onClick={() => setAutoSimplify(!autoSimplify)}
          className={`px-3 py-1 rounded-lg text-xs transition ${
            autoSimplify ? "bg-green-500 text-white hover:bg-green-600" : "bg-gray-300 text-gray-800 hover:bg-gray-400"
          }`}
        >
          {autoSimplify ? "Disable Simplify" : "Enable Simplify"}
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Date separator */}
        <div className="flex justify-start">
          <span className="text-xs text-gray-500 px-3 py-1 bg-gray-200 rounded-full">3/25/2025</span>
        </div>

        {/* Messages with animation */}
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`max-w-[75%] p-3 rounded-2xl shadow-sm text-sm ${
                msg.sender === "patient"
                  ? "ml-auto bg-blue-500 text-white"
                  : "mr-auto bg-gray-100 text-gray-800"
              }`}
            >
              {msg.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t shadow">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-gray-100 transition">
            <Mic className="w-5 h-5 text-gray-600" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 mx-3 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button
            onClick={sendMessage}
            className="p-2 rounded-full bg-blue-500 hover:bg-blue-600 transition"
          >
            <Send className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Auto-simplify text */}
        <div className="mt-2 text-xs text-gray-500">
          Auto-simplify: {autoSimplify ? "Enabled" : "Disabled"}
        </div>
      </div>
    </div>
  );
}

