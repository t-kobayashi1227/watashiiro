import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { DiagnosisForm } from "@/components/diagnosis/DiagnosisForm";

export const metadata: Metadata = {
  title: "総合診断｜わたしいろ",
  description: "ローマ字の名前と生年月日から、A・B・Cの3つの数字と色を診断します。",
};

export default function DiagnosisPage() {
  return (
    <>
      <PageHero
        kicker="DIAGNOSIS"
        title="総合診断"
        lead={
          <>
            名前（ローマ字）と生年月日から、
            <br />
            A・B・C の3つの数字と色を導きます。
          </>
        }
      />
      <DiagnosisForm mode="full" />
    </>
  );
}
