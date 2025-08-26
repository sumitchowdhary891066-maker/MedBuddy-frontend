"use client";

export default function Home() {
  return (
    <div>
      <h1
        className="text-center text-5xl font-bold text-gray-800 mt-3 cursor-pointer"
        onClick={() => (window.location.href = "/login")}
      >
        Welcome to MedBuddy
      </h1>
    </div>
  );
}
