import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { ReviewProvider } from "@/context/ReviewContext";

export const metadata: Metadata = {
  title: "Year-in-Review Analyst | Evidence-Grounded GenAI Reflection",
  description:
    "Transform your year of raw logs and notes into an honest, evidence-grounded reflection powered by Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d0b] text-gray-100 antialiased">
        <ReviewProvider>{children}</ReviewProvider>
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  );
}
