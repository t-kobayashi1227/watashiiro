/**
 * ケーキのふち（ホイップクリームの飾り）。
 * 元データ：js/cake.js（drawRim）は画面幅に応じてSVGパスを動的生成していたが、
 * フェーズ1では簡略化し、ロゼット飾りを並べた静的な表現にする。
 */
export function CakeRim({ small = false }: { small?: boolean }) {
  const count = 9;
  return (
    <div
      className={`mx-auto flex justify-center ${small ? "h-[clamp(70px,14vw,110px)]" : "h-[clamp(120px,22vw,190px)]"}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 64 50"
          className="h-full w-auto"
          style={{ marginLeft: i === 0 ? 0 : "-18%", transform: i % 2 === 1 ? "scaleX(-1)" : undefined }}
        >
          <use href="#rosette" />
        </svg>
      ))}
    </div>
  );
}
