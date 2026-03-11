import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./ui/Orb.css"; // Your Orb CSS

// 1. Import the new components
import { ServerStatusProvider } from "./context/ServerStatusContext";
import ServerStatusModal from "../components/ui/ServerStatusModal";
import ClientSideLayout from "./ClientSideLayout"; // <-- 1. IMPORT NEW WRAPPER

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Social Network Graph",
  description: "A DSA project",
  icons: {
    icon: null, // disable Next.js default favicon
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <ServerStatusProvider>
          {/* 2. Wrap {children} with the new layout */}
          <ClientSideLayout>
            {children}
          </ClientSideLayout>
          
          <ServerStatusModal />
        </ServerStatusProvider>
      </body>
    </html>
  );
}