import type { ReactNode } from "react";

export function Fold({ title, children, open }: { title: string; children: ReactNode; open?: boolean }) {
  return (
    <details className="fold border-t border-dashed border-line last:border-b" open={open}>
      <summary className="flex min-h-12 items-center gap-2 font-head text-[15.5px] font-semibold text-text">{title}</summary>
      <div className="px-0.5 pb-3.5 text-[15px] leading-[1.9] [&_p]:mb-2.5 [&_p]:mt-0">{children}</div>
    </details>
  );
}
