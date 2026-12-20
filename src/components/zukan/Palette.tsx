import Image from "next/image";
import Link from "next/link";
import { NumBadge } from "@/components/ui/NumBadge";
import { characters } from "@/data/characters";
import type { FreeResult } from "@/types/watashiiro";

export function Palette({ items }: { items: FreeResult[] }) {
  return (
    <ul className="m-0 grid grid-cols-4 gap-x-1.5 gap-y-[18px] p-0 list-none nav:grid-cols-6">
      {items.map((f) => {
        const charaId = characters.byNumber[f.number];
        return (
          <li key={f.number}>
            <Link href={`/numbers#n${f.number}`} className="flex min-h-11 flex-col items-center gap-1 text-text no-underline">
              {charaId && <Image src={`/img/chara/${charaId}.webp`} alt="" width={28} height={24} loading="lazy" />}
              <NumBadge number={f.number} hex={f.hex} />
              <span className="text-[13px]">{f.color}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
