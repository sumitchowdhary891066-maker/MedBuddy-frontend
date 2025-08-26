// "use client";
// import { useState, useEffect } from "react";
// import Image from "next/image";
// // Remove Sidebar import
// import {
//   FaPaperPlane,
//   FaMicrophone,
//   FaPaperclip,
//   FaProjectDiagram,
// } from "react-icons/fa";
// import { navBarDetails } from "../../Data/NavBarDetails";
// import Link from "next/link";

// const HomePage = () => {
//   const [user_type, setUserType] = useState<string | null>(null);

//   useEffect(() => {
//     // Load from sessionStorage on mount
//     const saved = sessionStorage.getItem("user_type");
//     if (saved) setUserType(saved);

//     // Handle custom event
//     const handleUserTypeChange = (e: Event) => {
//       const customEvent = e as CustomEvent<string>; // or CustomEvent<UserRole> if you have that type
//       setUserType(customEvent.detail);
//     };
//     // Listen for custom event
//     window.addEventListener("userTypeChanged", handleUserTypeChange);

//     return () => {
//       window.removeEventListener("userTypeChanged", handleUserTypeChange);
//     };
//   }, []);

//   return (
//     <div className="flex-1 p-6 h-full bg-gray-100">
//       {/* Main Content without Sidebar */}
//       <div>
//         {/* Hero Section */}
//         <section
//           className="relative bg-cover bg-center text-white p-10"
//           style={{
//             backgroundImage:
//               "url('/Images/Blog_Banner_Artificial-Intelligence.png')",
//           }}
//         >
//           <div className="relative z-10 max-w-4xl text-left">
//             <h1 className="text-2xl font-bold">
//               AI That Turns Complex Care into Clear Understanding
//             </h1>
//             <p className="mt-2 text-1x1">
//               Creating a cutting-edge AI healthcare ecosystem designed to
//               enhance doctor–patient communication and make medical care more
//               accessible. By working alongside healthcare professionals, our
//               agent simplifies complex medical information into clear,
//               patient-friendly insights—helping people better understand their
//               health, stay informed, and feel supported throughout their care
//               journey.
//             </p>
//             <div className="mt-6 flex items-center bg-white text-gray-700 shadow-lg px-6 py-3 max-w-2xl rounded-full">
//               <input
//                 type="text"
//                 placeholder="Start a conversation with IQVIA AI"
//                 className="flex-1 outline-none bg-transparent text-gray-900 text-sm"
//               />
//               <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100">
//                 <FaMicrophone size={16} />
//               </button>
//               <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100">
//                 <FaPaperclip size={16} />
//               </button>
//               <button className="text-blue-500 mx-2 p-2 rounded-full hover:bg-blue-100">
//                 <FaPaperPlane size={16} />
//               </button>
//             </div>
//           </div>
//         </section>

//         {/* Main Content Sections */}
//         <main>
//           {/* Section with Cards */}
//           <section className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 mt-8">
//             {/* AI Agents */}
//             {user_type &&
//               navBarDetails
//                 .filter(
//                   (option) =>
//                     option.usertype.includes(user_type) &&
//                     option.title !== "Home"
//                 )
//                 .slice(0, 4)
//                 .map((option, index) => (
//                   <Link href={option.navigationUrl} key={index}>
//                     <div className="bg-white p-4 shadow-md rounded-lg h-48">
//                       <div className="flex items-center gap-3 p-3">
//                         <Image
//                           src={option.iconLink}
//                           alt={option.title}
//                           className="mr-2 w-5 h-5 bluescale"
//                           style={{ width: "30px", height: "30px" }}
//                         />
//                         <h2 className="text-xl font-semibold">
//                           {option.title}
//                         </h2>
//                       </div>
//                       <p className="text-gray-600 mt-1 text-base">
//                         {option.description}
//                       </p>
//                     </div>
//                   </Link>
//                 ))}
//           </section>

//           {/* Larger layout section below */}
//           <div className="flex flex-col md:flex-row items-start gap-8 p-2">
//             <div className="flex flex-col md:flex-row bg-white p-8 rounded-lg shadow-md gap-6 items-center w-full h-80 md:w-2/3">
//               <div className="w-full md:w-1/2">
//                 <Image
//                   src="/Images/Canva-Smiling-girl.png"
//                   alt="Child playing with a drone"
//                   width={350}
//                   height={230}
//                   className="rounded-lg w-full max-w-[350px] h-auto"
//                 />
//               </div>
//               <div className="w-full md:w-1/2 flex flex-col justify-start text-left">
//                 <div className="flex items-center gap-3 mb-4">
//                   <FaProjectDiagram size={22} className="text-blue-600" />
//                   <h2 className="text-xl font-semibold">Request an Agent</h2>
//                 </div>
//                 <p className="text-gray-600 text-base leading-relaxed">
//                   Submit requests for personalized health assistants or tailored
//                   care features to support your medical needs.
//                 </p>
//                 <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-700 transition">
//                   Request an AI Agent
//                 </button>
//               </div>
//             </div>

//             {/* Smaller card on the right */}
//             <div className="relative bg-blue-900 text-white rounded-lg overflow-hidden shadow-md w-full md:w-1/3 p-8 h-full min-h-[320px] flex flex-col justify-center">
//               <div className="absolute inset-0 bg-opacity-40"></div>
//               <Image
//                 src="/Images/ethicalAI.png"
//                 alt="Ethical AI Discussion"
//                 layout="fill"
//                 objectFit="cover"
//                 className="opacity-50"
//               />
//               <div className="relative space-y-4">
//                 <h2 className="text-2xl font-semibold">
//                   Our Pledge to Ethical AI Practices
//                 </h2>
//                 <p className="mt-4 text-base leading-relaxed">
//                   Discover the measures MEDBUDDY is actively implementing to
//                   establish a reliable AI framework for the solutions we
//                   provide.
//                 </p>
//                 <button className="mt-6 text-white font-semibold flex items-center gap-2 px-4 py-2 rounded-lg border border-white hover:bg-white hover:text-blue-900 transition">
//                   LEARN MORE →
//                 </button>
//               </div>
//             </div>
//           </div>
//         </main>
//       </div>
//     </div>
//   );
// };

// export default HomePage;


"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import {
  FaPaperPlane,
  FaMicrophone,
  FaPaperclip,
  FaProjectDiagram,
} from "react-icons/fa";
import { navBarDetails } from "../../Data/NavBarDetails";
import Link from "next/link";

const HomePage = () => {
  const [user_type, setUserType] = useState<string | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("user_type");
    if (saved) setUserType(saved);

    const handleUserTypeChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      setUserType(customEvent.detail);
    };

    window.addEventListener("userTypeChanged", handleUserTypeChange);
    return () => {
      window.removeEventListener("userTypeChanged", handleUserTypeChange);
    };
  }, []);

  return (
    <div className="flex-1 p-6 h-full bg-gray-100">
      <div>
        {/* Hero Section */}
        <section
          className="relative bg-cover bg-center text-white p-10"
          style={{
            backgroundImage:
              "url('/Images/Blog_Banner_Artificial-Intelligence.png')",
          }}
        >
          <div className="relative z-10 max-w-4xl text-left">
            <h1 className="text-2xl font-bold">
              AI That Turns Complex Care into Clear Understanding
            </h1>
            <p className="mt-2 text-1x1">
              Creating a cutting-edge AI healthcare ecosystem designed to
              enhance doctor–patient communication and make medical care more
              accessible...
            </p>
            <div className="mt-6 flex items-center bg-white text-gray-700 shadow-lg px-6 py-3 max-w-2xl rounded-full">
              <input
                type="text"
                placeholder="Start a conversation with IQVIA AI"
                className="flex-1 outline-none bg-transparent text-gray-900 text-sm"
              />
              <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100">
                <FaMicrophone size={16} />
              </button>
              <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100">
                <FaPaperclip size={16} />
              </button>
              <button className="text-blue-500 mx-2 p-2 rounded-full hover:bg-blue-100">
                <FaPaperPlane size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* Main Content Sections */}
        <main>
          {/* Section with Cards */}
          <section className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 mt-8">
            {user_type &&
              navBarDetails
                .filter(
                  (option) =>
                    option.usertype.includes(user_type) &&
                    option.title !== "Home"
                )
                .slice(0, 4)
                .map((option, index) => (
                  <Link href={option.navigationUrl} key={index}>
                    <div className="bg-white p-4 shadow-md rounded-lg h-48">
                      <div className="flex items-center gap-3 p-3">
                        <Image
                          src={option.iconLink}
                          alt={option.title}
                          width={20}      // ✅ required
                          height={20}     // ✅ required
                          className="mr-2 w-5 h-5 bluescale"
                        />
                        <h2 className="text-xl font-semibold">
                          {option.title}
                        </h2>
                      </div>
                      <p className="text-gray-600 mt-1 text-base">
                        {option.description}
                      </p>
                    </div>
                  </Link>
                ))}
          </section>

          {/* Larger layout section below */}
          <div className="flex flex-col md:flex-row items-start gap-8 p-2">
            <div className="flex flex-col md:flex-row bg-white p-8 rounded-lg shadow-md gap-6 items-center w-full h-80 md:w-2/3">
              <div className="w-full md:w-1/2">
                <Image
                  src="/Images/Canva-Smiling-girl.png"
                  alt="Child playing with a drone"
                  width={350}
                  height={230}
                  className="rounded-lg w-full max-w-[350px] h-auto"
                />
              </div>
              <div className="w-full md:w-1/2 flex flex-col justify-start text-left">
                <div className="flex items-center gap-3 mb-4">
                  <FaProjectDiagram size={22} className="text-blue-600" />
                  <h2 className="text-xl font-semibold">Request an Agent</h2>
                </div>
                <p className="text-gray-600 text-base leading-relaxed">
                  Submit requests for personalized health assistants...
                </p>
                <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-700 transition">
                  Request an AI Agent
                </button>
              </div>
            </div>

            {/* Smaller card on the right */}
            <div className="relative bg-blue-900 text-white rounded-lg overflow-hidden shadow-md w-full md:w-1/3 p-8 h-full min-h-[320px] flex flex-col justify-center">
              <div className="absolute inset-0 bg-opacity-40"></div>
              <Image
                src="/Images/ethicalAI.png"
                alt="Ethical AI Discussion"
                fill      // ✅ use fill here instead of layout="fill"
                className="object-cover opacity-50"
              />
              <div className="relative space-y-4">
                <h2 className="text-2xl font-semibold">
                  Our Pledge to Ethical AI Practices
                </h2>
                <p className="mt-4 text-base leading-relaxed">
                  Discover the measures MEDBUDDY is actively implementing...
                </p>
                <button className="mt-6 text-white font-semibold flex items-center gap-2 px-4 py-2 rounded-lg border border-white hover:bg-white hover:text-blue-900 transition">
                  LEARN MORE →
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default HomePage;

