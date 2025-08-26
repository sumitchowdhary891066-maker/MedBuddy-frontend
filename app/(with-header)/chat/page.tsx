// "use client";
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Markdown from "react-markdown";
// import {
//   AiOutlineHome,
//   AiOutlineMoon,
//   AiOutlineSun,
//   AiOutlineMessage,
// } from "react-icons/ai";
// import { useRouter, usePathname } from "next/navigation";
// function timeAgo(timestamp: string) {
//   if (!timestamp) return "";
//   const diffMs = Date.now() - new Date(timestamp).getTime();
//   const diffMins = Math.floor(diffMs / 60000);
//   if (diffMins < 1) return "Just now";
//   if (diffMins < 60)
//     return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
//   const diffHrs = Math.floor(diffMins / 60);
//   if (diffHrs < 24) return `${diffHrs} hour${diffHrs === 1 ? "" : "s"} ago`;
//   return new Date(timestamp).toLocaleDateString();
// }
// function handleCopy(text: string) {
//   navigator.clipboard.writeText(text).catch((err) => console.error(err));
// }
// const conversationId = crypto.randomUUID();
// const WelcomeMessage = [
//   {
//     role: "assistant",
//     content: "Hello, how can I assist you today?",
//     createdAt: new Date().toISOString(),
//   },
// ];
// const ChatApp = () => {
//   const router = useRouter();
//   const pathname = usePathname();
//   const messagesEndRef = useRef<HTMLDivElement | null>(null);
//   const [messages, setMessages] = useState<any[]>([]);
//   const [isLoading, setLoading] = useState(false);
//   const [isStreaming, setIsStreaming] = useState(false);
//   const [typeMessage, setTypeMessage] = useState({ role: "", content: "" });
//   const [darkMode, setDarkMode] = useState(true);
//   const toggleTheme = () => setDarkMode(!darkMode);
//   // Simulate streaming text from assistant
//   const simulateFrontEndStreaming = (fullText: string) => {
//     let currentText = "";
//     let index = 0;
//     setMessages((prev) => [
//       ...prev,
//       { role: "assistant", content: "", createdAt: new Date().toISOString() },
//     ]);
//     setIsStreaming(true);
//     const CHUNK_SIZE = 2;
//     const INTERVAL_MS = 25;
//     const intervalId = setInterval(() => {
//       currentText += fullText.slice(index, index + CHUNK_SIZE);
//       index += CHUNK_SIZE;
//       setMessages((prev) => {
//         const updated = [...prev];
//         updated[updated.length - 1] = {
//           ...updated[updated.length - 1],
//           content: currentText,
//         };
//         return updated;
//       });
//       if (index >= fullText.length) {
//         clearInterval(intervalId);
//         setIsStreaming(false);
//       }
//     }, INTERVAL_MS);
//   };
//   const displaySentMessage = async (userMessage: any) => {
//     setMessages((prev) => [
//       ...prev,
//       { ...userMessage, createdAt: new Date().toISOString() },
//     ]);
//     setLoading(true);
//     try {
//       const response = await fetch(
//         "https://chatbot-app-erdqcvasgzaphsh7.eastus-01.azurewebsites.net/chat",
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             conversation_id: conversationId,
//             message: userMessage.content,
//           }),
//         }
//       );
//       const data = await response.json();
//       if (data?.response) simulateFrontEndStreaming(data.response);
//       else
//         setMessages((prev) => [
//           ...prev,
//           {
//             role: "assistant",
//             content: "No response from API.",
//             createdAt: new Date().toISOString(),
//           },
//         ]);
//     } catch (err: any) {
//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "assistant",
//           content: "Error: " + err.message,
//           createdAt: new Date().toISOString(),
//         },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   };
//   const messagesGroups = useMemo(() => {
//     return messages.reduce((groups: any[], message) => {
//       if (message.role === "user") groups.push([]);
//       groups[groups.length - 1].push(message);
//       return groups;
//     }, []);
//   }, [messages]);
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);
//   const handleMessageTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setTypeMessage({ role: "user", content: e.target.value });
//   };
//   const handleSend = () => {
//     if (typeMessage.content.trim().length > 0) {
//       displaySentMessage(typeMessage);
//       setTypeMessage({ role: "", content: "" });
//     }
//   };
//   const handlePressEnter = (e: React.KeyboardEvent) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       handleSend();
//     }
//   };
//   return (
//     <div
//       className={`${
//         darkMode ? "bg-gray-800 text-gray-100" : "bg-gray-100 text-gray-900"
//       } h-screen flex font-sans`}
//     >
//       {/* Chat Content */}
//       <div className="flex-1 flex flex-col">
//         <div className="mt-8 pt-4 flex-1 overflow-auto px-6 py-4 space-y-4">
//           {[WelcomeMessage, ...messagesGroups].map((group, gIndex) => (
//             <div key={gIndex} className="flex flex-col gap-3">
//               {group.map(
//                 ({ role, content, createdAt }: any, mIndex: number) => (
//                   <div
//                     key={mIndex}
//                     className={`flex ${
//                       role === "user" ? "justify-end" : "justify-start"
//                     } items-end`}
//                   >
//                     {role === "assistant" && (
//                       <div className="w-8 h-8 bg-gray-500 rounded-full mr-3 flex-shrink-0"></div>
//                     )}
//                     <div
//                       className={`relative max-w-md p-3 rounded-lg ${
//                         role === "user"
//                           ? "bg-blue-600 text-white"
//                           : "bg-gray-600 text-gray-100"
//                       }`}
//                     >
//                       <Markdown>{content}</Markdown>
//                       {createdAt && (
//                         <span className="relative top-1 right-1 text-xs text-gray-300 select-none">
//                           {timeAgo(createdAt)}
//                         </span>
//                       )}
//                       <button
//                         className=" top-1 right-6 text-xs text-gray-300 hover:text-gray-100"
//                         onClick={() => handleCopy(content)}
//                       >
//                         📋
//                       </button>
//                     </div>
//                     {role === "user" && (
//                       <div className="w-8 h-8 bg-blue-600 rounded-full ml-3 flex-shrink-0"></div>
//                     )}
//                   </div>
//                 )
//               )}
//             </div>
//           ))}
//           <div ref={messagesEndRef} />
//         </div>

//         {/* Input Box */}
//         <div
//           className={`p-4 flex items-center gap-3 ${
//             darkMode
//               ? "bg-gray-800 border-t border-gray-700"
//               : "bg-gray-100 border-t border-gray-300"
//           }`}
//         >
//           <input
//             type="text"
//             value={typeMessage.content}
//             onChange={handleMessageTyping}
//             onKeyDown={handlePressEnter}
//             placeholder="Start a conversation with IQVIA chat"
//             className={`flex-1 p-3 rounded-md border border-grey bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 text-${
//               darkMode ? "white" : "black"
//             }`}
//           />
//           <button
//             onClick={handleSend}
//             disabled={isLoading || isStreaming}
//             className="bg-blue-600 text-white px-4 py-3 rounded hover:bg-blue-500 transition-all disabled:opacity-50"
//           >
//             Send
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default ChatApp;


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

