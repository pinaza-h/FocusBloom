import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { GrowthStageId } from '../../timer';
import { FLOWER_SPECIES, type FlowerSpeciesId } from './species';

interface FocusPlantIllustrationProps {
  stage: Exclude<GrowthStageId, 'resting'>;
  progress?: number;
  speciesId?: FlowerSpeciesId;
}

/**
 * Multi-stage custom botanical illustration for Focus sessions.
 * Smoothly animates between seedling, sprout, budding, and blooming states
 * while expressing the active pastel flower species.
 */
export function FocusPlantIllustration({
  stage,
  progress = 0,
  speciesId = 'cherryBlossom',
}: FocusPlantIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const species = FLOWER_SPECIES[speciesId];
  const clampedProgress = Math.min(1, Math.max(0, progress));
  const subtleLiftScale = 0.96 + clampedProgress * 0.06;

  return (
    <div className="animate-bloom-float relative flex items-center justify-center">
      <svg
        viewBox="0 0 148 136"
        className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-sm"
        aria-hidden="true"
        data-growth-stage={stage}
        data-species={species.id}
      >
        {/* Warm sunbeam aura behind plant */}
        <circle
          cx="74"
          cy="62"
          r={stage === 'blooming' ? 50 : 45}
          fill="var(--glow-primary)"
          opacity={stage === 'blooming' ? 0.72 : 0.55}
        />

        {/* Animated stem, leaves, and blossom */}
        <g
          className="animate-leaf-sway"
          style={{
            transform: `scale(${subtleLiftScale.toFixed(3)})`,
            transformOrigin: '74px 90px',
            transition: 'transform 500ms ease-out',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            {stage === 'seedling' && (
              <motion.g
                key="seedling"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{ transformOrigin: '74px 88px' }}
              >
                {/* Tender baby stem */}
                <path
                  d="M74 88 C74 79, 73.5 72, 74 66"
                  fill="none"
                  stroke="var(--accent-secondary)"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                {/* Baby cotyledon leaves */}
                <path
                  d="M73.5 71 C63.5 70, 58 62.5, 61.5 57 C66.5 57, 72.5 63.5, 73.5 71 Z"
                  fill="var(--accent-secondary)"
                  opacity="0.92"
                />
                <path
                  d="M74.5 71 C84.5 70, 90 62.5, 86.5 57 C81.5 57, 75.5 63.5, 74.5 71 Z"
                  fill="var(--accent-secondary)"
                />
                {/* Tiny leaf veins */}
                <path
                  d="M72 69 C68 65, 65 62, 63 59"
                  fill="none"
                  stroke="#FFFDF8"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <path
                  d="M76 69 C80 65, 83 62, 85 59"
                  fill="none"
                  stroke="#FFFDF8"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                {/* Tiny morning dewdrop */}
                <circle cx="84.5" cy="59" r="1.7" fill="#FFFDF8" opacity="0.85" />
              </motion.g>
            )}

            {stage === 'sprout' && (
              <motion.g
                key="sprout"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{ transformOrigin: '74px 88px' }}
              >
                {/* Growing stem */}
                <path
                  d="M74 88 C74 74, 72.5 63, 74 51"
                  fill="none"
                  stroke="var(--accent-secondary)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Lower baby leaf */}
                <path
                  d="M73 75 C62 74, 57 67, 60 62 C65 62, 71 68, 73 75 Z"
                  fill="var(--accent-secondary)"
                  opacity="0.82"
                />
                {/* Left lush leaf */}
                <path
                  d="M73 66 C57 64, 51 53, 55 46 C62 46, 70 55, 73 66 Z"
                  fill="var(--accent-secondary)"
                  opacity="0.95"
                />
                <path
                  d="M71 64 C64 59, 60 54, 57 49"
                  fill="none"
                  stroke="#FFFDF8"
                  strokeOpacity="0.45"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                {/* Right lush leaf */}
                <path
                  d="M75 60 C91 58, 97 47, 93 40 C86 40, 78 49, 75 60 Z"
                  fill="var(--accent-secondary)"
                />
                <path
                  d="M77 58 C84 53, 88 48, 91 43"
                  fill="none"
                  stroke="#FFFDF8"
                  strokeOpacity="0.45"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                {/* Emerging fresh tip */}
                <circle cx="74" cy="48.5" r="3.6" fill={species.centerColor} />
              </motion.g>
            )}

            {stage === 'budding' && (
              <motion.g
                key="budding"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{ transformOrigin: '74px 88px' }}
              >
                <StemAndLeaves />
                {/* Plump tinted flower bud with green sepals */}
                <g transform="translate(74 37)">
                  <path
                    d="M-6.5 6 C-5 -2, 0 -9, 0 -9 C0 -9, 5 -2, 6.5 6 Z"
                    fill={species.petalPrimary}
                  />
                  <path
                    d="M-3.5 5.5 C-2 -1, 1 -6, 1 -6 C3 -1, 4 2, 4.5 5.5 Z"
                    fill={species.petalSecondary}
                    opacity="0.85"
                  />
                  {/* Sepals cradling bud */}
                  <path
                    d="M-7 6 C-4 3, 0 5, 0 8 C0 5, 4 3, 7 6 C4 9, -4 9, -7 6 Z"
                    fill="var(--accent-secondary)"
                  />
                </g>
              </motion.g>
            )}

            {stage === 'blooming' && (
              <motion.g
                key="blooming"
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ transformOrigin: '74px 40px' }}
              >
                <StemAndLeaves />
                <SpeciesBlossom speciesId={species.id} />
                {/* Gentle twinkling sparkles */}
                <g className="animate-sparkle-twinkle">
                  <path
                    d="M48 25 L49.5 28.5 L53 30 L49.5 31.5 L48 35 L46.5 31.5 L43 30 L46.5 28.5 Z"
                    fill="var(--accent-butter)"
                  />
                  <circle cx="101" cy="28" r="2" fill="var(--accent-butter)" opacity="0.9" />
                  <circle cx="96" cy="18" r="1.4" fill={species.petalSecondary} opacity="0.95" />
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </g>

        {/* Soil mound + tiny pebble details */}
        <ellipse cx="74" cy="89" rx="24" ry="5.5" fill="#7D5A47" opacity="0.78" />
        <circle cx="63" cy="89.5" r="1.3" fill="#5D4032" opacity="0.45" />
        <circle cx="84" cy="89" r="1.1" fill="#5D4032" opacity="0.4" />

        {/* Cute rounded ceramic pot */}
        <path
          d="M49 89 L99 89 L93 118 C92 122, 88 124, 83 124 L65 124 C60 124, 56 122, 55 118 Z"
          fill={species.potColor}
        />
        {/* Pot rim */}
        <rect x="45" y="83" width="58" height="9.5" rx="4.75" fill={species.potRimColor} />
        {/* Soft highlight on pot */}
        <path
          d="M55 97 L58 116"
          stroke="#FFFDF8"
          strokeOpacity="0.48"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Kawaii pot expression — extra joyful rosy cheeks on Full Bloom */}
        {stage === 'blooming' ? (
          <>
            <path
              d="M64 104 Q66.5 101.5 69 104"
              fill="none"
              stroke="#5D3E32"
              strokeOpacity="0.78"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M79 104 Q81.5 101.5 84 104"
              fill="none"
              stroke="#5D3E32"
              strokeOpacity="0.78"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="62" cy="107" r="2.3" fill="#F28F85" opacity="0.55" />
            <circle cx="86" cy="107" r="2.3" fill="#F28F85" opacity="0.55" />
            <path
              d="M71 107.5 Q74 111 77 107.5"
              fill="none"
              stroke="#5D3E32"
              strokeOpacity="0.78"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <circle cx="66.5" cy="104.5" r="1.5" fill="#5D3E32" opacity="0.72" />
            <circle cx="81.5" cy="104.5" r="1.5" fill="#5D3E32" opacity="0.72" />
            <path
              d="M71.5 107 Q74 109.5 76.5 107"
              fill="none"
              stroke="#5D3E32"
              strokeOpacity="0.72"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
}

function StemAndLeaves() {
  return (
    <>
      <path
        d="M74 88 C74 71, 73 57, 74 43"
        fill="none"
        stroke="var(--accent-secondary)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* Left leaf */}
      <path
        d="M73 69 C56 67, 49 55, 53 47 C61 47, 70 56, 73 69 Z"
        fill="var(--accent-secondary)"
        opacity="0.93"
      />
      <path
        d="M71.5 67.5 C63.5 62.5, 58.5 56.5, 55.5 50"
        fill="none"
        stroke="#FFFDF8"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Right leaf */}
      <path
        d="M75 62 C92 60, 99 48, 95 40 C87 40, 78 49, 75 62 Z"
        fill="var(--accent-secondary)"
      />
      <path
        d="M76.5 60.5 C84.5 55.5, 89.5 49.5, 92.5 43"
        fill="none"
        stroke="#FFFDF8"
        strokeOpacity="0.45"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </>
  );
}

function SpeciesBlossom({ speciesId }: { speciesId: FlowerSpeciesId }) {
  const species = FLOWER_SPECIES[speciesId];

  if (speciesId === 'tulip') {
    return (
      <g transform="translate(74 34)">
        <ellipse cx="-6.5" cy="1" rx="6.8" ry="10.5" transform="rotate(-14 -6.5 1)" fill={species.petalPrimary} />
        <ellipse cx="6.5" cy="1" rx="6.8" ry="10.5" transform="rotate(14 6.5 1)" fill={species.petalPrimary} />
        <ellipse cx="0" cy="-1" rx="7.2" ry="11.5" fill={species.petalSecondary} />
        <path
          d="M-2 -6 Q0 -1 2 -6"
          fill="none"
          stroke={species.centerColor}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (speciesId === 'lavender') {
    return (
      <g transform="translate(74 33)">
        <ellipse cx="0" cy="-12" rx="4.6" ry="5.5" fill={species.petalSecondary} />
        <ellipse cx="-4.8" cy="-5.5" rx="4.5" ry="5" fill={species.petalPrimary} />
        <ellipse cx="4.8" cy="-5.5" rx="4.5" ry="5" fill={species.petalSecondary} />
        <ellipse cx="-5.2" cy="1.5" rx="4.6" ry="5" fill={species.petalSecondary} />
        <ellipse cx="5.2" cy="1.5" rx="4.6" ry="5" fill={species.petalPrimary} />
        <ellipse cx="0" cy="6.5" rx="4.8" ry="4.5" fill={species.petalPrimary} />
      </g>
    );
  }

  if (speciesId === 'chamomile' || speciesId === 'sunflower') {
    const petalCount = 8;
    return (
      <g transform="translate(74 33)">
        {Array.from({ length: petalCount }, (_, i) => {
          const angle = (i * 360) / petalCount;
          return (
            <ellipse
              key={i}
              cx="0"
              cy="-10"
              rx="4.2"
              ry="7.8"
              transform={`rotate(${angle})`}
              fill={i % 2 === 0 ? species.petalPrimary : species.petalSecondary}
            />
          );
        })}
        <circle cx="0" cy="0" r="6.4" fill={species.centerColor} />
        <circle cx="-1.8" cy="-1.6" r="1.4" fill="#FFFDF8" opacity="0.55" />
      </g>
    );
  }

  // Default: Cherry Blossom (5 soft rounded sakura petals)
  return (
    <g transform="translate(74 33)">
      <circle cx="0" cy="-10" r="7.5" fill={species.petalPrimary} />
      <circle cx="9.6" cy="-3" r="7.5" fill={species.petalSecondary} />
      <circle cx="6" cy="8.2" r="7.5" fill={species.petalPrimary} />
      <circle cx="-6" cy="8.2" r="7.5" fill={species.petalSecondary} />
      <circle cx="-9.6" cy="-3" r="7.5" fill={species.petalPrimary} />
      <circle cx="0" cy="0" r="6.1" fill={species.centerColor} />
      <circle cx="-2" cy="-1.5" r="1.4" fill="#FFFDF8" opacity="0.85" />
    </g>
  );
}
