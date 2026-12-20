/**
 * 手描き素材（ホイップ・いちご・断面・ろうそく・スポンジ）のSVG定義。
 * 元データ：js/cake-assets.js
 * <body>の直後で一度だけレンダリングし、他の場所から <use href="#berry"/> のように呼び出す。
 */
export function CakeDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={1.1} numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={1.5} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="wc" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency={0.035} numOctaves={3} seed={8} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={5} result="d" />
          <feGaussianBlur in="d" stdDeviation={0.5} />
        </filter>
        <radialGradient id="glow">
          <stop offset={0} stopColor="#FBE6B5" stopOpacity={0.95} />
          <stop offset={1} stopColor="#FBE6B5" stopOpacity={0} />
        </radialGradient>

        {/* ホイップクリーム（しぼり） */}
        <symbol id="rosette" viewBox="0 0 64 50">
          <ellipse cx="33" cy="45" rx="29" ry="4" fill="#EFE6DD" opacity={0.75} />
          <path
            d="M5 42 C3 33 9 27 16 27 C14 19 21 13 28 15 C29 7 37 4 41 10 C47 9 52 15 50 21 C58 22 62 31 57 37 C60 41 56 45 50 44 C38 47 18 47 5 42 Z"
            fill="#FFFFFF"
          />
          <path d="M8 41 C20 44 40 44 55 41 C52 43 40 45 28 45 C18 45 11 43 8 41Z" fill="#F4EEE8" />
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 42 C3 33 9 27 16 27 C14 19 21 13 28 15 C29 7 37 4 41 10 C47 9 52 15 50 21 C58 22 62 31 57 37 C60 41 56 45 50 44 C38 47 18 47 5 42 Z" />
            <path
              d="M10 40 C12 33 19 30 25 33 M22 26 C26 20 33 19 37 23 M31 16 C33 12 38 11 40 14 M36 38 C40 32 47 31 52 35 M24 43 C28 38 34 37 38 40 M44 25 C46 21 50 21 51 24"
              strokeWidth={0.9}
            />
            <path
              d="M6 41.5 C4 33.5 10 27.5 16.5 27.8 C15 20 21.5 13.8 28.4 15.6 C30 8 37 5 40.6 10.6"
              opacity={0.35}
              transform="translate(.8 .6)"
            />
          </g>
        </symbol>

        {/* いちご */}
        <symbol id="berry" viewBox="0 0 60 66">
          <ellipse cx="31" cy="63" rx="14" ry="2.2" fill="#EFE6DD" opacity={0.8} />
          <path
            d="M30 62 C17 56 6 44 7 30 C8 19 18 15 30 18 C42 15 52 19 53 30 C54 44 43 56 30 62 Z"
            fill="#E9908D"
            filter="url(#wc)"
            opacity={0.92}
          />
          <path d="M33 58 C44 50 51 40 50 30 C49 40 43 50 33 58Z" fill="#D9777A" opacity={0.35} />
          <ellipse cx="21" cy="31" rx="6" ry="10" fill="#FFF" opacity={0.3} transform="rotate(-22 21 31)" />
          <g stroke="#FAEBC6" strokeWidth={1.4} strokeLinecap="round" opacity={0.95}>
            <path d="M19 31 l1 2.2 M29 29 l.6 2.3 M39 31 l-.8 2.2 M15 40 l1.2 2 M24 39 l.8 2.2 M34 39 l-.4 2.3 M44 40 l-1 2 M21 48 l1 2 M30 48 l.2 2.3 M38 48 l-.9 2 M29 55 l.3 1.8" />
          </g>
          <path
            d="M30 21 C26 15 19 13 14 16 C19 17 22 19 24 21 C20 22 17 26 17 29 C22 26 26 24 30 23 C34 24 38 26 43 29 C43 26 40 22 36 21 C38 19 41 17 46 16 C41 13 34 15 30 21 Z"
            fill="#B9CBA3"
          />
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M30 62 C17 56 6 44 7 30 C8 19 18 15 30 18 C42 15 52 19 53 30 C54 44 43 56 30 62 Z" />
            <path
              d="M30 21 C26 15 19 13 14 16 C19 17 22 19 24 21 C20 22 17 26 17 29 C22 26 26 24 30 23 C34 24 38 26 43 29 C43 26 40 22 36 21 C38 19 41 17 46 16 C41 13 34 15 30 21 Z"
              strokeWidth={0.9}
            />
            <path d="M30 20 C30 15 31 11 34 7" stroke="#8FA67C" strokeWidth={1.5} />
          </g>
        </symbol>

        {/* いちごの断面 */}
        <symbol id="slice" viewBox="0 0 50 52">
          <path
            d="M25 50 C13 45 4 34 5 22 C6 12 14 8 25 11 C36 8 44 12 45 22 C46 34 37 45 25 50Z"
            fill="#EE9C98"
            filter="url(#wc)"
            opacity={0.9}
          />
          <path d="M25 44 C17 40 11 32 12 23 C13 16 19 14 25 16 C31 14 37 16 38 23 C39 32 33 40 25 44Z" fill="#FBDAD6" />
          <path d="M25 38 C22 33 21 26 25 20 C29 26 28 33 25 38Z" fill="#FFF3F1" />
          <g stroke="#F0AFAA" strokeWidth={0.8} strokeLinecap="round" opacity={0.8}>
            <path d="M25 20 L18 24 M25 25 L15 31 M25 30 L19 37 M25 20 L32 24 M25 25 L35 31 M25 30 L31 37" />
          </g>
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M25 50 C13 45 4 34 5 22 C6 12 14 8 25 11 C36 8 44 12 45 22 C46 34 37 45 25 50Z" />
          </g>
        </symbol>

        {/* ろうそく */}
        <symbol id="candle" viewBox="0 0 24 96" overflow="visible">
          <circle className="flame-glow" cx="12" cy="13" r="13" fill="url(#glow)" />
          <g className="flame">
            <path d="M12 3 C16 9 17 15 12 21 C7 15 8 9 12 3 Z" fill="#F5D58F" opacity={0.95} />
            <path d="M12 10 C14 13 14 16 12 19 C10 16 10 13 12 10Z" fill="#FDF2D3" />
          </g>
          <rect x="7" y="26" width="10" height="68" rx="1.5" fill="#EEF3F6" />
          <path d="M7 37 L17 32 M7 51 L17 46 M7 65 L17 60 M7 79 L17 74" stroke="#F2C9C7" strokeWidth={2.4} opacity={0.85} />
          <rect x="14" y="27" width="3" height="66" fill="#DDE6EC" opacity={0.6} />
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect x="7" y="26" width="10" height="68" rx="1.5" />
            <path d="M12 21 L12 26" stroke="#6E5F58" />
            <path d="M12 3 C16 9 17 15 12 21 C7 15 8 9 12 3 Z" stroke="#C9A56A" strokeWidth={0.7} />
          </g>
        </symbol>

        {/* 雲 */}
        <symbol id="cloud" viewBox="0 0 120 68">
          <path
            d="M20 55 C10 55 3 48 5 40 C7 32 16 28 23 30 C22 19 33 11 43 15 C47 6 60 4 67 12 C75 5 87 8 90 18 C100 16 109 24 105 33 C113 35 115 45 107 49 C110 56 100 58 92 55 C85 60 30 60 20 55 Z"
            fill="#FFFFFF"
          />
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 55 C10 55 3 48 5 40 C7 32 16 28 23 30 C22 19 33 11 43 15 C47 6 60 4 67 12 C75 5 87 8 90 18 C100 16 109 24 105 33 C113 35 115 45 107 49 C110 56 100 58 92 55 C85 60 30 60 20 55 Z" />
            <path
              d="M21 54 C11 54 4 47 6 39.5 C8 31.5 17 27.5 24 29.5 C23 18.5 34 10.5 44 14.5 C48 5.5 61 3.5 68 11.5"
              opacity={0.35}
              transform="translate(.8 .6)"
            />
          </g>
        </symbol>

        {/* スポンジ */}
        <symbol id="sponge" viewBox="0 0 48 48">
          <path d="M5 16 L43 16 L43 42 L5 42 Z" fill="#F3E3C9" />
          <g fill="#E4CDA8">
            <ellipse cx="13" cy="25" rx="2" ry="1.4" />
            <ellipse cx="25" cy="31" rx="1.6" ry="2" />
            <ellipse cx="35" cy="24" rx="2.2" ry="1.3" />
            <ellipse cx="17" cy="36" rx="1.4" ry="1.1" />
            <ellipse cx="33" cy="37" rx="1.8" ry="1.2" />
          </g>
          <path d="M4 17 C8 10 12 14 16 10 C20 14 24 8 28 12 C32 8 36 13 40 10 C42 12 44 14 44 17 Z" fill="#FFFFFF" />
          <g filter="url(#pencil)" stroke="#8C7A72" strokeWidth={1.1} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 16 L5 42 L43 42 L43 16 M4 17 C8 10 12 14 16 10 C20 14 24 8 28 12 C32 8 36 13 40 10 C42 12 44 14 44 17 Z" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}
