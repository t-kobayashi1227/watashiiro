/** バイオリズムの無料項目に、プレミアム鑑定用の項目を足して返す（サーバー専用） */
import "server-only";
import { getBio } from "@/lib/content";
import { biorhythmPaidData } from "@/data/biorhythm-paid-data";
import { siteConfig } from "@/lib/config";
import type { NumerologyNumber, PaidBioResult } from "@/types/watashiiro";

export function getPaidBio(number: NumerologyNumber): PaidBioResult | null {
  const free = getBio(number);
  if (!free) return null;
  const visible = !free.isDraft || siteConfig.showDraftContent;
  const d = biorhythmPaidData[number];
  return {
    ...free,
    love: visible ? d.love : null,
    loveShort: visible ? d.loveShort : null,
    moneyShort: visible ? d.moneyShort : null,
    work: visible ? d.work : null,
    health: visible ? d.health : null,
  };
}
