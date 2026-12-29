import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { ResetPassword } from "@/components/mypage/ResetPassword";

export const metadata: Metadata = {
  title: "パスワードの設定｜わたしいろ",
  robots: { index: false },
};

export default function PasswordPage() {
  return (
    <>
      <PageHero kicker="MY PAGE" title="パスワードの設定" />
      <section className="px-5 pt-6 pb-14">
        <div className="mx-auto max-w-[760px]">
          <ResetPassword />
        </div>
      </section>
    </>
  );
}
