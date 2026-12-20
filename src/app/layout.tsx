import type { Metadata, Viewport } from "next";
import { Klee_One, Yomogi, Zen_Maru_Gothic } from "next/font/google";
import { CakeDefs } from "@/components/cake/CakeDefs";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { DemoBadge } from "@/components/layout/DemoBadge";
import "./globals.css";

const kleeOne = Klee_One({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-klee-one",
  display: "swap",
});
const yomogi = Yomogi({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-yomogi",
  display: "swap",
});
const zenMaru = Zen_Maru_Gothic({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-zen-maru",
  display: "swap",
});

export const metadata: Metadata = {
  title: "わたしいろ｜数字と色で、本当の自分に出会う。",
  description: "名前と生年月日から、あなたの3つの数字と色を占う数秘・カラー占い「わたしいろ」。",
};

export const viewport: Viewport = {
  themeColor: "#FFF9F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${kleeOne.variable} ${yomogi.variable} ${zenMaru.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          本文へ移動
        </a>
        <CakeDefs />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <DemoBadge />
      </body>
    </html>
  );
}
