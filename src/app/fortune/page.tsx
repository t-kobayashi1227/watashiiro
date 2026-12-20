import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { FortuneForm } from "@/components/fortune/FortuneForm";

export const metadata: Metadata = {
  title: "運勢・バイオリズム｜わたしいろ",
  description: "生年月日から、9年周期のバイオリズムと、年・月・日の運勢を占います。",
};

export default function FortunePage() {
  return (
    <>
      <PageHero
        kicker="BIORHYTHM"
        title="運勢とバイオリズム"
        lead={
          <>
            生年月日から、今がどんな「季節」かを。
            <br />
            年・月・日の運勢と、9年の流れがわかります。
          </>
        }
      />
      <FortuneForm />
    </>
  );
}
