"use client";

/**
 * 運営者用デモの状態バッジ（URLに #demo が付いているときだけ表示）。
 * 元データ：js/layout.js（buildHeader内のdemo-flag）
 * 会員の状態をその場で切りかえて、プレミアム鑑定・マイページの見え方を確認できる。
 * お金は一切動かない。
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShop } from "@/lib/member/useShop";
import type { MemberStatus } from "@/lib/member/shop";

const STATES: { value: MemberStatus; label: string }[] = [
  { value: "guest", label: "未ログイン" },
  { value: "registered", label: "会員登録のみ" },
  { value: "active", label: "プレミアム会員" },
  { value: "past_due", label: "お支払いエラー" },
  { value: "canceled", label: "解約手続き済み" },
];

export function DemoBadge() {
  const shop = useShop();
  const pathname = usePathname();
  if (!shop.ready || !shop.isDemo || pathname?.startsWith("/admin")) return null;

  return (
    <div className="demo-flag" role="region" aria-label="運営者用デモ">
      <span>デモ</span>
      <select
        aria-label="デモで表示する会員の状態"
        value={shop.member.status === "expired" ? "canceled" : shop.member.status}
        onChange={(e) => shop.setDemoState(e.target.value as MemberStatus)}
      >
        {STATES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      <Link href="/mypage">マイページ</Link>
      <button type="button" onClick={shop.endDemo}>
        終了
      </button>
    </div>
  );
}
