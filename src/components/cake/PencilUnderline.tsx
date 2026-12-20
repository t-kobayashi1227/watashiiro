export function PencilUnderline({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 10" aria-hidden="true">
      <path
        d="M4 6 C26 2 46 8 66 5 C84 2 100 7 116 4"
        stroke="currentColor"
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
        filter="url(#pencil)"
        opacity={0.8}
      />
    </svg>
  );
}
