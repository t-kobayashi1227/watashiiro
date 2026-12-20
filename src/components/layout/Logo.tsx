/**
 * 手書き風ロゴ：1文字ずつ少しだけ傾き・高さ・大きさを変える。
 * 元データ：js/layout.js（handLogo / LOGO_TILT）、トップの大きなロゴは index.html（h1.logo-hand）
 * 値は［傾き, 上下のずれ, 文字の大きさ］。大きさは font-size に使うので単位（em）が必須。
 */
const LOGO_TILT: [string, string, string][] = [
  ["-6deg", "1px", "1em"],
  ["3deg", "-2px", ".92em"],
  ["-2deg", "1px", ".97em"],
  ["5deg", "-1px", ".9em"],
  ["-4deg", "2px", "1.04em"],
];
const HERO_TILT: [string, string, string][] = [
  ["-6deg", "2px", "1em"],
  ["3deg", "-4px", ".92em"],
  ["-2deg", "1px", ".97em"],
  ["5deg", "-2px", ".9em"],
  ["-4deg", "3px", "1.04em"],
];

/** hero：トップページの大きなロゴ。指定しないとヘッダー・フッター用の小さなロゴになる */
export function Logo({ text, className, hero = false }: { text: string; className?: string; hero?: boolean }) {
  const tilt = hero ? HERO_TILT : LOGO_TILT;
  return (
    <span className={`logo-hand ${hero ? "logo-hand--hero" : ""} ${className ?? ""}`} aria-label={text}>
      {text.split("").map((ch, i) => {
        const [r, y, s] = tilt[i % tilt.length];
        return (
          <span key={i} aria-hidden="true" className="ch" style={{ ["--r" as string]: r, ["--y" as string]: y, ["--s" as string]: s }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
