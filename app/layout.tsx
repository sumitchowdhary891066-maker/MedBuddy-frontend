import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EY Agentic AI",
  description: "Explore the world of Agentic AI",
  icons: {
    icon: "/Ai_home.png",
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
        {children}
      </body>
    </html>
  );
}
