import { NumBadge } from "@/components/ui/NumBadge";
import type { FreeResult } from "@/types/watashiiro";

export function NumberJumpNav({ items }: { items: FreeResult[] }) {
  return (
    <nav aria-label="数字へ移動">
      <ul className="m-0 mb-7 flex flex-wrap justify-center gap-2 p-0 list-none">
        {items.map((f) => (
          <li key={f.number}>
            <a href={`#n${f.number}`} aria-label={`数字 ${f.number}（${f.color}）`} className="inline-grid min-h-11 min-w-11 place-items-center no-underline">
              <NumBadge number={f.number} hex={f.hex} size="sm" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
