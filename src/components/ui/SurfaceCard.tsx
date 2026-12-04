import type { HTMLAttributes, ReactNode } from 'react';

export type SurfaceVariant = 'elevated' | 'subtle' | 'strong';

interface SurfaceCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: SurfaceVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP: Record<NonNullable<SurfaceCardProps['padding']>, string> = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

/**
 * Frosted warm sanctuary surface with subtle top rim highlight and diffused shadow.
 */
export function SurfaceCard({
  children,
  variant = 'elevated',
  padding = 'md',
  className = '',
  style,
  ...rest
}: SurfaceCardProps) {
  const background =
    variant === 'strong'
      ? 'var(--surface-card-strong)'
      : variant === 'subtle'
        ? 'var(--surface-pill)'
        : 'var(--surface-card)';

  return (
    <div
      className={`relative rounded-[2rem] backdrop-blur-xl transition-colors duration-500 ${PADDING_MAP[padding]} ${className}`}
      style={{
        backgroundColor: background,
        border: '1px solid var(--border-soft)',
        boxShadow:
          variant === 'subtle'
            ? 'inset 0 1px 0 var(--border-highlight)'
            : 'var(--shadow-card), inset 0 1px 0 var(--border-highlight)',
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}
