import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { Header, DesktopHeader } from "@/components/Header";
import { MathJaxProvider } from "@/components/MathJaxProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "unified-hwpeq | HWPEQ Parser & Converter",
  description: "Parse and convert HWPEQ (HWP Equation) format with unified.js ecosystem",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <MathJaxProvider>
          <div className="flex min-h-screen">
            <Sidebar />
            <div className="flex-1 lg:ml-64">
              <Header />
              <DesktopHeader />
              <main className="min-h-screen">
                {children}
              </main>
            </div>
          </div>
        </MathJaxProvider>
      </body>
    </html>
  );
}
