import { motion, useReducedMotion } from 'motion/react';

interface PetalCelebrationProps {
  active: boolean;
}

const PETALS = [
  { id: 'p1', x: -78, y: -42, rotate: -28, delay: 0, color: 'var(--accent-primary)', size: 10 },
  { id: 'p2', x: 76, y: -48, rotate: 34, delay: 0.06, color: 'var(--accent-butter)', size: 9 },
  { id: 'p3', x: -94, y: 12, rotate: -55, delay: 0.12, color: 'var(--accent-secondary)', size: 8 },
  { id: 'p4', x: 96, y: 16, rotate: 48, delay: 0.08, color: 'var(--accent-primary)', size: 11 },
  { id: 'p5', x: -48, y: -86, rotate: 18, delay: 0.15, color: 'var(--accent-butter)', size: 9 },
  { id: 'p6', x: 52, y: -84, rotate: -22, delay: 0.1, color: 'var(--accent-primary)', size: 9 },
  { id: 'p7', x: 0, y: -96, rotate: 10, delay: 0.04, color: 'var(--accent-secondary)', size: 8 },
];

/**
 * Gentle floating pastel petal burst when a focus session finishes.
 * Respects prefers-reduced-motion with a calm subtle glow instead of particle movement.
 */
export function PetalCelebration({ active }: PetalCelebrationProps) {
  const prefersReducedMotion = useReducedMotion();

  if (!active) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      data-testid="petal-celebration"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {prefersReducedMotion ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.65, 0] }}
          transition={{ duration: 2.2, ease: 'easeInOut' }}
          className="h-44 w-44 rounded-full blur-2xl"
          style={{ backgroundColor: 'var(--glow-primary)' }}
        />
      ) : (
        PETALS.map((petal) => (
          <motion.span
            key={petal.id}
            initial={{ opacity: 0, x: 0, y: -12, scale: 0.4, rotate: 0 }}
            animate={{
              opacity: [0, 0.92, 0.85, 0],
              x: petal.x,
              y: [petal.y - 10, petal.y + 18],
              scale: [0.5, 1.08, 0.9],
              rotate: petal.rotate,
            }}
            transition={{
              duration: 2.2,
              delay: petal.delay,
              ease: 'easeOut',
            }}
            className="absolute rounded-full"
            style={{
              width: petal.size,
              height: petal.size * 1.35,
              backgroundColor: petal.color,
              borderRadius: '65% 35% 65% 35% / 70% 45% 55% 30%',
            }}
          />
        ))
      )}
    </div>
  );
}
