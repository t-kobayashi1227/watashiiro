/** プレミアム鑑定の受け渡しの型（サーバー・ブラウザ共通。文章は入れない） */
export interface PremiumSection {
  no: number;
  title: string;
  html: string;
}
export interface PremiumResult {
  teaser: string;
  sections: PremiumSection[];
}

export const READING_IDS = ["kaisei-premium", "biorhythm-9", "monthly", "aisho", "fufu-aisho"] as const;
export type ReadingId = (typeof READING_IDS)[number];

/** POST /api/reading/:id の返事。sections が null のときは、お試し部分（teaser）だけ */
export interface ReadingResponse {
  teaser: string;
  sections: PremiumSection[] | null;
}
