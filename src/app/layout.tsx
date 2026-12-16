import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { LogeralAuthConfigProvider } from "logeral-auth";
import { logeralAuthConfig } from "@/logeral-auth.config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Logeral example",
  description: "Example app for logeral-auth",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LogeralAuthConfigProvider config={logeralAuthConfig}>
          {children}
        </LogeralAuthConfigProvider>
      </body>
    </html>
  );
}
