import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "QuantTrack | Premium Portfolio Analytics",
  description: "Track stocks and crypto with advanced tax and performance analytics",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div style={{ display: 'flex' }}>
          <Sidebar />
          <main style={{
            flex: 1,
            marginLeft: '260px',
            minHeight: '100vh',
            padding: '40px',
            background: 'radial-gradient(circle at top right, rgba(56, 189, 248, 0.05), transparent 40%)'
          }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
