import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ReviewProvider } from "@/context/ReviewContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { SessionProviderWrapper } from "@/components/SessionProviderWrapper";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-display",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
});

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
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-paper text-ink antialiased">
        <SessionProviderWrapper>
          <LoadingScreen />
          <ReviewProvider>{children}</ReviewProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
