export function CrownIcon({ className }: { className?: string }) {
  return (
    <svg className={className ?? "mx-auto mb-1.5 block h-7 w-10"} viewBox="0 0 40 28" aria-hidden="true">
      <path d="M5 23 L3 8 L13 15 L20 3 L27 15 L37 8 L35 23 Z" fill="#F6E7C8" stroke="#8C7A72" strokeWidth={1.6} strokeLinejoin="round" />
      <circle cx="20" cy="3" r="2.4" fill="#E9908D" stroke="#8C7A72" strokeWidth={1.2} />
      <path d="M7 23 H33" stroke="#8C7A72" strokeWidth={1.6} />
    </svg>
  );
}
