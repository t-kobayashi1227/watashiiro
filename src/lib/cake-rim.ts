/**
 * ケーキのふち（斜めのホイップ・ろうそく・刷毛目・動物の列）の配置計算。
 * 元データ：js/cake.js（drawRim）。画面幅と高さから、毎回同じ形を組み立てる。
 * ※ 診断の計算とは関係ありません。
 */
export type ParadeAnimal =
  | "kuma" | "usagi" | "neko" | "inu" | "panda" | "hamster"
  | "hiyoko" | "azarashi" | "tanuki" | "buta" | "penguin" | "hitsuji";

interface Box { x: number; y: number; w: number; h: number }
interface Stroke { d: string; light: boolean; width: number }

export interface RimGeometry {
  sky: string;
  strokes: Stroke[];
  shade: string;
  line: string;
  candles: Box[];
  rosettes: Box[];
}

export interface ParadeItem { id: ParadeAnimal; left: number; top: number; width: number }

export interface DripGeometry { d: string }

export interface SliceItem { x: number; y: number; w: number; h: number; rotCx: number; rotCy: number; rot: number }
export interface SliceGeometry { line: string; items: SliceItem[] }

/** 毎回同じ形になる「でたらめ」（手描きの不揃いさ用） */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const round = (n: number) => Math.round(n * 10) / 10;

/** ふちの高さ。左（手前）が低く、右（奥）へ向かって上がる */
export function rimY(x: number, W: number, H: number): number {
  return H * 0.84 - (x / W) * H * 0.26 + Math.sin((x / W) * 3.4 + 0.4) * 5;
}

export function buildRim(W: number, H: number): RimGeometry {
  const r = rng(11);
  const rim = (x: number) => rimY(x, W, H);

  const pts: string[] = [];
  for (let x = 0; x <= W + 8; x += 8) {
    const px = Math.min(x, W);
    pts.push(`${round(px)} ${round(rim(px))}`);
  }
  const line = `M${pts.join(" L")}`;
  const sky = `M0 0 H${W} L${[...pts].reverse().join(" L")} Z`;
  const shade = `${line} L${W} ${round(rim(W) + 14)} L0 ${round(rim(0) + 14)} Z`;

  // 乱数を引く順番は元のコードと同じにする（順番が変わると形も変わる）
  const strokes: Stroke[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 10 + r() * (H * 0.5);
    const x0 = -20 + r() * W * 0.3;
    const x1 = W * (0.6 + r() * 0.5);
    const y1 = y - 4 + r() * 8;
    const y2 = y - 4 + r() * 8;
    const y3 = y + r() * 6 - 3;
    const width = round(2 + r() * 7);
    const d = `M${round(x0)} ${round(y)} C${round(x0 + (x1 - x0) * 0.33)} ${round(y1)} ${round(x0 + (x1 - x0) * 0.66)} ${round(y2)} ${round(x1)} ${round(y3)}`;
    strokes.push({ d, light: i % 3 !== 0, width });
  }

  // ろうそく（奥ほど小さく）
  const candles = [[0.15, 0.62], [0.48, 0.52], [0.74, 0.46]].map(([px, ph]) => {
    const cx = W * px;
    const h = H * ph;
    const w = h * 0.25;
    return { x: round(cx - w / 2), y: round(rim(cx) - h + 6), w: round(w), h: round(h) };
  });

  // ホイップのしぼり（右＝奥から描いて、手前を重ねる）
  const base = Math.max(50, Math.min(78, W * 0.055));
  const rosettes: Box[] = [];
  for (let x = -24; x < W + 30; ) {
    const scale = 1.18 - 0.38 * Math.max(0, Math.min(1, x / W));
    const w = base * scale * (0.92 + r() * 0.16);
    const h = (w * 50) / 64;
    rosettes.push({ x: round(x), y: round(rim(x + w / 2) - h * 0.78), w: round(w), h: round(h) });
    x += w * (0.74 + r() * 0.1);
  }
  rosettes.reverse();

  return { sky, strokes, shade, line, candles, rosettes };
}

/** クリームのたれ（スポンジとの境目）。seedを変えると、ページごとに違う形になる */
export function buildDrip(W: number, H: number, seed: number): DripGeometry {
  const r = rng(seed * 97 + 5);
  let d = `M-4 -4 H${round(W + 4)} V${round(10 + r() * 4)}`;
  let x = W + 4;
  while (x > -4) {
    const seg = 26 + r() * 46;
    const nx = Math.max(-4, x - seg);
    if (r() < 0.42 && seg > 34) {
      const cx = (x + nx) / 2;
      const L = 20 + r() * (H - 26);
      const hw = 5 + r() * 4;
      d += ` Q${round(x - 5)} ${round(13 + r() * 3)} ${round(cx + hw)} 17`;
      d += ` C${round(cx + hw)} ${round(L * 0.7)} ${round(cx + hw * 1.1)} ${round(L)} ${round(cx)} ${round(L)}`;
      d += ` C${round(cx - hw * 1.1)} ${round(L)} ${round(cx - hw)} ${round(L * 0.7)} ${round(cx - hw)} 17`;
      d += ` Q${round(nx + 5)} ${round(13 + r() * 3)} ${round(nx)} ${round(11 + r() * 3)}`;
    } else {
      d += ` Q${round((x + nx) / 2)} ${round(9 + r() * 10)} ${round(nx)} ${round(10 + r() * 4)}`;
    }
    x = nx;
  }
  d += " L-4 -4 Z";
  return { d };
}

/** スポンジからクリームへ戻る境目の、いちごの断面の列 */
export function buildSlices(W: number, H: number, seed = 23): SliceGeometry {
  const r = rng(seed);
  const y0 = H * 0.26;
  const line = `M-4 ${round(y0)} C${round(W * 0.3)} ${round(y0 - 3)} ${round(W * 0.7)} ${round(y0 + 3)} ${round(W + 4)} ${round(y0)}`;

  const items: SliceItem[] = [];
  for (let x = 8 + r() * 10; x < W - 10; x += 58 + r() * 26) {
    const w = 34 + r() * 10;
    const rot = -12 + r() * 24;
    const y = y0 + 6 + r() * 6;
    items.push({ x: round(x), y: round(y), w: round(w), h: round(w * 1.04), rotCx: round(x + w / 2), rotCy: round(y0 + 6 + w / 2), rot: round(rot) });
  }

  return { line, items };
}

const PARADE_WIDE: [number, ParadeAnimal][] = [
  [0.04, "hitsuji"], [0.095, "kuma"], [0.245, "usagi"], [0.3, "hamster"],
  [0.36, "neko"], [0.42, "inu"], [0.555, "panda"], [0.615, "hiyoko"],
  [0.675, "buta"], [0.81, "azarashi"], [0.87, "penguin"], [0.93, "tanuki"],
];
const PARADE_MIDDLE: [number, ParadeAnimal][] = [
  [0.06, "kuma"], [0.27, "usagi"], [0.37, "neko"], [0.59, "hiyoko"], [0.66, "panda"], [0.88, "buta"],
];
const PARADE_NARROW: [number, ParadeAnimal][] = [
  [0.11, "kuma"], [0.34, "usagi"], [0.615, "hiyoko"], [0.885, "neko"],
];

/** クリームの上にならぶ動物たち（ろうそくの位置はよける。狭い画面では数を減らす） */
export function buildParade(W: number, H: number): ParadeItem[] {
  const row = W >= 760 ? PARADE_WIDE : W >= 560 ? PARADE_MIDDLE : PARADE_NARROW;
  const unit = W >= 760 ? Math.min(86, W * 0.058) : W >= 560 ? W * 0.1 : W * 0.15;
  return row.map(([p, id]) => {
    const cx = W * p;
    const width = unit * (1.12 - 0.3 * p);
    return { id, left: round(cx - width / 2), top: round(rimY(cx, W, H) + 6 - width * 0.78), width: round(width) };
  });
}
