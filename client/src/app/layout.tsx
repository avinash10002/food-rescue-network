import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "react-hot-toast";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata: Metadata = {
  title: "Food Rescue Network | Fighting Food Waste Together",
  description: "Connect food donors with NGOs and volunteers to rescue surplus food and feed those in need. Real-time tracking, smart matching, and community impact.",
  keywords: "food rescue, food waste, NGO, volunteer, food donation, community impact",
  openGraph: {
    title: "Food Rescue Network",
    description: "Fighting food waste, one meal at a time.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${inter.variable} ${outfit.variable} font-inter antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: "rgba(17, 24, 39, 0.95)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.1)",
                backdropFilter: "blur(12px)",
                borderRadius: "12px",
                padding: "12px 16px",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
