/**
 * わたしいろ ― 数秘の計算ルール
 * 出典：資料/numerology-rules.md（教材 p7–9, 11）、追加資料/追加ルール_バイオリズム.md（教材 p17–18）
 * 元データ：js/numerology.js
 *
 * このファイルは「計算」だけを担当する（DOM非依存の純粋関数）。
 * ルールを変更すると診断結果が変わるため、変更後は必ずテストを実行して確認すること。
 */

/** 入力ミスなど、利用者の入力に起因するエラー */
export class NumerologyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NumerologyError";
  }
}

/** カリオストロ換算法：1=AIQJY, 2=BKR, 3=CGLS, 4=DMT, 5=EHN, 6=UVWX, 7=OZ, 8=FP */
const CAGLIOSTRO_GROUPS: Record<number, string> = {
  1: "AIQJY",
  2: "BKR",
  3: "CGLS",
  4: "DMT",
  5: "EHN",
  6: "UVWX",
  7: "OZ",
  8: "FP",
};

export const LETTER_VALUES: Record<string, number> = {};
for (const value of Object.keys(CAGLIOSTRO_GROUPS)) {
  for (const letter of CAGLIOSTRO_GROUPS[Number(value)]) {
    LETTER_VALUES[letter] = Number(value);
  }
}

/** 縮約：1〜9、11、22なら終了。それ以外は各桁を加算して繰り返す。33は特別扱いしない（33 → 6）。 */
function isFinal(n: number): boolean {
  return (n >= 1 && n <= 9) || n === 11 || n === 22;
}

export function reduce(n: number): number {
  if (typeof n !== "number" || !isFinite(n) || n < 1 || Math.floor(n) !== n) {
    throw new NumerologyError("縮約できない数値です：" + n);
  }
  while (!isFinal(n)) {
    n = String(n)
      .split("")
      .reduce((sum, d) => sum + Number(d), 0);
  }
  return n;
}

/**
 * 名前の整形と確認
 * - 前後の空白は取り除く
 * - 全角英字は半角に直す（例：ＭＩＨＯ → MIHO）
 * - 大文字小文字は同一扱い（すべて大文字にそろえる）
 * - 英字以外（空白・記号・数字・かななど）が含まれていればエラー
 */
export function normalizeName(raw: unknown, label = "名前"): string {
  let s = raw === null || raw === undefined ? "" : String(raw);
  if (s.normalize) s = s.normalize("NFKC");
  s = s.trim().toUpperCase();
  if (s === "") {
    throw new NumerologyError(label + "を入力してください。");
  }
  if (!/^[A-Z]+$/.test(s)) {
    throw new NumerologyError(label + "はローマ字（英字）のみで入力してください。空白・記号・数字・かなは使えません。");
  }
  return s;
}

function letterSum(name: string): number {
  return name.split("").reduce((sum, ch) => sum + LETTER_VALUES[ch], 0);
}

/** A 姓名数：姓と名をそれぞれ換算・合計・縮約してから、両者を加算・縮約する */
export function calcA(surname: unknown, given: unknown): number {
  const s = normalizeName(surname, "姓");
  const g = normalizeName(given, "名");
  return reduce(reduce(letterSum(s)) + reduce(letterSum(g)));
}

/** B イニシャル数：姓と名の先頭文字の換算値を加算・縮約する */
export function calcB(surname: unknown, given: unknown): number {
  const s = normalizeName(surname, "姓");
  const g = normalizeName(given, "名");
  return reduce(LETTER_VALUES[s[0]] + LETTER_VALUES[g[0]]);
}

function isInt(n: unknown): n is number {
  return typeof n === "number" && isFinite(n) && Math.floor(n) === n;
}

export interface ParsedBirth {
  year: number;
  month: number;
  day: number;
}

/** 生年月日の確認：存在しない日付・空欄はエラー。"YYYY-MM-DD" の1文字列でも受け付ける */
export function parseBirth(year: unknown, month?: unknown, day?: unknown): ParsedBirth {
  let y: unknown = year;
  let mo: unknown = month;
  let d: unknown = day;
  if (typeof year === "string" && month === undefined && day === undefined) {
    const m = /^\s*(\d{1,4})-(\d{1,2})-(\d{1,2})\s*$/.exec(year);
    if (!m) throw new NumerologyError("生年月日を正しく入力してください。");
    y = m[1];
    mo = m[2];
    d = m[3];
  }
  if (y === "" || mo === "" || d === "" || y == null || mo == null || d == null) {
    throw new NumerologyError("生年月日（年・月・日）をすべて選んでください。");
  }
  const yn = Number(y);
  const mn = Number(mo);
  const dn = Number(d);
  if (!isInt(yn) || !isInt(mn) || !isInt(dn) || yn < 1) {
    throw new NumerologyError("生年月日を正しく入力してください。");
  }
  const date = new Date(Date.UTC(2000, 0, 1));
  date.setUTCFullYear(yn, mn - 1, dn);
  if (date.getUTCFullYear() !== yn || date.getUTCMonth() !== mn - 1 || date.getUTCDate() !== dn) {
    throw new NumerologyError(`${yn}年${mn}月${dn}日は存在しない日付です。`);
  }
  return { year: yn, month: mn, day: dn };
}

/** C バースデーカラーナンバー：西暦年、月、日をそれぞれ縮約し、その3値を加算・縮約する */
export function calcC(year: unknown, month?: unknown, day?: unknown): number {
  const b = parseBirth(year, month, day);
  return reduce(reduce(b.year) + reduce(b.month) + reduce(b.day));
}

export interface DiagnosisInput {
  surname: string;
  given: string;
  year: unknown;
  month: unknown;
  day: unknown;
}

/** まとめて計算（総合診断用） */
export function calcAll(input: DiagnosisInput): { A: number; B: number; C: number } {
  return {
    A: calcA(input.surname, input.given),
    B: calcB(input.surname, input.given),
    C: calcC(input.year, input.month, input.day),
  };
}

/* ============================================================
   バイオリズム（追加資料 p17–18。資料/追加ルール_バイオリズム.md 参照）
   ・入力の数字（西暦・月・日）は各桁に分けて足す（手書きメモ「11.22くずす」）
   ・自分の数字 C は分けずにそのまま足す（手書きメモ「自分自身はくずさない」）
   ・結果は通常の縮約（11・22で止まる）
   ============================================================ */
function digitSum(n: number): number {
  return String(n)
    .split("")
    .reduce((s, d) => s + Number(d), 0);
}
function checkYear(y: unknown): number {
  const yn = Number(y);
  if (!isInt(yn) || yn < 1 || yn > 9999) throw new NumerologyError("調べたい年を正しく入力してください。");
  return yn;
}
function checkMonth(m: unknown): number {
  const mn = Number(m);
  if (!isInt(mn) || mn < 1 || mn > 12) throw new NumerologyError("調べたい月を正しく入力してください。");
  return mn;
}
function checkBcn(c: unknown): number {
  if (typeof c !== "number" || !isFinal(c)) throw new NumerologyError("バースデーカラーナンバーが正しくありません。");
  return c;
}

/** 年のバイオリズム数：知りたい西暦＋誕生月＋誕生日（各桁） */
export function calcYearBio(targetYear: unknown, birthMonth: unknown, birthDay: unknown): number {
  const y = checkYear(targetYear);
  const b = parseBirth(2000, birthMonth, birthDay); // 月日の存在チェック（2/29も可）
  return reduce(digitSum(y) + digitSum(b.month) + digitSum(b.day));
}

/** 月のバイオリズム数：知りたい西暦＋調べたい月＋C */
export function calcMonthBio(targetYear: unknown, targetMonth: unknown, bcn: unknown): number {
  return reduce(digitSum(checkYear(targetYear)) + digitSum(checkMonth(targetMonth)) + checkBcn(bcn));
}

/** 日のバイオリズム数：知りたい西暦＋調べたい月＋調べたい日＋C */
export function calcDayBio(targetYear: unknown, targetMonth: unknown, targetDay: unknown, bcn: unknown): number {
  const t = parseBirth(targetYear, targetMonth, targetDay);
  return reduce(digitSum(t.year) + digitSum(t.month) + digitSum(t.day) + checkBcn(bcn));
}

/** 社会バイオリズム数（世の中の流れ）：知りたい西暦 */
export function calcSocialBio(targetYear: unknown): number {
  return reduce(digitSum(checkYear(targetYear)));
}

/** 9年周期の中での位置（11は2、22は4の年として数える） */
export function cyclePosition(bioNumber: number): number {
  return bioNumber === 11 ? 2 : bioNumber === 22 ? 4 : bioNumber;
}
