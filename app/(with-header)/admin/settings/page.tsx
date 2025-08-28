// "use client";
// import { useState, useEffect } from "react";

// const AdminSettings = () => {
//   const [logo, setLogo] = useState("");
//   const [userType, setUserType] = useState<string | null>(null);

//   useEffect(() => {
//     const storedUserType = sessionStorage.getItem("user_type");
//     setUserType(storedUserType);

//     const savedLogo = localStorage.getItem("site_logo");
//     if (savedLogo) setLogo(savedLogo);
//   }, []);

//   const handleSave = async () => {
//     // Save to localStorage
//     localStorage.setItem("site_logo", logo);

//     // Save to API
//     await fetch("/api/settings/logo", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ logoPath: logo }),
//     });

//     alert("Logo updated successfully!");
//   };

//   if (userType !== "admin") {
//     return <p className="p-4 text-red-500">Access denied. Admins only.</p>;
//   }

//   return (
//     <div className="p-6 max-w-md mx-auto">
//       <h2 className="text-xl font-bold mb-4">Admin Settings</h2>
//       <label className="block mb-2">Logo Path</label>
//       <input
//         type="text"
//         value={logo}
//         onChange={(e) => setLogo(e.target.value)}
//         className="border p-2 w-full rounded mb-4"
//         placeholder="/IQVIA_Logo.png"
//       />
//       <button
//         onClick={handleSave}
//         className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-800"
//       >
//         Save
//       </button>
//     </div>
//   );
// };

// export default AdminSettings;


import AdminSettings from "../../../components/AdminSettings";

export default function SettingsPage() {
  return <AdminSettings />;
}


//import AdminSettings from "../../../components/AdminSettings";

// export default function SettingsPage() {
//   return (
//     <div>
//       <h1>Settings Page</h1>
//     </div>
//   );
// }
