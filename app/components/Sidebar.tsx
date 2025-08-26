"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FaHeadset, FaCog } from "react-icons/fa";
import { navBarDetails } from "../Data/NavBarDetails";
import Image from "next/image";

// Props
interface SidebarProps {
  className?: string;
}

// Sub-option structure
interface SubOption {
  id: number;
  title: string;
  iconLink: string;
  navigationUrl: string;
  newWindow?: boolean;
}

// Main nav option structure
interface NavOption {
  id: number;
  title: string;
  iconLink: string;
  navigationUrl: string;
  usertype: string[];
  subOptions?: SubOption[];
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [user_type, setUserType] = useState<string | null>(null);
  const [expandedMenu, setExpandedMenu] = useState<number | null>(null);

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

  const toggleSubMenu = (id: number) => {
    setExpandedMenu((prev) => (prev === id ? null : id));
  };

  const handleSubMenuClick = (url: string) => {
    router.push(url);
  };

  return (
    <div
      className={`flex flex-col fixed top-16 left-0 h-screen w-64 z-40 bg-white overflow-y-auto ${className || ""}`}
    >
      {/* Navigation Items */}
      <div className="p-8 flex-grow">
        <ul className="space-y-4">
          {user_type &&
            navBarDetails
              .filter((option: NavOption) => option.usertype.includes(user_type))
              .map((option: NavOption) => {
                const isActive = pathname === option.navigationUrl;
                const isExpanded = expandedMenu === option.id;

                return (
                  <li key={option.id} className="flex flex-col">
                    {/* Main Option */}
                    <div
                      className={`flex items-center px-2 py-1 rounded-md cursor-pointer ${
                        isActive
                          ? "bg-gray-300 text-blue-600 font-bold"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      {option.subOptions && option.subOptions.length > 0 ? (
                        <div
                          onClick={() => toggleSubMenu(option.id)}
                          className="flex items-center w-full"
                        >
                          <Image
                            src={option.iconLink}
                            alt={option.title}
                            width={20}
                            height={20}
                            className={`mr-2 transition-all ${
                              isActive ? "bluescale" : "grayscale"
                            }`}
                          />
                          <span>{option.title}</span>
                        </div>
                      ) : option.navigationUrl ? (
                        <Link
                          href={option.navigationUrl}
                          className="flex items-center w-full"
                        >
                          <Image
                            src={option.iconLink}
                            alt={option.title}
                            width={20}
                            height={20}
                            className={`mr-2 transition-all ${
                              isActive ? "bluescale" : "grayscale"
                            }`}
                          />
                          <span>{option.title}</span>
                        </Link>
                      ) : (
                        <div className="flex items-center w-full">
                          <Image
                            src={option.iconLink}
                            alt={option.title}
                            width={20}
                            height={20}
                            className="mr-2 transition-all grayscale"
                          />
                          <span>{option.title}</span>
                        </div>
                      )}
                    </div>

                    {/* Sub-options (still commented out but also fixed) */}
                    {/* {option.subOptions && option.subOptions.length > 0 && isExpanded && (
                      <ul className="ml-6 mt-2 space-y-2">
                        {option.subOptions.map((subOption: SubOption) => {
                          const isSubActive = pathname === subOption.navigationUrl;
                          return (
                            <li
                              key={subOption.id}
                              className={`flex items-center px-2 py-1 rounded-md cursor-pointer ${
                                isSubActive
                                  ? "bg-gray-200 text-blue-500 font-semibold"
                                  : "hover:bg-gray-100"
                              }`}
                            >
                              {subOption.newWindow ? (
                                <a
                                  href={subOption.navigationUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center w-full"
                                >
                                  <Image
                                    src={subOption.iconLink}
                                    alt={subOption.title}
                                    width={16}
                                    height={16}
                                    className={`mr-2 transition-all ${
                                      isSubActive ? "bluescale" : "grayscale"
                                    }`}
                                  />
                                  <span>{subOption.title}</span>
                                </a>
                              ) : (
                                <div
                                  onClick={() =>
                                    handleSubMenuClick(subOption.navigationUrl)
                                  }
                                  className="flex items-center w-full"
                                >
                                  <Image
                                    src={subOption.iconLink}
                                    alt={subOption.title}
                                    width={16}
                                    height={16}
                                    className={`mr-2 transition-all ${
                                      isSubActive ? "bluescale" : "grayscale"
                                    }`}
                                  />
                                  <span>{subOption.title}</span>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )} */}
                  </li>
                );
              })}
        </ul>
      </div>

      {/* Support and Settings */}
      <div className="p-8 mt-auto mb-28">
        <div
          className="mx-auto mb-4"
          style={{ borderTop: "1px solid rgba(217, 217, 217, 1)" }}
        />
        <ul className="space-y-4">
          <li
            className={`${
              pathname === "/support"
                ? "text-blue-600 font-bold px-2 flex items-center"
                : "flex items-center px-2"
            }`}
          >
            <Link href="/support" className="flex items-center">
              <FaHeadset className="mr-2" />
              Support
            </Link>
          </li>
          <li
            className={`${
              pathname === "/settings"
                ? "text-blue-600 font-bold px-2 flex items-center"
                : "flex items-center px-2"
            }`}
          >
            <Link href="/settings" className="flex items-center">
              <FaCog className="mr-2" />
              Settings
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;
