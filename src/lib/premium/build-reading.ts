/**
 * 送られてきた入力を確認して、鑑定文を組み立てる（サーバー専用）。
 * 数字（A・B・C）はブラウザの計算結果を受け取らず、ここで計算し直す。
 */
import "server-only";
import { calcA, calcB, calcC, normalizeName, NumerologyError, parseBirth, type ParsedBirth } from "@/lib/numerology";
import { siteConfig } from "@/lib/config";
import { build as buildAisho } from "@/lib/premium/aisho-premium";
import { build as buildBiorhythm } from "@/lib/premium/biorhythm-premium";
import { build as buildFufu, type FufuPerson } from "@/lib/premium/fufu-premium";
import { build as buildKaisei } from "@/lib/premium/kaisei-premium";
import { build as buildMonthly } from "@/lib/premium/monthly-premium";
import type { PremiumResult, ReadingId } from "@/lib/premium/reading-types";
import type { NumerologyNumber } from "@/types/watashiiro";

type Fields = Record<string, unknown>;

function fields(v: unknown): Fields {
  if (typeof v !== "object" || v === null || Array.isArray(v)) throw new NumerologyError("入力内容を確認できませんでした。");
  return v as Fields;
}
function birth(v: unknown): ParsedBirth {
  const b = fields(v);
  return parseBirth(b.year, b.month, b.day);
}
function year(v: unknown): number {
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1900 || v > 2200) throw new NumerologyError("年を正しく指定してください。");
  return v;
}
function person(v: unknown): FufuPerson {
  const p = fields(v);
  return { surname: normalizeName(p.surname, "名字"), given: normalizeName(p.given, "名前"), birth: birth(p.birth) };
}

export function buildReading(id: ReadingId, raw: unknown): PremiumResult {
  const input = fields(raw);
  switch (id) {
    case "aisho":
      return buildAisho({ me: { birth: birth(input.me) }, partner: { birth: birth(input.partner) }, thisYear: year(input.thisYear) });
    case "fufu-aisho":
      if (input.changer !== "me" && input.changer !== "partner") throw new NumerologyError("名字が変わる人を選んでください。");
      return buildFufu({ me: person(input.me), partner: person(input.partner), changer: input.changer, thisYear: year(input.thisYear) });
    case "kaisei-premium": {
      const given = normalizeName(input.given, "名前");
      const before = normalizeName(input.before, "今の名字");
      const after = normalizeName(input.after, "比べたい名字");
      const b = birth(input.birth);
      return buildKaisei({
        given,
        before,
        after,
        birth: b,
        thisYear: year(input.thisYear),
        bA: calcA(before, given) as NumerologyNumber,
        bB: calcB(before, given) as NumerologyNumber,
        aA: calcA(after, given) as NumerologyNumber,
        aB: calcB(after, given) as NumerologyNumber,
        C: calcC(b.year, b.month, b.day) as NumerologyNumber,
      });
    }
    case "biorhythm-9": {
      const b = birth(input.birth);
      return buildBiorhythm({ birth: b, startYear: year(input.startYear), C: calcC(b.year, b.month, b.day) as NumerologyNumber });
    }
    case "monthly": {
      /* 「今日」は見ている人の端末の日付を使う（サーバーは日本時間とは限らないため） */
      const t = birth(input.today);
      const { teaser, sections } = buildMonthly({
        birth: birth(input.birth),
        today: { y: year(t.year), m: t.month, d: t.day },
        showTopics: siteConfig.showMonthlyTopics,
      });
      return { teaser, sections };
    }
  }
}
