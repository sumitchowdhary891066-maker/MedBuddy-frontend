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
    <div className="flex-1 h-full bg-gray-100">
      <div>
        {/* Hero Section */}
        <section
          className="relative bg-cover bg-center text-white p-10 sm:px-10"
          style={{
            backgroundImage:
              "url('/Images/Blog_Banner_Artificial-Intelligence.png')",
          }}
        >
          <div className="relative z-10 max-w-4xl text-left">
            <h1 className="text-2xl font-bold">
              AI That Turns Complex Care into Clear Understanding
            </h1>
            <p className="mt-2 text-1x1 md:text-lg">
              Creating a cutting-edge AI healthcare ecosystem designed to
              enhance doctor–patient communication and make medical care more
              accessible...
            </p>
            <div className="mt-6 flex items-center bg-white text-gray-700 shadow-lg px-4 sm:px-6 py-3 max-w-full rounded-full w-full overflow-hidden">
              <input
                type="text"
                placeholder="Start a conversation with MedBuddy AI"
                className="flex-1 outline-none bg-transparent text-gray-900 text-sm sm:text-base min-w-[90px]"
              />
              <div className="flex items-center space-x-2 sm:space-x-3">
                <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100 cursor-pointer">
                  <FaMicrophone size={16} />
                </button>
                <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100 cursor-pointer">
                  <FaPaperclip size={16} />
                </button>
                <button className="text-blue-500 p-2 rounded-full hover:bg-blue-100 cursor-pointer">
                  <FaPaperPlane size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Main Content Sections */}
        <main>
          {/* Section with Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 mt-8">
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
                          width={20}
                          height={20}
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
          <div className="flex flex-col lg:flex-row items-start gap-8 px-4 sm:px-6 mt-10">
            <div className="flex flex-col lg:flex-row bg-white p-6 md:p-8 rounded-lg shadow-md gap-6 items-center w-full lg:w-2/3">
              <div className="w-full md:w-2/3 lg:w-1/2">
                <Image
                  src="/Doctor_pic.png"
                  alt="Doctor Image"
                  width={500}
                  height={300}
                  className="rounded-lg w-full max-w-[350px] h-auto"
                />
              </div>
              <div className="w-full lg:w-1/2 flex flex-col justify-start text-left">
                <div className="flex items-center gap-3 mb-4">
                  <FaProjectDiagram size={22} className="text-blue-600" />
                  <h2 className="text-xl font-semibold">
                    Need a Better Suggestion
                  </h2>
                </div>
                <p className="text-gray-600 text-base leading-relaxed">
                  Submit requests for personalized health assistants...
                </p>
                <button className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg shadow-md hover:bg-blue-700 transition cursor-pointer">
                  Connect with a Doctor
                </button>
              </div>
            </div>

            {/* Smaller card on the right */}
            <div className="relative bg-blue-900 text-white rounded-lg overflow-hidden shadow-md w-full lg:w-1/3 p-8 h-full min-h-[320px] flex flex-col justify-center mt-12 md:mt-0">
              <div className="absolute inset-0 bg-opacity-40"></div>
              <Image
                src="/Images/ethicalAI.png"
                alt="Ethical AI Discussion"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover opacity-50"
              />
              <div className="relative space-y-4">
                <h2 className="text-2xl font-semibold">
                  Our Pledge to Ethical AI Practices
                </h2>
                <p className="mt-4 text-base leading-relaxed">
                  Discover the measures MedBuddy is actively implementing...
                </p>
                <button className="mt-6 text-white font-semibold flex items-center gap-2 px-4 py-2 rounded-lg border border-white hover:bg-white hover:text-blue-900 transition cursor-pointer">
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
