"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FaBell, FaHeadset } from "react-icons/fa";

const Header = () => {
  const [userType, setUserType] = useState<string | null>(null);

  useEffect(() => {
    const storedUserType = sessionStorage.getItem("user_type");
    setUserType(storedUserType);
  }, []);

  return (
    <header className="bg-indigo-900 flex justify-between items-center px-2 py-2 fixed top-0 left-0 w-full z-50">
      {/* Logo */}
      <div className="flex items-center">
        <Image
          src="/medBuddy.png"
          alt="Medbuddy_Logo"
          width={200}
          height={100}
          onClick={() => (window.location.href = "/home")}
        />
      </div>

      <div className="flex items-center space-x-4 text-white ml-[-6px]">
        <span className="icon notification-icon">
          <FaBell className="text-white text-xl w-7 h-7" />
        </span>
        <span className="icon support-icon">
          <FaHeadset className="text-white text-xl w-7 h-7" />
        </span>
        <span className="icon profile-icon">
          <Image
            src={
              userType === "admin"
                ? "/User_img.png"
                : userType === "doctor"
                ? "/image.png"
                : "/Patient.png"
            }
            alt="Profile"
            className="profile-image w-10 h-10 rounded-full"
            width={100}
            height={100}
          />
        </span>
        <span>
          {userType === "patient" && <h1>Welcome, Patient</h1>}
          {userType === "doctor" && <h1>Welcome, Doctor</h1>}
          {userType === "admin" && <h1>Welcome, Admin</h1>}
        </span>
        <button
          className="bg-gray-100 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded transition-colors duration-300 cursor-pointer"
          onClick={() => (window.location.href = "/login")}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
