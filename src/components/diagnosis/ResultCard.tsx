import Link from "next/link";
import { NumBadge, ColorName, DraftBadge } from "@/components/ui/NumBadge";
import { DetailList } from "@/components/ui/DetailList";
import { Reveal } from "@/components/ui/Reveal";
import { POSITIONS } from "@/lib/content";
import type { FreeResult, PositionKey } from "@/types/watashiiro";

/**
 * 診断結果のカード（A・B・Cそれぞれ）。
 * 元データ：js/ui.js（resultCard）
 */
export function ResultCard({ posKey, free, index }: { posKey: PositionKey; free: FreeResult; index: number }) {
  const P = POSITIONS[posKey];
  const tilt = index === 1 ? "rotate(-.35deg)" : index === 2 ? "rotate(.3deg)" : undefined;
  return (
    <Reveal
      as="article"
      className="paper relative overflow-hidden px-5 pb-[18px] pt-[22px]"
      style={{ ["--c" as string]: free.hex, transform: tilt }}
    >
      <header className="mb-3.5">
        <p className="m-0 mb-1 inline-flex items-center gap-2 text-sm tracking-[0.1em] text-text-soft">
          <span className="inline-grid h-[26px] w-[26px] place-items-center rounded-full bg-berry-milk font-head font-bold text-text">
            {posKey}
          </span>
          {P.name}（三角形の{P.tier}）
        </p>
        <h3 className="text-[21px] leading-[1.5]">{P.label}</h3>
        <p className="mt-1 text-[15.5px] text-text-soft">
          {P.desc}
          <span className="mt-1 block text-[13.5px] text-[#7E6E67]">
            {P.layer}＝{P.layerNote}
          </span>
        </p>
      </header>
      <div className="flex items-center gap-4 border-y border-dashed border-line py-3.5">
        <NumBadge number={free.number} hex={free.hex} />
        <div>
          <ColorName color={free.color} hex={free.hex} />
          {free.type && <p className="mt-0.5 text-[15px] text-text">{free.type}</p>}
          <DraftBadge isDraft={free.isDraft} />
        </div>
      </div>
      <DetailList free={free} />
      <p className="mt-3.5 text-right text-sm">
        <Link href={`/numbers#n${free.number}`} className="inline-flex min-h-11 items-center">
          数字図鑑で「{free.number}」を見る
        </Link>
      </p>
    </Reveal>
  );
}
