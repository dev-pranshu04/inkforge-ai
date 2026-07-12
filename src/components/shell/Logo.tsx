export function Logo({ size = 22, showWord = true }: { size?: number; showWord?: boolean }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect x="2" y="2" width="28" height="28" rx="6" fill="var(--color-foreground)" />
        <path
          d="M9 22 L9 10 L15 18 L15 10 M19 10 L23 22 M17 17 L25 17"
          stroke="var(--color-background)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="26" cy="7" r="3" fill="var(--color-vermilion)" />
      </svg>
      {showWord && (
        <span className="font-serif text-[18px] leading-none tracking-tight">
          InkForge<span className="text-vermilion"> AI</span>
        </span>
      )}
    </div>
  );
}
