// "use client";
// import { useEffect, useState } from "react";
// import Image from "next/image";
// import { FaBell, FaHeadset } from "react-icons/fa";

// const Header = () => {
//   const [userType, setUserType] = useState<string | null>(null);
//   const [logo, setLogo] = useState<string>("/IQVIA_Logo.png"); // default

//   useEffect(() => {
//     const storedUserType = sessionStorage.getItem("user_type");
//     setUserType(storedUserType);

//     // Load logo from localStorage or API
//     const savedLogo = localStorage.getItem("site_logo");
//     if (savedLogo) {
//       setLogo(savedLogo);
//     } else {
//       // optionally: fetch from API
//       fetch("/api/settings/logo")
//         .then((res) => res.json())
//         .then((data) => {
//           if (data?.logoPath) {
//             setLogo(data.logoPath);
//             localStorage.setItem("site_logo", data.logoPath);
//           }
//         })
//         .catch(() => {});
//     }
//   }, []);

//   return (
//     <header className="bg-indigo-900 flex justify-between items-center px-2 py-2 fixed top-0 left-0 w-full z-50">
//       {/* Logo */}
//       <div className="flex items-center">
//         <Image
//           src={logo}
//           alt="IQVIA Logo"
//           width={200}
//           height={100}
//           className="max-h-10 w-auto object-contain cursor-pointer"
//           onClick={() => (window.location.href = "/home")}
//         />
//       </div>

//       <div className="flex items-center space-x-4 text-white ml-[-6px]">
//         <span className="icon notification-icon">
//           <FaBell className="text-white text-xl w-7 h-7" />
//         </span>
//         <span className="icon support-icon">
//           <FaHeadset className="text-white text-xl w-7 h-7" />
//         </span>
//         <span className="icon profile-icon">
//           <Image
//             src={
//               userType === "admin"
//                 ? "/User_img.png"
//                 : userType === "doctor"
//                 ? "/image.png"
//                 : "/Patient.png"
//             }
//             alt="Profile"
//             className="profile-image w-10 h-10 rounded-full"
//             width={100}
//             height={100}
//           />
//         </span>
//         <span>
//           {userType === "patient" && <h1>Welcome, Patient</h1>}
//           {userType === "doctor" && <h1>Welcome, Doctor</h1>}
//           {userType === "admin" && <h1>Welcome, Admin</h1>}
//         </span>
//         <button
//           className="bg-gray-100 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded transition-colors duration-300 cursor-pointer"
//           onClick={() => (window.location.href = "/login")}
//         >
//           Logout
//         </button>
//       </div>
//     </header>
//   );
// };

// export default Header;


"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { FaBell, FaHeadset } from "react-icons/fa";

const FALLBACK_LOGO = "/IQVIA_Logo.png";
const FALLBACK_NAME = "Your Company";

const Header = () => {
  const [userType, setUserType] = useState<string | null>(null);
  const [logo, setLogo] = useState<string>(FALLBACK_LOGO);
  const [companyName, setCompanyName] = useState<string>(FALLBACK_NAME);

  useEffect(() => {
    const storedUserType = sessionStorage.getItem("user_type");
    setUserType(storedUserType);

    // Load logo
    const savedLogo = localStorage.getItem("site_logo");
    if (savedLogo) {
      setLogo(savedLogo);
    } else {
      fetch("/api/settings/logo")
        .then((res) => res.json())
        .then((data) => {
          if (data?.logoPath) {
            setLogo(data.logoPath);
            localStorage.setItem("site_logo", data.logoPath);
          }
        })
        .catch(() => {});
    }

    // Load company name
    const savedName = localStorage.getItem("company_name");
    if (savedName) {
      setCompanyName(savedName);
    } else {
      fetch("/api/settings/name")
        .then((res) => res.json())
        .then((data) => {
          if (data?.companyName) {
            setCompanyName(data.companyName);
            localStorage.setItem("company_name", data.companyName);
          }
        })
        .catch(() => {});
    }
  }, []);

  return (
    <header className="bg-indigo-900 flex justify-between items-center px-4 py-2 fixed top-0 left-0 w-full z-50 shadow-md">
      {/* Logo + Company Name */}
      <div
        className="flex items-center cursor-pointer space-x-3"
        onClick={() => (window.location.href = "/home")}
      >
        <Image
          src={logo}
          alt="Company Logo"
          width={140}
          height={60}
          className="max-h-12 w-auto object-contain"
        />
        <span className="text-white text-lg font-semibold hidden sm:block">
          {companyName}
        </span>
      </div>

      {/* Right Section */}
      <div className="flex items-center space-x-4 text-white">
        <FaBell className="text-xl w-6 h-6 cursor-pointer hover:text-gray-300 transition" />
        <FaHeadset className="text-xl w-6 h-6 cursor-pointer hover:text-gray-300 transition" />

        {/* Profile */}
        <Image
          src={
            userType === "admin"
              ? "/User_img.png"
              : userType === "doctor"
              ? "/image.png"
              : "/Patient.png"
          }
          alt="Profile"
          className="w-10 h-10 rounded-full border-2 border-white"
          width={40}
          height={40}
        />

        {/* Welcome Text */}
        <span className="hidden md:block font-medium">
          {userType === "patient" && "Welcome, Patient"}
          {userType === "doctor" && "Welcome, Doctor"}
          {userType === "admin" && "Welcome, Admin"}
        </span>

        {/* Logout Button */}
        <button
          className="bg-gray-100 hover:bg-gray-300 text-gray-800 font-semibold py-1.5 px-4 rounded transition-colors duration-300 cursor-pointer"
          onClick={() => (window.location.href = "/login")}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
