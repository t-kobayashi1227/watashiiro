import { NumBadge, ColorName, DraftBadge } from "@/components/ui/NumBadge";
import { DetailList } from "@/components/ui/DetailList";
import { Reveal } from "@/components/ui/Reveal";
import type { FreeResult } from "@/types/watashiiro";

/**
 * 数字図鑑のカード。
 * 元データ：js/ui.js（numberCard）
 */
export function NumberCard({ free }: { free: FreeResult }) {
  return (
    <Reveal
      as="article"
      id={`n${free.number}`}
      className="paper relative scroll-mt-20 px-5 pb-[18px] pt-[22px]"
      style={{ ["--c" as string]: free.hex }}
    >
      <div className="flex items-center gap-4 border-y border-dashed border-line py-3.5">
        <NumBadge number={free.number} hex={free.hex} size="lg" />
        <div>
          <h2 className="text-sm font-normal tracking-[0.2em] text-text-soft">数字 {free.number}</h2>
          <ColorName color={free.color} hex={free.hex} />
          {free.type && <p className="mt-0.5 text-[15px] text-text">{free.type}</p>}
          <DraftBadge isDraft={free.isDraft} />
        </div>
      </div>
      <DetailList free={free} />
    </Reveal>
  );
}
