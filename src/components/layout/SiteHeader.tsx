"use client";

/**
 * サイト共通ヘッダー（ロゴ・ハンバーガーメニュー・ナビ）
 * 元データ：js/layout.js（buildHeader）
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { Ornament } from "@/components/layout/Ornament";
import { NAV } from "@/components/layout/nav";

function pageFromPath(pathname: string): string {
  const item = NAV.find((n) => n.href === pathname);
  return item?.page ?? "";
}

export function SiteHeader() {
  const pathname = usePathname();
  const current = pageFromPath(pathname);
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
        btnRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  /* 管理画面（admin.html相当）はサイト本体とは別デザインのため、共通ヘッダーは出さない */
  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 bg-[rgba(255,254,251,0.86)] shadow-[0_1px_0_rgba(140,122,114,0.18)] backdrop-blur-[8px] nav:flex nav:items-center nav:justify-between">
      <div className="mx-auto flex min-h-[60px] max-w-[1080px] items-center justify-between px-4 py-2 nav:mx-0 nav:max-w-none">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-text no-underline">
          <Ornament type="berry" className="inline-flex h-[22px] w-5" />
          <Logo text="わたしいろ" className="text-[26px]" />
        </Link>
        <button
          ref={btnRef}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-full border border-line bg-card px-3.5 text-sm text-text nav:hidden"
          style={{ borderRadius: "22px 20px 23px 19px / 20px 23px 19px 22px" }}
        >
          <span aria-hidden="true" className="inline-flex flex-col gap-1">
            <span
              className="block h-[1.5px] w-4 bg-current transition-transform"
              style={open ? { transform: "translateY(5.5px) rotate(45deg)" } : undefined}
            />
            <span className="block h-[1.5px] w-4 bg-current transition-opacity" style={open ? { opacity: 0 } : undefined} />
            <span
              className="block h-[1.5px] w-4 bg-current transition-transform"
              style={open ? { transform: "translateY(-5.5px) rotate(-45deg)" } : undefined}
            />
          </span>
          <span>メニュー</span>
        </button>
      </div>
      <nav
        id="site-nav"
        ref={navRef}
        aria-label="サイト内メニュー"
        className={`border-t border-line nav:!block nav:border-0 ${open ? "block" : "hidden"}`}
      >
        <ul className="mx-auto flex max-w-[1080px] flex-col px-4 pb-4 pt-2 nav:flex-row nav:gap-1 nav:px-4 nav:py-0">
          {NAV.map((item) => {
            const isCurrent = item.page === current;
            return (
              <li key={item.href} className={item.footerOnlyWide ? "nav:hidden" : undefined}>
                <Link
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-12 items-center border-b border-dashed border-line px-2 no-underline nav:min-h-0 nav:border-0 nav:px-[9px] nav:text-sm nav:whitespace-nowrap ${
                    isCurrent ? "font-bold text-accent-strong" : "text-text"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
