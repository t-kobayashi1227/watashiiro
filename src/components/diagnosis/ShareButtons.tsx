"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/config";

/**
 * 共有（名前・生年月日は含めない）。
 * 元データ：js/ui.js（share）
 */
export function ShareButtons({ shareText, onReset }: { shareText: string; onReset: () => void }) {
  const [status, setStatus] = useState("");

  async function handleShare() {
    const full = siteConfig.siteUrl ? `${shareText}\n${siteConfig.siteUrl}` : shareText;
    if (navigator.share) {
      try {
        await navigator.share(siteConfig.siteUrl ? { text: shareText, url: siteConfig.siteUrl } : { text: shareText });
      } catch {
        /* キャンセル時は何もしない */
      }
      return;
    }
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(full);
        setStatus("共有用の文章をコピーしました。SNSに貼り付けてください。");
      } catch {
        setStatus("コピーできませんでした。");
      }
      return;
    }
    setStatus(full);
  }

  return (
    <div className="mt-8 grid justify-items-center gap-3 text-center">
      <button type="button" onClick={handleShare} className="btn-cake inline-flex min-h-[52px] w-full max-w-[360px] items-center justify-center bg-berry-milk px-7 text-text">
        結果を共有する
      </button>
      <button type="button" onClick={onReset} className="btn-cake inline-flex min-h-[52px] w-full max-w-[360px] items-center justify-center bg-bg px-7 text-text">
        もう一度診断する
      </button>
      <p role="status" aria-live="polite" className="m-0 min-h-[1em] text-sm text-accent-strong">
        {status}
      </p>
      <p className="mt-4 text-sm text-text-soft">共有する文章には、名前や生年月日は入りません。</p>
    </div>
  );
}
