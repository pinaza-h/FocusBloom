import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedTabsProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutGroupId: string;
  ariaLabel: string;
  compact?: boolean;
  className?: string;
}

/**
 * Smooth sliding-pill segmented control for timer modes and lighting themes.
 */
export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutGroupId,
  ariaLabel,
  compact = false,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-full p-1 transition-colors duration-400 ${className}`}
      style={{
        backgroundColor: 'var(--surface-pill)',
        border: '1px solid var(--border-soft)',
      }}
    >
      {options.map((option) => {
        const isActive = option.id === value;
        return (
          <button
            key={option.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(option.id)}
            className={`cozy-focus-ring relative inline-flex items-center justify-center gap-1.5 rounded-full font-semibold cursor-pointer select-none transition-colors duration-200 ${
              compact ? 'px-3 py-1.5 text-xs' : 'px-3.5 sm:px-4.5 py-2 text-xs sm:text-sm'
            }`}
            style={{
              color: isActive ? 'var(--ink-primary)' : 'var(--ink-secondary)',
            }}
          >
            {isActive && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="absolute inset-0 rounded-full"
                style={{
                  backgroundColor: 'var(--surface-card-strong)',
                  boxShadow: '0 4px 12px -2px rgba(90, 60, 40, 0.1)',
                  border: '1px solid var(--border-soft)',
                }}
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.icon}
              <span>{option.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
