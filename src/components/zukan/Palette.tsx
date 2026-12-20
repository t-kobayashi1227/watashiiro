import Image from "next/image";
import Link from "next/link";
import { NumBadge } from "@/components/ui/NumBadge";
import { characters } from "@/data/characters";
import type { FreeResult } from "@/types/watashiiro";

/** public/img/chara/ の元画像サイズ（アスペクト比を保ったまま表示幅46pxへ縮小するため） */
const CHARA_IMAGE_SIZE: Record<string, [number, number]> = {
  kuma: [240, 208],
  usagi: [231, 240],
  neko: [240, 225],
  inu: [240, 195],
  panda: [240, 207],
  hamster: [240, 224],
  hiyoko: [240, 194],
  azarashi: [240, 168],
  tanuki: [240, 207],
  buta: [240, 198],
  penguin: [240, 201],
  hitsuji: [240, 195],
};

export function Palette({ items }: { items: FreeResult[] }) {
  return (
    <ul className="m-0 grid grid-cols-4 gap-x-1.5 gap-y-[18px] p-0 list-none nav:grid-cols-6">
      {items.map((f) => {
        const charaId = characters.byNumber[f.number];
        const size = charaId && CHARA_IMAGE_SIZE[charaId];
        return (
          <li key={f.number}>
            <Link href={`/numbers#n${f.number}`} className="flex min-h-11 flex-col items-center gap-1 text-text no-underline">
              {charaId && size && (
                <Image
                  src={`/img/chara/${charaId}.webp`}
                  alt=""
                  width={size[0]}
                  height={size[1]}
                  loading="lazy"
                  className="relative z-10 -mb-2.5 h-auto w-[46px]"
                />
              )}
              <NumBadge number={f.number} hex={f.hex} />
              <span className="text-[13px]">{f.color}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
