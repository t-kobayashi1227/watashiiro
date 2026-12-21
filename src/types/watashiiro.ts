/** 数秘術で使う数字（1〜9、マスターナンバー11・22） */
export type NumerologyNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22;

export type PositionKey = "A" | "B" | "C";

export const NUMEROLOGY_NUMBERS: NumerologyNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22];

export interface NumerologyDataEntry {
  number: NumerologyNumber;
  color: string;
  hex: string;
  strength: string;
  caution: string;
  status: "draft" | "confirmed";
  source: string;
  freeSummary: string | null;
  paidDetail: null;
  careers: string[] | null;
  type?: string;
}

export interface NumberDetail {
  type: string;
  message: string;
  plus: string[];
  minus: string[];
  good: string[];
  weak: string[];
  meaning: string;
  essence: string;
  work: string;
  careers: string[];
  aroma: string;
  stone: string;
  source: string;
}

export interface ColorDetail {
  numbers: NumerologyNumber[];
  source: string;
  tendencies: string[];
  feelUp: string[];
  feelDown: string[];
  actUp: string[];
  actDown: string[];
}

export interface CharacterData {
  animals: Record<string, string>;
  guide: string;
  byNumber: Partial<Record<NumerologyNumber, string>>;
}

/** 画面に表示してよい内容だけを抜き出した、数字1件分の情報 */
export interface FreeResult {
  number: NumerologyNumber;
  color: string;
  hex: string;
  status: "draft" | "confirmed";
  isDraft: boolean;
  type: string | null;
  strength: string | null;
  caution: string | null;
  summary: string | null;
  message: string | null;
  plus: string[] | null;
  minus: string[] | null;
  good: string[] | null;
  weak: string[] | null;
  meaning: string | null;
  essence: string | null;
  work: string | null;
  aroma: string | null;
  stone: string | null;
  careers: string[] | null;
}

export interface ColorGroup {
  color: string;
  hex: string;
  numbers: FreeResult[];
}

export interface ColorInfo {
  name: string;
  tendencies: string[];
  feelUp: string[];
  feelDown: string[];
  actUp: string[];
  actDown: string[];
}

/** バイオリズム（年・月・日の運勢）の画面表示用データ */
export interface BioResult {
  number: NumerologyNumber;
  keyword: string;
  flow: string;
  season: string;
  hex: string;
  rising: boolean;
  isDraft: boolean;
  catch: string | null;
  summary: string | null;
}

/** プレミアム鑑定用の項目を足したもの（サーバー側だけで使う） */
export interface PaidBioResult extends BioResult {
  love: string | null;
  loveShort: string | null;
  moneyShort: string | null;
  work: string | null;
  health: string | null;
}

export interface PositionMeta {
  key: PositionKey;
  name: string;
  label: string;
  short: string;
  layer: string;
  layerNote: string;
  desc: string;
  tier: string;
}
