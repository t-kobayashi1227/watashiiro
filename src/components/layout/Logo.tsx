/**
 * 手書き風ロゴ：1文字ずつ少しだけ傾き・高さ・大きさを変える。
 * 元データ：js/layout.js（handLogo / LOGO_TILT）
 */
const LOGO_TILT: [string, string, string][] = [
  ["-6deg", "1px", "1"],
  ["3deg", "-2px", ".92"],
  ["-2deg", "1px", ".97"],
  ["5deg", "-1px", ".9"],
  ["-4deg", "2px", "1.04"],
];

export function Logo({ text, className }: { text: string; className?: string }) {
  return (
    <span className={`logo-hand ${className ?? ""}`} aria-label={text}>
      {text.split("").map((ch, i) => {
        const [r, y, s] = LOGO_TILT[i % LOGO_TILT.length];
        return (
          <span key={i} aria-hidden="true" className="ch" style={{ ["--r" as string]: r, ["--y" as string]: y, ["--s" as string]: s }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
