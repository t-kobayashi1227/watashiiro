import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { NumberJumpNav } from "@/components/zukan/NumberJumpNav";
import { NumberCard } from "@/components/zukan/NumberCard";
import { listAll } from "@/lib/content";

export const metadata: Metadata = {
  title: "数字図鑑｜わたしいろ",
  description: "1〜9、11、22 の数字それぞれの色・強み・注意点。",
};

export default function NumbersPage() {
  const all = listAll();
  return (
    <>
      <PageHero kicker="NUMBERS" title="数字図鑑" lead="わたしいろで使う数字は、1〜9 と 11、22 の11種類です。" />
      <section className="px-5 pt-6">
        <div className="mx-auto max-w-[760px]">
          <NumberJumpNav items={all} />
          <div className="grid gap-[18px]">
            {all.map((free) => (
              <NumberCard key={free.number} free={free} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
