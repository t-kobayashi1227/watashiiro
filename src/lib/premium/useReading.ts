"use client";

/**
 * プレミアム鑑定の文章をサーバー（POST /api/reading/:id）から受け取るフック。
 * 会員限定（paid）のときは常に全文を頼み、返すかどうかはサーバーに任せる。
 * 読めない人（運営者用デモの未会員など）の画面では、お試し部分（teaser）だけを頼む。
 */
import { useCallback, useEffect, useState } from "react";
import type { ShopState } from "@/lib/member/useShop";
import type { ReadingId, ReadingResponse } from "@/lib/premium/reading-types";

export interface Reading {
  data: ReadingResponse | null;
  error: string | null;
  retry: () => void;
}

const NETWORK_ERROR = "鑑定文を読み込めませんでした。通信の状態を確認して、もう一度お試しください。";

export function useReading(id: ReadingId, input: object | null, shop: ShopState): Reading {
  const [state, setState] = useState<{ key: string; data: ReadingResponse | null; error: string | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  /* 送る内容そのものを目印にして、入力が変わったあとに古い返事を表示しないようにする */
  const body = input && shop.ready ? JSON.stringify({ input, teaserOnly: shop.mode !== "paid" && !shop.canRead }) : null;
  const key = `${id}:${attempt}:${body}`;

  useEffect(() => {
    if (!body) return;
    const abort = new AbortController();
    (async () => {
      let next: { data: ReadingResponse | null; error: string | null };
      try {
        const res = await fetch(`/api/reading/${id}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: abort.signal,
        });
        const json = await res.json();
        next = res.ok ? { data: json as ReadingResponse, error: null } : { data: null, error: (json as { error?: string }).error ?? NETWORK_ERROR };
      } catch {
        next = { data: null, error: NETWORK_ERROR };
      }
      if (!abort.signal.aborted) setState({ key, ...next });
    })();
    return () => abort.abort();
  }, [id, body, key]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const current = state?.key === key ? state : null;
  return { data: current?.data ?? null, error: current?.error ?? null, retry };
}
