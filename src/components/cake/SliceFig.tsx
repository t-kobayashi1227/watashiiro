/**
 * トップページの「3段ケーキ」図。元データ：index.html（.slice-fig）
 */
export function SliceFig() {
  return (
    <svg
      className="mx-auto mb-7 block w-[210px]"
      viewBox="0 0 240 236"
      role="img"
      aria-label="三角形のケーキ。上段がA、中段がB、下段がC"
    >
      <polygon points="120,44 83.8,103 156.2,103" fill="#FFFEFB" />
      <polygon points="83.8,103 156.2,103 192.4,163 47.6,163" fill="#F8DCD7" />
      <polygon points="47.6,163 192.4,163 228,222 12,222" fill="#F3E3C9" />
      <g fill="#E4CDA8">
        <ellipse cx="60" cy="200" rx="2.4" ry="1.6" />
        <ellipse cx="95" cy="186" rx="2" ry="1.5" />
        <ellipse cx="150" cy="205" rx="2.6" ry="1.5" />
        <ellipse cx="182" cy="190" rx="1.8" ry="1.4" />
        <ellipse cx="128" cy="180" rx="1.6" ry="1.2" />
        <ellipse cx="40" cy="214" rx="1.8" ry="1.2" />
        <ellipse cx="205" cy="212" rx="2" ry="1.3" />
      </g>
      <use href="#slice" x="62" y="140" width="20" height="21" />
      <use href="#slice" x="158" y="140" width="20" height="21" />
      <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M120 44 L12 222 L228 222 Z" />
        <path d="M83.8 103 C100 101 140 105 156.2 103 M47.6 163 C90 160 150 166 192.4 163" />
        <path d="M6 228 C80 234 160 234 234 228" opacity={0.7} />
      </g>
      <use href="#berry" x="99" y="2" width="42" height="46" />
      <g fontFamily="var(--font-head), serif" fontSize={20} fill="#6B5A53" textAnchor="middle">
        <text x="120" y="92">
          A
        </text>
        <text x="120" y="142">
          B
        </text>
        <text x="120" y="203">
          C
        </text>
      </g>
    </svg>
  );
}
