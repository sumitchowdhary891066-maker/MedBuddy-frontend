// "use client";
// import { useState } from "react";

// const Page = () => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   // Handle the login logic
//   const handleLogin = (event: React.FormEvent) => {
//     event.preventDefault();

//     if (email === "admin@ey.com" && password === "admin") {
//       sessionStorage.setItem("isAuthenticated", "true");
//       sessionStorage.setItem("user_type", "admin");
//       window.location.href = "/home";
//     } else if (email === "doctor@ey.com" && password === "doctor") {
//       sessionStorage.setItem("isAuthenticated", "true");
//       sessionStorage.setItem("user_type", "doctor");
//       sessionStorage.setItem("role_access", "1");
//       window.location.href = "/home";
//     } else if (email === "patient@ey.com" && password === "patient") {
//       sessionStorage.setItem("isAuthenticated", "true");
//       sessionStorage.setItem("user_type", "patient");
//       sessionStorage.setItem("role_access", "0");
//       window.location.href = "/home";
//     } else {
//       alert("Please provide valid login details");
//     }
//   };
//   return (
//     <div className="flex items-center justify-center h-screen bg-gray-100">
//       <div className="flex bg-white shadow-lg rounded-lg overflow-hidden w-[1200px] h-[600px]">
//         {/* Left Side: Image */}
//         <div
//           className="w-1/2 bg-cover bg-center"
//           style={{
//             backgroundImage: "url('/Ai_home2.jpg')",
//             backgroundSize: "cover",
//           }}
//         ></div>

//         {/* Right Side: Login Form */}
//         <div className="w-1/2 p-8 flex flex-col justify-center items-center">
//         <div className="text-4xl font-bold text-gray-800 pb-10">Welcome to MedBuddy</div>
//           <div className="w-[70%]">
//             {/* Login Form */}
//             <form onSubmit={handleLogin}>
//               {/* Email Field */}
//               <div>
//                 <label className="text-gray-700 text-sm">Email</label>
//                 <input
//                   type="email"
//                   placeholder="Enter your email"
//                   className="w-full mt-1 p-2 border rounded-md"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                 />
//               </div>

//               {/* Password Field */}
//               <div className="mt-4">
//                 <label className="text-gray-700 text-sm">Password</label>
//                 <input
//                   type="password"
//                   placeholder="Enter your password"
//                   className="w-full mt-1 p-2 border rounded-md"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                 />
//               </div>

//               {/* Forgot Password Link */}
//               <div className="mt-2">
//                 <a href="#" className="text-blue-500 text-sm inline-block">
//                   Forgot Password
//                 </a>
//               </div>

//               {/* Login Button */}
//               <button
//                 type="submit"
//                 className="w-full bg-[#0072C6] text-white py-3 rounded-full font-bold text-lg hover:bg-[#005A9E] transition mt-4 cursor-pointer"
//               >
//                 Login
//               </button>
//             </form>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Page;

"use client";
import { useState } from "react";

const Page = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();

    if (email === "admin@ey.com" && password === "admin") {
      sessionStorage.setItem("isAuthenticated", "true");
      sessionStorage.setItem("user_type", "admin");
      window.location.href = "/home";
    } else if (email === "doctor@ey.com" && password === "doctor") {
      sessionStorage.setItem("isAuthenticated", "true");
      sessionStorage.setItem("user_type", "doctor");
      sessionStorage.setItem("role_access", "1");
      window.location.href = "/home";
    } else if (email === "patient@ey.com" && password === "patient") {
      sessionStorage.setItem("isAuthenticated", "true");
      sessionStorage.setItem("user_type", "patient");
      sessionStorage.setItem("role_access", "0");
      window.location.href = "/home";
    } else {
      alert("Please provide valid login details");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-4">
      <div className="flex flex-col md:flex-row bg-white shadow-lg rounded-lg overflow-hidden w-full max-w-6xl">
        {/* Left Side: Image */}
        <div
          className="hidden md:block md:w-1/2 bg-cover bg-center"
          style={{
            backgroundImage: "url('/Ai_home2.jpg')",
          }}
        ></div>

        {/* Right Side: Login Form */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-center items-center">
          <div className="text-3xl md:text-4xl font-bold text-gray-800 pb-6 text-center">
            Welcome to MedBuddy
          </div>
          <div className="w-full max-w-sm">
            <form onSubmit={handleLogin}>
              {/* Email */}
              <div>
                <label className="text-gray-700 text-sm">Email</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full mt-1 p-2 border rounded-md"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {/* Password */}
              <div className="mt-4">
                <label className="text-gray-700 text-sm">Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  className="w-full mt-1 p-2 border rounded-md"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {/* Forgot Password */}
              <div className="mt-2">
                <a href="#" className="text-blue-500 text-sm inline-block">
                  Forgot Password?
                </a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                className="w-full bg-[#0072C6] text-white py-3 rounded-full font-bold text-lg hover:bg-[#005A9E] transition mt-4 cursor-pointer"
              >
                Login
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
