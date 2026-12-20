import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { AishoForm } from "@/components/aisho/AishoForm";

export const metadata: Metadata = {
  title: "好きな人との相性｜わたしいろ",
  description: "ふたりの生年月日から、惹かれ合う理由やすれ違いやすいポイントを読み解く相性鑑定。",
};

export default function AishoPage() {
  return (
    <>
      <PageHero
        kicker="YOU & ME"
        title="好きな人との相性"
        lead={
          <>
            ふたりの生年月日から、
            <br />
            惹かれ合う理由やすれ違いやすいところを読み解きます。
          </>
        }
      />
      <AishoForm />
    </>
  );
}
