"use client";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Sidebar from "./Sidebar";

const SideBarLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isLoginPage = pathname === "/login";

  return (
    <div className="flex overflow-hidden relative min-h-screen">
      {!isLoginPage && (
        <Sidebar className="hidden lg:block fixed top-16 left-0 h-screen w-64 bg-white shadow-md z-40" />
      )}

      {!isLoginPage && (
        <div
          className={`fixed inset-0 z-50 lg:hidden ${
            sidebarOpen ? "flex" : "hidden"
          }`}
        >
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50"
            onClick={() => setSidebarOpen(false)}
          />

          {/* Sidebar Drawer */}
          <div className="relative w-64 bg-white shadow-lg h-full z-50 pt-16">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-gray-700 text-2xl z-50 cursor-pointer"
              aria-label="Close Sidebar"
            >
              &times;
            </button>
            <Sidebar
              className="w-full h-full"
              setSidebarOpen={setSidebarOpen}
            />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div
        className={`flex-1 w-full overflow-x-hidden overflow-y-auto transition-all duration-300 ${
          !isLoginPage ? "pt-16" : ""
        } ${!isLoginPage ? "lg:pl-64" : ""}`}
      >
        {/* Hamburger button on small to medium screens */}
        {!isLoginPage && (
          <div className="lg:hidden p-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-700 focus:outline-none"
              aria-label="Open Sidebar"
            >
              <svg
                className="w-6 h-6 cursor-pointer"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Page content */}
        {children}
      </div>
    </div>
  );
};

export default SideBarLayout;
