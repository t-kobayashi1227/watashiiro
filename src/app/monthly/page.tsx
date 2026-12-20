import type { Metadata } from "next";
import { PageHero } from "@/components/cake/PageHero";
import { MonthlyForm } from "@/components/monthly/MonthlyForm";

export const metadata: Metadata = {
  title: "今月のわたし｜わたしいろ",
  description: "今日・今月・来月の流れと運気カレンダー。日付に合わせて自動で更新されるプレミアム鑑定。",
};

export default function MonthlyPage() {
  return (
    <>
      <PageHero
        kicker="MY MONTH"
        title="今月のわたし"
        lead={
          <>
            今日・今月・来月の流れと、運気カレンダー。
            <br />
            日付に合わせて、毎日・毎月自動で更新されます。
          </>
        }
      />
      <MonthlyForm />
    </>
  );
}
