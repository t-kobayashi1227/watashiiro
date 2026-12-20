/**
 * オリジナルの小さな装飾（いちご・星・花）。
 * 元データ：js/layout.js（WATASHIIRO_ORNAMENTS）
 */
const PATHS = {
  berry: (
    <>
      <path
        d="M30 62 C17 56 6 44 7 30 C8 19 18 15 30 18 C42 15 52 19 53 30 C54 44 43 56 30 62 Z"
        fill="#E9908D"
        stroke="#8C7A72"
        strokeWidth={2}
      />
      <path
        d="M30 21 C26 15 19 13 14 16 C19 17 22 19 24 21 C20 22 17 26 17 29 C22 26 26 24 30 23 C34 24 38 26 43 29 C43 26 40 22 36 21 C38 19 41 17 46 16 C41 13 34 15 30 21 Z"
        fill="#B9CBA3"
        stroke="#8C7A72"
        strokeWidth={1.6}
      />
    </>
  ),
  star: <path d="M12 1.5c.6 4.9 2.6 8.3 10.5 10.5-7.9 2.2-9.9 5.6-10.5 10.5-.6-4.9-2.6-8.3-10.5-10.5C9.4 9.8 11.4 6.4 12 1.5z" fill="currentColor" />,
  flower: (
    <g fill="currentColor" opacity={0.9}>
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" />
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(72 20 20)" />
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(144 20 20)" />
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(216 20 20)" />
      <ellipse cx="20" cy="10" rx="5.5" ry="8.5" transform="rotate(288 20 20)" />
      <circle cx="20" cy="20" r="4" fill="var(--color-bg)" />
    </g>
  ),
} as const;

const VIEWBOX = { berry: "0 0 60 66", star: "0 0 24 24", flower: "0 0 40 40" };

export function Ornament({ type, className }: { type: keyof typeof PATHS; className?: string }) {
  return (
    <svg className={className} viewBox={VIEWBOX[type]} aria-hidden="true" focusable="false">
      {PATHS[type]}
    </svg>
  );
}
