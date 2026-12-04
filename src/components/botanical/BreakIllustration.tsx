import type { SessionType } from '../../timer';

interface BreakIllustrationProps {
  mode: Exclude<SessionType, 'focus'>;
}

/**
 * Restorative custom SVG scenes for Short Break (steaming chamomile teacup)
 * and Long Break (peaceful dusk windowsill lantern & resting sprout).
 */
export function BreakIllustration({ mode }: BreakIllustrationProps) {
  if (mode === 'longBreak') {
    return (
      <div className="animate-bloom-float relative flex items-center justify-center">
        <svg
          viewBox="0 0 148 136"
          className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-sm"
          aria-hidden="true"
          data-break-scene="longBreak"
        >
          {/* Soft sage-amber restorative halo */}
          <circle cx="74" cy="64" r="48" fill="var(--accent-secondary-soft)" opacity="0.72" />

          {/* Gentle crescent moon & stars */}
          <path
            d="M99 26 C93 27, 90 33, 92 39 C94 45, 100 47, 105 44 C100 44, 96 40, 96 34 C96 30, 97.5 27.5, 99 26 Z"
            fill="var(--accent-butter)"
            opacity="0.92"
          />
          <circle cx="50" cy="30" r="1.8" fill="var(--accent-butter)" opacity="0.85" />
          <circle cx="41" cy="44" r="1.3" fill="var(--accent-primary)" opacity="0.65" />

          {/* Cozy little candle lantern on the windowsill */}
          <g transform="translate(88 64)">
            <circle cx="14" cy="24" r="16" fill="var(--glow-lamp)" opacity="0.75" />
            <rect x="4" y="14" width="20" height="24" rx="5" fill="#FBF2E6" stroke="#D9B79B" strokeWidth="1.8" />
            <path d="M9 14 C9 9, 19 9, 19 14" fill="none" stroke="#C59D80" strokeWidth="1.8" />
            {/* Warm candle flame */}
            <path
              d="M14 21 C16.5 24.5, 16.5 28.5, 14 29.5 C11.5 28.5, 11.5 24.5, 14 21 Z"
              fill="#F5B864"
            />
            <circle cx="14" cy="26.5" r="1.4" fill="#FFF7DE" />
          </g>

          {/* Resting sleepy sprout in mini pot */}
          <g transform="translate(-10 0)">
            <g className="animate-leaf-sway">
              <path
                d="M70 88 C70 76, 70 67, 70 59"
                fill="none"
                stroke="var(--accent-secondary)"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M69 72 C56 71, 51 62, 55 56 C61 56, 67 63, 69 72 Z"
                fill="var(--accent-secondary)"
                opacity="0.9"
              />
              <path
                d="M71 68 C83 67, 88 58, 84 52 C78 52, 73 59, 71 68 Z"
                fill="var(--accent-secondary)"
              />
              <ellipse cx="70" cy="54" rx="6" ry="7.2" fill="var(--accent-butter)" />
            </g>
            <ellipse cx="70" cy="89" rx="19" ry="4.5" fill="#7D5A47" opacity="0.75" />
            <path
              d="M50 89 L90 89 L85 114 C84 118, 81 120, 77 120 L63 120 C59 120, 56 118, 55 114 Z"
              fill="#9AB89F"
            />
            <rect x="47" y="84" width="46" height="8" rx="4" fill="#AFC8B3" />
            {/* Peaceful closed-eye smile */}
            <path
              d="M62 103 Q64.5 105 67 103 M73 103 Q75.5 105 78 103"
              fill="none"
              stroke="#46352C"
              strokeOpacity="0.7"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    );
  }

  // Short Break: Cozy steaming chamomile teacup
  return (
    <div className="animate-bloom-float relative flex items-center justify-center">
      <svg
        viewBox="0 0 148 136"
        className="h-24 w-24 sm:h-28 sm:w-28 drop-shadow-sm"
        aria-hidden="true"
        data-break-scene="shortBreak"
      >
        {/* Soft sage resting halo */}
        <circle cx="74" cy="64" r="46" fill="var(--accent-secondary-soft)" opacity="0.65" />

        {/* Curling tea steam wisps */}
        <g>
          <path
            d="M62 56 C59 49, 65 44, 62 37"
            fill="none"
            stroke="var(--ink-muted)"
            strokeOpacity="0.55"
            strokeWidth="2.2"
            strokeLinecap="round"
            className="animate-steam-rise"
          />
          <path
            d="M74 53 C71 45, 78 40, 74 32"
            fill="none"
            stroke="var(--ink-muted)"
            strokeOpacity="0.6"
            strokeWidth="2.4"
            strokeLinecap="round"
            className="animate-steam-rise"
            style={{ animationDelay: '-1.3s' }}
          />
          <path
            d="M86 56 C83 49, 89 44, 86 37"
            fill="none"
            stroke="var(--ink-muted)"
            strokeOpacity="0.5"
            strokeWidth="2.1"
            strokeLinecap="round"
            className="animate-steam-rise"
            style={{ animationDelay: '-2.5s' }}
          />
        </g>

        {/* Saucer */}
        <ellipse cx="74" cy="112" rx="35" ry="7.5" fill="#E8CFC0" />
        <ellipse cx="74" cy="110" rx="28" ry="5" fill="#F5E5DA" />

        {/* Cup handle */}
        <path
          d="M97 76 C109 76, 111 94, 95 96"
          fill="none"
          stroke="#F0C7BA"
          strokeWidth="5.5"
          strokeLinecap="round"
        />

        {/* Cup body */}
        <path
          d="M46 69 L102 69 L98 96 C96 106, 86 111, 74 111 C62 111, 52 106, 50 96 Z"
          fill="#F4CFC3"
        />
        {/* Cup highlight */}
        <path
          d="M54 77 L56 97"
          stroke="#FFFDF8"
          strokeOpacity="0.55"
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Warm tea surface inside rim */}
        <ellipse cx="74" cy="69" rx="28" ry="6.5" fill="#F9E8DC" />
        <ellipse cx="74" cy="70" rx="23.5" ry="4.5" fill="#E5B77E" opacity="0.82" />

        {/* Cute chamomile tea bag tag hanging off rim */}
        <path d="M87 71 L91 84" stroke="#C59E88" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="86" y="83" width="10" height="11" rx="2.5" fill="#FFFDF8" />
        <circle cx="91" cy="88.5" r="2.2" fill="var(--accent-secondary)" />

        {/* Cozy smiling face on teacup */}
        <path
          d="M63 87 Q65.5 89 68 87 M78 87 Q80.5 89 83 87"
          fill="none"
          stroke="#5D3E32"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M71 91 Q73.5 93.5 76 91"
          fill="none"
          stroke="#5D3E32"
          strokeOpacity="0.72"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
