"use client";

/**
 * サイト共通フッター
 * 元データ：js/layout.js（buildFooter）
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { Ornament } from "@/components/layout/Ornament";
import { NAV } from "@/components/layout/nav";

export function SiteFooter() {
  const pathname = usePathname();
  /* 管理画面（admin.html相当）はサイト本体とは別デザインのため、共通フッターは出さない */
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer
      className="relative mt-16 border-t border-[rgba(140,122,114,0.35)] bg-bg px-5 pb-8 pt-[52px] text-center"
      style={{ boxShadow: "inset 0 6px 0 #FFF, inset 0 7px 0 rgba(140,122,114,.2)" }}
    >
      <div className="mb-2.5 flex justify-center gap-3 text-accent">
        <Ornament type="flower" className="h-[18px] w-[18px]" />
        <Ornament type="star" className="h-[18px] w-[18px]" />
        <Ornament type="flower" className="h-[18px] w-[18px]" />
      </div>
      <p className="mb-3.5 text-xl tracking-[0.2em]">
        <Logo text="わたしいろ" className="text-[30px]" />
      </p>
      <ul className="mx-auto mb-[18px] flex max-w-[640px] flex-wrap justify-center gap-x-1 gap-y-0 list-none p-0">
        {NAV.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="inline-flex min-h-11 items-center px-2.5 text-sm text-text no-underline">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto mb-2 max-w-[36em] text-[13px] leading-[1.8] text-text-soft">
        占いのご利用にあたっての注意事項は
        <Link href="/about" className="text-accent-strong underline">
          このサイトについて
        </Link>
        、個人情報の取り扱いは
        <Link href="/privacy" className="text-accent-strong underline">
          プライバシー
        </Link>
        をご覧ください。
      </p>
    </footer>
  );
}
