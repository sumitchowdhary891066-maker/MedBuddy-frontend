// "use client";
// import { useState, useEffect } from "react";

// const FALLBACK_LOGO = "/IQVIA_Logo.png"; // default fallback

// const AdminSettings = () => {
//   const [logo, setLogo] = useState("");
//   const [userType, setUserType] = useState<string | null>(null);

//   useEffect(() => {
//     const storedUserType = sessionStorage.getItem("user_type");
//     setUserType(storedUserType);

//     const savedLogo = localStorage.getItem("site_logo");
//     if (savedLogo) {
//       setLogo(savedLogo);
//     } else {
//       setLogo(FALLBACK_LOGO);
//     }
//   }, []);

//   const handleSave = async () => {
//     try {
//       let finalLogo = logo.trim();

//       if (finalLogo.includes("\\") || finalLogo.includes("/")) {
//         const parts = finalLogo.split(/[/\\]/);
//         finalLogo = "/" + parts[parts.length - 1];
//       }

//       if (!finalLogo.match(/\.(png|jpg|jpeg|svg)$/i)) {
//         finalLogo = FALLBACK_LOGO;
//       }

//       localStorage.setItem("site_logo", finalLogo);

//       await fetch("/api/settings/logo", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ logoPath: finalLogo }),
//       });

//       setLogo(finalLogo);
//       alert(`Logo updated successfully! Using: ${finalLogo}`);
//     } catch (err) {
//       console.error("Logo update failed:", err);
//       setLogo(FALLBACK_LOGO);
//       localStorage.setItem("site_logo", FALLBACK_LOGO);
//       alert("Failed to update logo. Reverted to default logo.");
//     }
//   };

//   if (userType !== "admin") {
//     return <p className="p-4 text-red-500">Access denied. Admins only.</p>;
//   }

//   return (
//     <div className="p-6 max-w-lg mx-auto">
//       <div className="bg-white shadow-xl rounded-2xl p-6 sm:p-8 border border-gray-100">
//         <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
//           Admin Settings
//         </h2>

//         {/* Logo Input */}
//         <label className="block mb-2 text-sm font-medium text-gray-600">
//           Logo Path
//         </label>
//         <input
//           type="text"
//           value={logo}
//           onChange={(e) => setLogo(e.target.value)}
//           className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
//           placeholder="/MedBuddyLogo.png"
//         />

//         {/* Save Button */}
//         <button
//           onClick={handleSave}
//           className="w-full py-2 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-700 transition-all"
//         >
//           Save Settings
//         </button>

//         {/* Preview Section */}
//         <div className="mt-8 text-center">
//           <p className="mb-3 text-sm text-gray-500">Live Preview</p>
//           <div className="inline-block p-4 bg-gray-50 border rounded-xl shadow-sm">
//             {/* eslint-disable-next-line @next/next/no-img-element */}
//             <img
//               src={logo || FALLBACK_LOGO}
//               alt="Logo Preview"
//               className="w-40 h-auto object-contain mx-auto"
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AdminSettings;

"use client";
import { useState, useEffect } from "react";

const FALLBACK_LOGO = "/IQVIA_Logo.png"; // default fallback
const FALLBACK_NAME = "Your Company"; // default company name

const AdminSettings = () => {
  const [logo, setLogo] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [userType, setUserType] = useState<string | null>(null);

  useEffect(() => {
    const storedUserType = sessionStorage.getItem("user_type");
    setUserType(storedUserType);

    // Restore saved logo
    const savedLogo = localStorage.getItem("site_logo");
    setLogo(savedLogo || FALLBACK_LOGO);

    // Restore saved company name
    const savedName = localStorage.getItem("company_name");
    setCompanyName(savedName || FALLBACK_NAME);
  }, []);

  const handleSave = async () => {
    try {
      let finalLogo = logo.trim();
      let finalName = companyName.trim() || FALLBACK_NAME;

      // Clean up logo path
      if (finalLogo.includes("\\") || finalLogo.includes("/")) {
        const parts = finalLogo.split(/[/\\]/);
        finalLogo = "/" + parts[parts.length - 1];
      }

      // Validate logo extension
      if (!finalLogo.match(/\.(png|jpg|jpeg|svg)$/i)) {
        finalLogo = FALLBACK_LOGO;
      }

      // Save to localStorage
      localStorage.setItem("site_logo", finalLogo);
      localStorage.setItem("company_name", finalName);

      // Save to API
      await fetch("/api/settings/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoPath: finalLogo, companyName: finalName }),
      });

      setLogo(finalLogo);
      setCompanyName(finalName);

      alert(`Settings updated! ✅`);
    } catch (err) {
      console.error("Settings update failed:", err);
      setLogo(FALLBACK_LOGO);
      setCompanyName(FALLBACK_NAME);
      localStorage.setItem("site_logo", FALLBACK_LOGO);
      localStorage.setItem("company_name", FALLBACK_NAME);
      alert("Failed to update settings. Reverted to defaults.");
    }
  };

  if (userType !== "admin") {
    return <p className="p-4 text-red-500">Access denied. Admins only.</p>;
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="bg-white shadow-xl rounded-2xl p-6 sm:p-8 border border-gray-100">
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
          Admin Settings
        </h2>

        {/* Company Name Input */}
        <label className="block mb-2 text-sm font-medium text-gray-600">
          Company Name
        </label>
        <input
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
          placeholder="Enter Company Name"
        />

        {/* Logo Path Input */}
        <label className="block mb-2 text-sm font-medium text-gray-600">
          Logo Path
        </label>
        <input
          type="text"
          value={logo}
          onChange={(e) => setLogo(e.target.value)}
          className="w-full px-4 py-2 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
          placeholder="/MedBuddyLogo.png"
        />

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-2 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-700 transition-all"
        >
          Save Settings
        </button>

        {/* Preview Section */}
        <div className="mt-8 text-center">
          <p className="mb-3 text-sm text-gray-500">Live Preview</p>
          <div className="inline-block p-6 bg-gray-50 border rounded-xl shadow-sm">
            {/* Company Name */}
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              {companyName || FALLBACK_NAME}
            </h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logo || FALLBACK_LOGO}
              alt="Logo Preview"
              className="w-40 h-auto object-contain mx-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
