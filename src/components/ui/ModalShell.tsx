import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { CozyButton } from './CozyButton';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/**
 * Responsive dialog: centered frosted card on desktop, cozy bottom sheet on mobile.
 */
export function ModalShell({ open, onClose, title, subtitle, children }: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(32, 22, 18, 0.34)' }}
          />

          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative z-10 w-full sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem] p-6 sm:p-7 backdrop-blur-2xl"
            style={{
              backgroundColor: 'var(--surface-card-strong)',
              border: '1px solid var(--border-soft)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {/* Mobile grabber indicator */}
            <div
              className="mx-auto mb-4 h-1 w-10 rounded-full sm:hidden"
              style={{ backgroundColor: 'var(--border-soft)' }}
            />

            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2
                  className="font-cozy-display text-xl font-bold tracking-tight"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1 text-sm" style={{ color: 'var(--ink-secondary)' }}>
                    {subtitle}
                  </p>
                )}
              </div>

              <CozyButton variant="icon" size="sm" onClick={onClose} ariaLabel="Close panel">
                <X className="w-4 h-4" />
              </CozyButton>
            </div>

            <div>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
