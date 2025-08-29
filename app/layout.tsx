import type { Metadata } from "next";
import "./globals.css";
import LayoutWrapper from "../app/components/LayoutWrapper";

export const metadata: Metadata = {
  title: "MedBuddy AI",
  description: "Explore the world of MedBuddy AI",
  icons: {
    icon: "/AI_meta.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
         <LayoutWrapper>
          {children}
        </LayoutWrapper>
      </body>
    </html>
  );
}
