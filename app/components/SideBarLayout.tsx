"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

const SideBarLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  return (
    <div className="flex overflow-hidden">
      {/* Fixed Sidebar */}
      {pathname !== "/login" && (
        <Sidebar
          className={
            "fixed top-16 left-0 h-screen w-64 z-40 shadow-md bg-white"
          }
        />
      )}

      {/* Main content area */}
      <main
        className={`flex-1 pl-64 pt-18 overflow-x-hidden overflow-y-auto`}
      >
        {children}
      </main>
    </div>
  );
};

export default SideBarLayout;
