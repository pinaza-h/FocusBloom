import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export type CozyButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';
export type CozyButtonSize = 'sm' | 'md' | 'lg';

interface CozyButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: CozyButtonVariant;
  size?: CozyButtonSize;
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  title?: string;
  type?: 'button' | 'submit' | 'reset';
}

const SIZE_CLASSES: Record<CozyButtonSize, string> = {
  sm: 'h-9 px-4 text-sm gap-1.5',
  md: 'h-11 px-5 text-sm sm:text-[15px] gap-2',
  lg: 'h-13 sm:h-14 px-7 sm:px-8 text-base gap-2.5',
};

const ICON_SIZE_CLASSES: Record<CozyButtonSize, string> = {
  sm: 'h-9 w-9 p-0',
  md: 'h-11 w-11 p-0',
  lg: 'h-13 w-13 p-0',
};

/**
 * Tactile pill button with soft spring press and theme-aware warm styling.
 */
export function CozyButton({
  children,
  onClick,
  variant = 'secondary',
  size = 'md',
  disabled = false,
  className = '',
  ariaLabel,
  title,
  type = 'button',
}: CozyButtonProps) {
  const sizeClass = variant === 'icon' ? ICON_SIZE_CLASSES[size] : SIZE_CLASSES[size];

  const getStyle = (): React.CSSProperties => {
    if (variant === 'primary') {
      return {
        backgroundColor: 'var(--accent-primary)',
        color: 'var(--accent-primary-ink)',
        boxShadow: 'var(--shadow-button)',
      };
    }
    if (variant === 'secondary') {
      return {
        backgroundColor: 'var(--surface-pill)',
        color: 'var(--ink-primary)',
        border: '1px solid var(--border-soft)',
        boxShadow: 'inset 0 1px 0 var(--border-highlight)',
      };
    }
    if (variant === 'icon') {
      return {
        backgroundColor: 'var(--surface-pill)',
        color: 'var(--ink-secondary)',
        border: '1px solid var(--border-soft)',
      };
    }
    return {
      backgroundColor: 'transparent',
      color: 'var(--ink-secondary)',
    };
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      title={title}
      whileHover={disabled ? undefined : { y: -1, scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.965 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`cozy-focus-ring inline-flex items-center justify-center rounded-full font-semibold tracking-tight select-none cursor-pointer transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClass} ${className}`}
      style={getStyle()}
    >
      {children}
    </motion.button>
  );
}
