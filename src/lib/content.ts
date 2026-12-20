/**
 * わたしいろ ― 鑑定内容の出し分け（無料／将来の有料）
 * 画面はこのファイルを通してだけデータを受け取る。
 * こうしておくと、将来「無料の概要」と「有料の詳細」を分けるときに、
 * このファイルだけを直せば済む。
 * 元データ：js/content.js
 */
import { siteConfig } from "@/lib/config";
import { numerologyData } from "@/data/numerology-data";
import { numberDetails } from "@/data/number-details";
import { colorDetails, colorTips as colorTipsText } from "@/data/color-details";
import { biorhythmData, biorhythmIntro } from "@/data/biorhythm-data";
import type { BioResult, ColorGroup, ColorInfo, FreeResult, NumerologyNumber, PositionKey, PositionMeta } from "@/types/watashiiro";

/** A/B/C の意味（資料/numerology-rules.md より） */
export const POSITIONS: Record<PositionKey, PositionMeta> = {
  A: {
    key: "A",
    name: "姓名数",
    label: "周りから見たあなた",
    short: "周りから見たあなた",
    layer: "顕在意識",
    layerNote: "自分で気づいている意識",
    desc: "人に見せている自分や、社会の中でのあなた。「こう見られたい」という気持ちもここに表れます。",
    tier: "上段",
  },
  B: {
    key: "B",
    name: "イニシャル数",
    label: "無意識にあらわれる、あなたの考え方",
    short: "あなたの考え方",
    layer: "潜在意識",
    layerNote: "ふだんは意識していない心",
    desc: "知らず知らずのうちに身についた、ものごとの受けとめ方や考え方。",
    tier: "中段",
  },
  C: {
    key: "C",
    name: "バースデーカラーナンバー",
    label: "生まれ持った、あなたの本質",
    short: "あなたの本質",
    layer: "深層意識",
    layerNote: "心のいちばん奥",
    desc: "生年月日から導く、あなたの本心と本質。名前が変わっても、ずっと変わりません。",
    tier: "下段",
  },
};

function find(number: NumerologyNumber) {
  return numerologyData.find((d) => d.number === number) ?? null;
}

function isConfirmed(status: "draft" | "confirmed") {
  return status === "confirmed";
}

/**
 * 無料で表示してよい内容だけを返す。
 * 有料の詳細（paidDetail）はここでは絶対に返さない。
 */
export function getFree(number: NumerologyNumber): FreeResult | null {
  const d = find(number);
  if (!d) return null;
  const visible = isConfirmed(d.status) || siteConfig.showDraftContent;
  const x = numberDetails[number];
  const v = <T>(val: T | null | undefined): T | null => (visible && val ? val : null);
  const list = <T>(val: T[] | null | undefined): T[] | null => (visible && val && val.length ? val.slice() : null);
  return {
    number: d.number,
    color: d.color,
    hex: d.hex,
    status: d.status,
    isDraft: !isConfirmed(d.status),
    type: v(x?.type ?? d.type),
    strength: v(d.strength),
    caution: v(d.caution),
    summary: v(d.freeSummary),
    message: v(x?.message),
    plus: list(x?.plus),
    minus: list(x?.minus),
    good: list(x?.good),
    weak: list(x?.weak),
    meaning: v(x?.meaning),
    essence: v(x?.essence),
    work: v(x?.work),
    aroma: v(x?.aroma),
    stone: v(x?.stone),
    /** 適職：教材の職業一覧（data/number-details.ts）があれば表示。以前のデータは確認済みのときだけ表示 */
    careers: x?.careers && x.careers.length ? x.careers.slice() : isConfirmed(d.status) && d.careers && d.careers.length ? d.careers.slice() : null,
  };
}

/** 色ごとの説明（data/color-details.ts） */
export function getColor(name: string): ColorInfo | null {
  const c = colorDetails[name];
  if (!c) return null;
  return { name, tendencies: c.tendencies.slice(), feelUp: c.feelUp, feelDown: c.feelDown, actUp: c.actUp, actDown: c.actDown };
}

export function listAll(): FreeResult[] {
  return numerologyData.map((d) => getFree(d.number)).filter((x): x is FreeResult => x !== null);
}

/** 色ごとにまとめる（色図鑑用） */
export function listByColor(): ColorGroup[] {
  const groups: ColorGroup[] = [];
  const byName: Record<string, ColorGroup> = {};
  for (const d of numerologyData) {
    if (!byName[d.color]) {
      byName[d.color] = { color: d.color, hex: d.hex, numbers: [] };
      groups.push(byName[d.color]);
    }
    const free = getFree(d.number);
    if (free) byName[d.color].numbers.push(free);
  }
  return groups;
}

export const colorTips = colorTipsText;

/**
 * 将来の有料詳細。
 * ・有料の文章はこのサイトのファイルには入れず、サーバーに置く。
 * ・決済が確認できたときだけ、サーバーが詳細を返す仕組みにする。
 * ・今は準備していないので、常に「利用できない」を返す。
 */
export async function getPaid(): Promise<{ available: boolean; html?: string }> {
  return { available: false };
}

/** バイオリズム（年・月・日の運勢）の文章。元データ：js/content.js（getBio） */
export function getBio(number: NumerologyNumber): BioResult | null {
  const d = biorhythmData.find((b) => b.number === number);
  if (!d) return null;
  const visible = isConfirmed(d.status) || siteConfig.showDraftContent;
  /* バイオリズムの色は教材の色ではなく、流れを表すデザイン上の色（上昇＝いちごミルク／下降＝スポンジ／中庸＝クリーム） */
  const hex = d.flow.indexOf("上昇") === 0 ? "#F3CFC9" : d.flow.indexOf("中庸") === 0 ? "#F6EBD8" : "#E8D6BA";
  return {
    number: d.number,
    keyword: d.keyword,
    flow: d.flow,
    season: d.season,
    hex,
    rising: d.flow.indexOf("上昇") === 0,
    isDraft: !isConfirmed(d.status),
    catch: visible ? d.catch : null,
    summary: visible ? d.summary : null,
    love: visible ? d.love : null,
    loveShort: visible ? d.loveShort : null,
    moneyShort: visible ? d.moneyShort : null,
    work: visible ? d.work : null,
    health: visible ? d.health : null,
  };
}

export const bioIntro = biorhythmIntro;
