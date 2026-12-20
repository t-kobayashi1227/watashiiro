import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { MyPageContent } from "@/components/mypage/MyPageContent";

export const metadata: Metadata = {
  title: "マイページ｜わたしいろ",
  description: "わたしいろの会員情報、お気に入りの人、鑑定履歴。",
};

export default function MyPage() {
  return (
    <>
      <PageHero kicker="MY PAGE" title="マイページ" lead="会員情報と、お気に入りの人・鑑定履歴。" />
      <section className="px-5 pt-6 pb-14">
        <div className="mx-auto max-w-[760px]">
          <MyPageContent />
        </div>
      </section>
    </>
  );
}
