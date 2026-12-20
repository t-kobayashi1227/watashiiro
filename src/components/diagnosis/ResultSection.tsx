"use client";

import { useEffect, useRef } from "react";
import { TriangleSVG } from "@/components/diagnosis/TriangleSVG";
import { ResultCard } from "@/components/diagnosis/ResultCard";
import { ShareButtons } from "@/components/diagnosis/ShareButtons";
import { NumBadge } from "@/components/ui/NumBadge";
import { Chara } from "@/components/ui/Chara";
import { POSITIONS } from "@/lib/content";
import type { FreeResult, PositionKey } from "@/types/watashiiro";

export function ResultSection({
  mode,
  keys,
  items,
  who,
  onReset,
}: {
  mode: "full" | "birthday";
  keys: PositionKey[];
  items: Partial<Record<PositionKey, FreeResult>>;
  who: string;
  onReset: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
    titleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const shareText =
    mode === "full"
      ? `わたしいろで診断しました。わたしの色は ${keys.map((k) => `${items[k]!.color}（${items[k]!.number}）`).join("・")} でした。`
      : `わたしいろで診断しました。わたしのバースデーカラーは ${items.C!.color}（${items.C!.number}）でした。`;

  return (
    <section className="sponge-bg -mx-5 mt-0 px-5 pb-14 pt-8">
      <div className="mx-auto max-w-[760px]">
        <div className="mb-7 text-center">
          <p className="m-0 text-xs tracking-[0.3em] text-text-soft">YOUR COLORS</p>
          <h2 ref={titleRef} tabIndex={-1} className="text-[clamp(24px,6.4vw,30px)] font-head outline-none">
            {mode === "full" ? "あなたのわたしいろ" : "あなたのバースデーカラー"}
          </h2>
          <p className="mt-2 font-head text-[15px] tracking-[0.1em] text-text-soft">{who}</p>
        </div>

        <div className="paper grid items-center justify-items-center gap-5 px-4 py-6 nav:grid-cols-2 nav:px-8">
          <TriangleSVG items={items} />
          <ul className="m-0 grid w-full gap-2.5 p-0 text-[15px] list-none">
            {keys.map((k) => {
              const it = items[k]!;
              const P = POSITIONS[k];
              return (
                <li key={k} className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-dashed border-line pb-2">
                  <span className="w-[1.2em] font-head font-bold text-accent-strong">{k}</span>
                  <span className="inline-flex flex-col leading-[1.45]">
                    {P.short}
                    <small className="text-[12.5px] text-text-soft">{P.name}</small>
                  </span>
                  <span className="ml-auto inline-flex items-center gap-2 font-head font-bold">
                    <NumBadge number={it.number} hex={it.hex} size="sm" />
                    {it.color}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {mode === "birthday" && (
          <p className="mt-4 text-sm text-text-soft">
            誕生日だけの診断では、下段の C（深層意識）だけがわかります。上段・中段も知りたい方は{" "}
            <a href="/diagnosis">総合診断</a> へ。
          </p>
        )}

        <div className="mt-5">
          <Chara
            number="guide"
            small
            bubble={
              <p className="m-0">
                {mode === "full" ? "3つの数字を、それぞれ担当の子が説明するね。" : "あなたの数字を、担当の子が説明するね。"}
                くわしく知りたいところは、下の見出しをタップしてひらいてね。
              </p>
            }
          />
        </div>

        <div className="mt-6 grid gap-[18px]">
          {keys.map((k, i) => (
            <ResultCard key={k} posKey={k} free={items[k]!} index={i} />
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-text-soft">
          今年の流れも知りたい方は <a href="/fortune">運勢・バイオリズム</a> へ。
        </p>

        <ShareButtons shareText={shareText} onReset={onReset} />

        <p className="mt-8 rounded-2xl bg-pink-soft p-4 text-center text-sm text-text-soft">
          占いは自己理解・娯楽の参考です。科学的な性格診断や職業適性検査ではありません。
        </p>
      </div>
    </section>
  );
}
