import { TriangleSVG } from "@/components/diagnosis/TriangleSVG";
import { getFree } from "@/lib/content";
import type { FreeResult, NumerologyNumber, PositionKey } from "@/types/watashiiro";

/**
 * 「今の名字」「新しい名字」の三角形を並べて表示。
 * 元データ：js/page-kaisei.js（triangles）
 */
function TriFig({ label, name, A, B, C }: { label: string; name: string; A: NumerologyNumber; B: NumerologyNumber; C: NumerologyNumber }) {
  const items: Partial<Record<PositionKey, FreeResult>> = { A: getFree(A)!, B: getFree(B)!, C: getFree(C)! };
  return (
    <figure className="tri-fig">
      <figcaption>{label}</figcaption>
      <TriangleSVG items={items} />
      <p className="tri-name">{name}</p>
      <ul className="tri-legend">
        {(["A", "B", "C"] as PositionKey[]).map((k) => (
          <li key={k}>
            <b>{k}</b>
            {items[k]!.number} {items[k]!.color}
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function TriangleCompare({
  before,
  after,
  given,
  bA,
  bB,
  aA,
  aB,
  C,
}: {
  before: string;
  after: string;
  given: string;
  bA: NumerologyNumber;
  bB: NumerologyNumber;
  aA: NumerologyNumber;
  aB: NumerologyNumber;
  C: NumerologyNumber;
}) {
  return (
    <div className="tri-compare">
      <TriFig label="今の名字" name={`${before} ${given}`} A={bA} B={bB} C={C} />
      <div className="tri-arrow" aria-hidden="true">
        →
      </div>
      <TriFig label="新しい名字" name={`${after} ${given}`} A={aA} B={aB} C={C} />
    </div>
  );
}
