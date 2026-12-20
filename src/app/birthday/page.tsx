import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { DiagnosisForm } from "@/components/diagnosis/DiagnosisForm";

export const metadata: Metadata = {
  title: "誕生日だけで診断｜わたしいろ",
  description: "生年月日だけで、深層意識を表すバースデーカラーナンバーを診断します。",
};

export default function BirthdayPage() {
  return (
    <>
      <PageHero
        kicker="BIRTHDAY COLOR"
        title="誕生日だけで診断"
        lead={
          <>
            生年月日だけで、深層意識（本心・本質）を表す
            <br />
            バースデーカラーナンバー（C）がわかります。
          </>
        }
      />
      <DiagnosisForm mode="birthday" />
    </>
  );
}
