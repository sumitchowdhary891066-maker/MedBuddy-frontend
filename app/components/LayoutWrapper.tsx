"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsLoading(false);
    }, 0.1);

    return () => clearTimeout(timeout);
  }, [pathname]);

  if (pathname === "/login") return <>{children}</>;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-16 w-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xl font-semibold text-gray-600 animate-pulse">
            Loading MedBuddy AI...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
