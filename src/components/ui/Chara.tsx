import Image from "next/image";
import type { ReactNode } from "react";
import { characters } from "@/data/characters";
import type { NumerologyNumber } from "@/types/watashiiro";

/**
 * 説明してくれる動物（オリジナルキャラクター）と吹き出し。
 * 元データ：js/ui.js（chara）
 */
export function Chara({ number, bubble, small }: { number: NumerologyNumber | "guide"; bubble: ReactNode; small?: boolean }) {
  const id = number === "guide" ? characters.guide : characters.byNumber[number];
  if (!id) {
    return <div className="bubble bubble--solo">{bubble}</div>;
  }
  const size = small ? 64 : 120;
  return (
    <div className={`chara-say ${small ? "chara-say--sm" : ""}`}>
      <figure className="chara">
        <Image src={`/img/chara/${id}.webp`} alt="" width={size} height={Math.round((size * 100) / 120)} loading="lazy" />
        <figcaption>{characters.animals[id]}</figcaption>
      </figure>
      <div className="bubble">{bubble}</div>
    </div>
  );
}
