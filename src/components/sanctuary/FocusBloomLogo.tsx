/**
 * Hand-crafted pastel blossom emblem paired with the FocusBloom wordmark.
 */
export function FocusBloomLogo() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="relative flex h-10 w-10 items-center justify-center rounded-2xl transition-colors duration-500"
        style={{
          backgroundColor: 'var(--surface-card-strong)',
          border: '1px solid var(--border-soft)',
          boxShadow: '0 6px 16px -6px rgba(130, 88, 60, 0.16)',
        }}
      >
        <svg viewBox="0 0 40 40" className="h-7 w-7" aria-hidden="true">
          <g transform="translate(20 20)">
            <circle cx="0" cy="-8.5" r="5.5" fill="var(--accent-primary)" opacity="0.92" />
            <circle cx="8" cy="-2.5" r="5.5" fill="var(--accent-primary)" opacity="0.82" />
            <circle cx="5" cy="7" r="5.5" fill="var(--accent-primary)" opacity="0.92" />
            <circle cx="-5" cy="7" r="5.5" fill="var(--accent-primary)" opacity="0.82" />
            <circle cx="-8" cy="-2.5" r="5.5" fill="var(--accent-primary)" opacity="0.9" />
            <circle cx="0" cy="0" r="5.2" fill="var(--accent-butter)" />
            <circle cx="-1.5" cy="-1.2" r="1.1" fill="#FFFDF8" opacity="0.8" />
          </g>
        </svg>
      </div>

      <div className="leading-tight">
        <span
          className="font-cozy-display block text-lg sm:text-xl font-bold tracking-tight"
          style={{ color: 'var(--ink-primary)' }}
        >
          FocusBloom
        </span>
        <span
          className="hidden sm:block text-[11px] font-medium tracking-wide"
          style={{ color: 'var(--ink-muted)' }}
        >
          cozy focus sanctuary
        </span>
      </div>
    </div>
  );
}
