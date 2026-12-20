import type { ReactNode } from "react";
import { CakeRim } from "@/components/cake/CakeRim";
import { PencilUnderline } from "@/components/cake/PencilUnderline";

export function PageHero({ kicker, title, lead }: { kicker: string; title: ReactNode; lead?: ReactNode }) {
  return (
    <section className="relative pb-5 text-center">
      <CakeRim small />
      <div className="mx-auto max-w-[760px] px-5">
        <p className="m-0 text-xs tracking-[0.3em] text-text-soft">{kicker}</p>
        <h1 className="mt-1.5 font-head text-[clamp(28px,7.5vw,36px)]">{title}</h1>
        <PencilUnderline className="mx-auto my-0.5 h-[10px] w-24 text-accent" />
        {lead && <p className="text-text-soft">{lead}</p>}
      </div>
    </section>
  );
}
