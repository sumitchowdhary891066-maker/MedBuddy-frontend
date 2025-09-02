"use client";
import React, { useState } from "react";
import { FaTrash, FaCommentDots, FaRegClock } from "react-icons/fa";
import { useRouter } from "next/navigation";

const HistoryPage = () => {
    const router = useRouter();
    const handleNewChat = () => {
    router.push("/chat");
  };
  const [cards, setCards] = useState([
    {
      id: 1,
      title: "Chat with Doctor",
      message: "Hey, how's it going?",
      date: "Sep 01, 2025 ",
      time: "2:30 PM",
      messageCount: 30,
    },
    {
      id: 2,
      title: "Consulted Doctor",
      message: "We need to update the roadmap.",
      date: "Jun 12, 2025",
      time: "11:15 AM",
      messageCount: 50,
    },
    {
      id: 3,
      title: "Consultation Booking",
      message: "Issue resolved successfully.",
      date: "Mar 23, 2024",
      time: "4:45 PM",
      messageCount: 10,
    },
    {
      id: 4,
      title: "Checkup",
      message: "Hey, how's it going?",
      date: "Jul 24, 2025",
      time: "2:30 PM",
      messageCount: 15,
    },
    {
      id: 5,
      title: "Hospital Visit",
      message: "We need to update the roadmap.",
      date: "Dec 04, 2023",
      time: "11:15 AM",
      messageCount: 3,
    },
    {
      id: 6,
      title: "Chat with medBuddy",
      message: "Issue resolved successfully.",
      date: "Feb 05, 2023",
      time: "4:45 PM",
      messageCount: 20,
    },
  ]);

  const handleDelete = (id: number) => {
    setCards((prevCards) => prevCards.filter((card) => card.id !== id));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-2xl font-bold">Your Conversations</h2>

        <div className="flex items-center gap-2">
          <button className="flex items-center border border-gray-300 rounded px-4 py-2 text-sm font-medium hover:bg-gray-100">
            Most Messages
            <span className="ml-2">▼</span>
          </button>
        <button
          onClick={handleNewChat}
          className="flex items-center bg-blue-700 text-white rounded px-4 py-2 text-sm font-medium hover:bg-blue-800 cursor-pointer">
          <span className="mr-1 text-lg">+</span>
          New Chat
        </button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div
            key={card.id}
            className="relative rounded shadow-md p-4 bg-white hover:shadow-lg transition-shadow duration-200" >
            <button
              onClick={() => handleDelete(card.id)}
              className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
              title="Delete">
              <FaTrash className="w-4 h-4" />
            </button>
            <p className="text-sm text-gray-500 font-bold">{card.title + " - " + card.date}</p>
            <div className="flex items-center gap-1 text-gray-400 font-boldtext-sm pt-1">
              <FaRegClock className="w-4 h-4" />
              <span>{card.time}</span>
            </div>
            <div className="w-full h-px bg-gray-300 my-3" />
            <p className="text-sm text-gray-600">{card.message}</p>
            <div className="pt-4 flex items-center gap-1 text-gray-500 text-sm">
              <FaCommentDots className="w-4 h-4" />
              <span>{card.messageCount} messages</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryPage;