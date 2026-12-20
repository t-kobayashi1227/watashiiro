import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { FufuForm } from "@/components/fufu/FufuForm";

export const metadata: Metadata = {
  title: "ふたりの結婚後の相性｜わたしいろ",
  description: "ふたりの名前と生年月日から、結婚の前とあと、そしてこれからの9年を読み解く鑑定。",
};

export default function FufuPage() {
  return (
    <>
      <PageHero
        kicker="AFTER MARRIAGE"
        title="ふたりの結婚後の相性"
        lead={
          <>
            ふたりの名前と生年月日から、
            <br />
            結婚の前とあと、これからの9年を読み解きます。
          </>
        }
      />
      <FufuForm />
    </>
  );
}
