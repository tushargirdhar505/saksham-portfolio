/** Logo: three linked neurons. */
export function Mark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <line x1="5" y1="17" x2="12" y2="6" />
        <line x1="12" y1="6" x2="19" y2="15" />
        <line x1="5" y1="17" x2="19" y2="15" opacity="0.35" />
      </g>
      <circle cx="5" cy="17" r="3" fill="currentColor" />
      <circle cx="12" cy="6" r="3" fill="currentColor" />
      <circle cx="19" cy="15" r="2.2" fill="currentColor" />
    </svg>
  );
}
