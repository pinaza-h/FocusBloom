import type { ReactNode } from 'react';

interface BadgePillProps {
  children: ReactNode;
  tone?: 'neutral' | 'sage' | 'blush';
  className?: string;
}

/**
 * Soft rounded pill badge for gentle status captions and tags.
 */
export function BadgePill({ children, tone = 'neutral', className = '' }: BadgePillProps) {
  const toneStyle: React.CSSProperties =
    tone === 'sage'
      ? {
          backgroundColor: 'var(--accent-secondary-soft)',
          color: 'var(--accent-secondary)',
          border: '1px solid color-mix(in srgb, var(--accent-secondary) 24%, transparent)',
        }
      : tone === 'blush'
        ? {
            backgroundColor: 'color-mix(in srgb, var(--accent-primary) 15%, transparent)',
            color: 'var(--accent-primary)',
            border: '1px solid color-mix(in srgb, var(--accent-primary) 24%, transparent)',
          }
        : {
            backgroundColor: 'var(--surface-pill)',
            color: 'var(--ink-secondary)',
            border: '1px solid var(--border-soft)',
          };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-colors duration-300 ${className}`}
      style={toneStyle}
    >
      {children}
    </span>
  );
}
