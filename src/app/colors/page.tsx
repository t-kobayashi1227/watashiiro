import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { ColorCard } from "@/components/zukan/ColorCard";
import { listByColor, getColor, colorTips } from "@/lib/content";

export const metadata: Metadata = {
  title: "色図鑑｜わたしいろ",
  description: "わたしいろで使う色と、それぞれの色に対応する数字。",
};

export default function ColorsPage() {
  const groups = listByColor();
  return (
    <>
      <PageHero
        kicker="COLORS"
        title="色図鑑"
        lead={
          <>
            ひとつの色に、ふたつの数字が対応することもあります。
            <br />
            同じ色でも、数字が違えば意味も違います。
          </>
        }
      />
      <section className="px-5 pt-6">
        <div className="mx-auto max-w-[760px]">
          <div className="grid gap-5 nav:grid-cols-2">
            {groups.map((g) => (
              <ColorCard key={g.color} group={g} info={getColor(g.color)} />
            ))}
          </div>
          {colorTips && (
            <div className="paper mt-5 block p-5">
              <h3 className="mb-2 font-head text-[17px]">自分の色のとり入れ方</h3>
              <p className="m-0">{colorTips}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
