"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import Markdown from "react-markdown";
import {
  AiOutlineHome,
  AiOutlineMoon,
  AiOutlineSun,
  AiOutlineMessage,
} from "react-icons/ai";
import { useRouter, usePathname } from "next/navigation";
function timeAgo(timestamp: string) {
  if (!timestamp) return "";
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60)
    return `${diffMins} minute${diffMins === 1 ? "" : "s"} ago`;
  const diffHrs = Math.floor(diffMins / 60);
  if (diffHrs < 24) return `${diffHrs} hour${diffHrs === 1 ? "" : "s"} ago`;
  return new Date(timestamp).toLocaleDateString();
}
function handleCopy(text: string) {
  navigator.clipboard.writeText(text).catch((err) => console.error(err));
}
const conversationId = crypto.randomUUID();
const WelcomeMessage = [
  {
    role: "assistant",
    content: "Hello, how can I assist you today?",
    createdAt: new Date().toISOString(),
  },
];
const ChatApp = () => {
  const router = useRouter();
  const pathname = usePathname();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [typeMessage, setTypeMessage] = useState({ role: "", content: "" });
  const [darkMode, setDarkMode] = useState(true);
  const toggleTheme = () => setDarkMode(!darkMode);
  // Simulate streaming text from assistant
  const simulateFrontEndStreaming = (fullText: string) => {
    let currentText = "";
    let index = 0;
    setMessages((prev) => [
      ...prev,
      { role: "assistant", content: "", createdAt: new Date().toISOString() },
    ]);
    setIsStreaming(true);
    const CHUNK_SIZE = 2;
    const INTERVAL_MS = 25;
    const intervalId = setInterval(() => {
      currentText += fullText.slice(index, index + CHUNK_SIZE);
      index += CHUNK_SIZE;
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          content: currentText,
        };
        return updated;
      });
      if (index >= fullText.length) {
        clearInterval(intervalId);
        setIsStreaming(false);
      }
    }, INTERVAL_MS);
  };
  const displaySentMessage = async (userMessage: any) => {
    setMessages((prev) => [
      ...prev,
      { ...userMessage, createdAt: new Date().toISOString() },
    ]);
    setLoading(true);
    try {
      const response = await fetch(
        "https://chatbot-app-erdqcvasgzaphsh7.eastus-01.azurewebsites.net/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversation_id: conversationId,
            message: userMessage.content,
          }),
        }
      );
      const data = await response.json();
      if (data?.response) simulateFrontEndStreaming(data.response);
      else
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "No response from API.",
            createdAt: new Date().toISOString(),
          },
        ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error: " + err.message,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };
  const messagesGroups = useMemo(() => {
    return messages.reduce((groups: any[], message) => {
      if (message.role === "user") groups.push([]);
      groups[groups.length - 1].push(message);
      return groups;
    }, []);
  }, [messages]);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  const handleMessageTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTypeMessage({ role: "user", content: e.target.value });
  };
  const handleSend = () => {
    if (typeMessage.content.trim().length > 0) {
      displaySentMessage(typeMessage);
      setTypeMessage({ role: "", content: "" });
    }
  };
  const handlePressEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  return (
    <div
      className={`${
        darkMode ? "bg-gray-800 text-gray-100" : "bg-gray-100 text-gray-900"
      } h-screen flex font-sans`}
    >
      {/* Left Sidebar */}
      <div className="w-64 bg-gray-900 h-screen flex flex-col py-4 px-2 shadow-lg space-y-4">
        {/* Theme Toggle */}
        <div className="flex justify-center mb-4">
          <button
            onClick={toggleTheme}
            className="text-xl p-2 rounded hover:bg-gray-500/30"
            title="Toggle Dark/Light Mode"
          >
            {darkMode ? <AiOutlineSun /> : <AiOutlineMoon />}
          </button>
        </div>

        {/* Navigation Buttons */}
        <button
          onClick={() => router.push("/Home")}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            pathname === "/Home"
              ? "bg-blue-600 text-white shadow-inner"
              : "text-gray-300 hover:bg-gray-700 hover:text-white"
          }`}
        >
          <AiOutlineHome /> Home
        </button>
        <button
          onClick={() => router.push("/Chat")}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            pathname === "/Chat"
              ? "bg-blue-600 text-white shadow-inner"
              : "text-gray-300 hover:bg-gray-700 hover:text-white"
          }`}
        >
          <AiOutlineMessage /> Chat
        </button>
      </div>
      {/* Chat Content */}
      <div className="flex-1 flex flex-col">
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-sm px-6 py-2 text-gray-400">
          <button
            onClick={() => router.push("/Home")}
            className="flex items-center gap-1 hover:underline"
          >
            <AiOutlineHome /> Home
          </button>
          <span>{">"}</span>
          <span>Chat</span>
        </div>
        {/* Messages */}
        <div className="mt-8 pt-4 flex-1 overflow-auto px-6 py-4 space-y-4">
          {[WelcomeMessage, ...messagesGroups].map((group, gIndex) => (
            <div key={gIndex} className="flex flex-col gap-3">
              {group.map(
                ({ role, content, createdAt }: any, mIndex: number) => (
                  <div
                    key={mIndex}
                    className={`flex ${
                      role === "user" ? "justify-end" : "justify-start"
                    } items-end`}
                  >
                    {role === "assistant" && (
                      <div className="w-8 h-8 bg-gray-500 rounded-full mr-3 flex-shrink-0"></div>
                    )}
                    <div
                      className={`relative max-w-md p-3 rounded-lg ${
                        role === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-600 text-gray-100"
                      }`}
                    >
                      <Markdown>{content}</Markdown>
                      {createdAt && (
                        <span className="relative top-1 right-1 text-xs text-gray-300 select-none">
                          {timeAgo(createdAt)}
                        </span>
                      )}
                      <button
                        className=" top-1 right-6 text-xs text-gray-300 hover:text-gray-100"
                        onClick={() => handleCopy(content)}
                      >
                        📋
                      </button>
                    </div>
                    {role === "user" && (
                      <div className="w-8 h-8 bg-blue-600 rounded-full ml-3 flex-shrink-0"></div>
                    )}
                  </div>
                )
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Box */}
        <div
          className={`p-4 flex items-center gap-3 ${
            darkMode
              ? "bg-gray-800 border-t border-gray-700"
              : "bg-gray-100 border-t border-gray-300"
          }`}
        >
          <input
            type="text"
            value={typeMessage.content}
            onChange={handleMessageTyping}
            onKeyDown={handlePressEnter}
            placeholder="Start a conversation with IQVIA chat"
            className={`flex-1 p-3 rounded-md border border-grey bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 text-${
              darkMode ? "white" : "black"
            }`}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || isStreaming}
            className="bg-blue-600 text-white px-4 py-3 rounded hover:bg-blue-500 transition-all disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};
export default ChatApp;
