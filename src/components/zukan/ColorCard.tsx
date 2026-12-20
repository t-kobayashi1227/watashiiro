"use client";

import Link from "next/link";
import { NumBadge, DraftBadge } from "@/components/ui/NumBadge";
import { Fold } from "@/components/ui/Fold";
import { Tags } from "@/components/ui/Tags";
import { textColorFor } from "@/lib/color-contrast";
import { useReveal } from "@/lib/useReveal";
import type { ColorGroup, ColorInfo } from "@/types/watashiiro";

export function ColorCard({ group, info }: { group: ColorGroup; info: ColorInfo | null }) {
  const ref = useReveal<HTMLElement>();
  return (
    <article
      ref={ref}
      id={`c-${group.color}`}
      className="paper reveal-card flex h-full scroll-mt-20 flex-col overflow-hidden p-0"
    >
      <div
        className="flex h-[92px] items-end rounded-t-[20px] px-[18px] py-3 font-head text-[13px] tracking-[0.3em]"
        style={{ background: group.hex, color: textColorFor(group.hex), borderRadius: "20px 24px 0 0 / 24px 20px 0 0" }}
      >
        <span>{group.color}</span>
      </div>
      <div className="flex flex-1 flex-col px-[18px] pb-[18px] pt-4">
        <h2 className="mb-2.5 text-[22px]">{group.color}</h2>
        <ul className="m-0 grid gap-2.5 p-0 list-none">
          {group.numbers.map((f) => (
            <li key={f.number} className="flex items-start gap-3">
              <NumBadge number={f.number} hex={f.hex} size="sm" />
              <div>
                <Link href={`/numbers#n${f.number}`} className="text-[15px] font-bold">
                  数字 {f.number}
                </Link>
                {f.type && <span className="block text-sm leading-[1.6] text-text-soft">{f.type}</span>}
                <DraftBadge isDraft={f.isDraft} />
              </div>
            </li>
          ))}
        </ul>
        {info && (
          <>
            <h3 className="mt-4 font-head text-[15.5px]">この色を持つ人によくあること</h3>
            <ul className="list-disc pl-[1.1em] text-[15px] leading-[1.8] marker:text-accent">
              {info.tendencies.map((t, i) => (
                <li key={i} className="mb-1">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              <Fold title="感情・思考・行動のパターン">
                <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">感情のパターン</p>
                <div className="mb-3 grid gap-1.5">
                  <Tags items={info.feelUp} variant="plain" />
                  <Tags items={info.feelDown} variant="plain" />
                </div>
                <p className="mb-1.5 text-[13px] font-bold tracking-[0.08em] text-accent-strong">思考・行動のパターン</p>
                <div className="grid gap-1.5">
                  <Tags items={info.actUp} variant="plain" />
                  <Tags items={info.actDown} variant="plain" />
                </div>
              </Fold>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
