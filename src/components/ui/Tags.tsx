export function Tags({ items, variant }: { items: string[]; variant: "plus" | "minus" | "job" | "plain" }) {
  const styles: Record<string, string> = {
    plus: "bg-[#FBE6E4]",
    minus: "bg-[#F3EDE7] text-text-soft",
    job: "border border-line bg-white",
    plain: "border border-line bg-white",
  };
  return (
    <ul className="m-0 flex flex-wrap gap-1.5 p-0 list-none">
      {items.map((t, i) => (
        <li key={i} className={`rounded-full border border-transparent px-3 py-[3px] text-sm leading-[1.5] ${styles[variant]}`}>
          {t}
        </li>
      ))}
    </ul>
  );
}
