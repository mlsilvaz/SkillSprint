import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillSprint | Evidence-based adaptive learning",
  description: "Evidence-based adaptive learning for professionals, powered by GPT-5.6.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
