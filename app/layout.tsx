import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Playfair_Display } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const hasClerk =
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== "pk_test_your_key_here";

export const metadata: Metadata = {
  title: "ExamCram AI - Source-cited study packs for exams",
  description:
    "Upload course material and create a source-cited study pack with practice questions, flashcards, mind maps, and a Night Before review guide.",
  keywords: [
    "exam prep",
    "study app",
    "AI study guide",
    "university notes",
    "flashcards",
    "practice questions",
    "lecture notes",
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const inner = (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${sans.variable} ${mono.variable} ${serif.variable}`}
    >
      <body className="font-sans antialiased bg-background text-foreground min-h-screen">
        <div className="min-h-screen flex flex-col">{children}</div>
      </body>
    </html>
  );

  if (hasClerk) {
    const { ClerkProvider } = await import("@clerk/nextjs");
    const { dark } = await import("@clerk/themes");
    return (
      <ClerkProvider
        appearance={{
          baseTheme: dark,
          variables: {
            colorPrimary: "hsl(263, 85%, 67%)",
            colorBackground: "hsl(240, 14%, 5%)",
            colorInputBackground: "hsl(240, 8%, 14%)",
            colorText: "hsl(0, 0%, 98%)",
            colorTextSecondary: "hsl(240, 5%, 68%)",
            borderRadius: "0.875rem",
          },
        }}
      >
        {inner}
      </ClerkProvider>
    );
  }

  return inner;
}
