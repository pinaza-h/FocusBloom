/**
 * Atmospheric backdrop layer creating warm window light, soft glowing orbs,
 * floating dust motes, and subtle paper grain texture.
 */
export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden transition-colors duration-700"
      style={{
        background:
          'linear-gradient(155deg, var(--bg-gradient-start) 0%, var(--bg-gradient-mid) 52%, var(--bg-gradient-end) 100%)',
      }}
    >
      {/* Top-left warm window sunbeam / desk lamp glow */}
      <div
        className="animate-sunbeam-breathe absolute -top-36 -left-24 h-[34rem] w-[34rem] rounded-full blur-3xl transition-colors duration-700"
        style={{ background: 'radial-gradient(circle, var(--glow-lamp) 0%, transparent 72%)' }}
      />

      {/* Center-right soft botanical warmth */}
      <div
        className="animate-sunbeam-breathe absolute top-1/4 -right-28 h-[30rem] w-[30rem] rounded-full blur-3xl transition-colors duration-700"
        style={{
          animationDelay: '-3.5s',
          background: 'radial-gradient(circle, var(--glow-secondary) 0%, transparent 72%)',
        }}
      />

      {/* Bottom warm ambient cushion */}
      <div
        className="absolute -bottom-40 left-1/3 h-[28rem] w-[36rem] -translate-x-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{ background: 'radial-gradient(circle, var(--glow-primary) 0%, transparent 74%)' }}
      />

      {/* Gentle floating light motes */}
      <span
        className="animate-mote-drift absolute top-[22%] left-[18%] h-2 w-2 rounded-full"
        style={{ backgroundColor: 'var(--accent-butter)', opacity: 0.45 }}
      />
      <span
        className="animate-mote-drift absolute top-[34%] right-[20%] h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor: 'var(--accent-primary)',
          opacity: 0.35,
          animationDelay: '-2.2s',
        }}
      />
      <span
        className="animate-mote-drift absolute bottom-[26%] left-[26%] h-2.5 w-2.5 rounded-full"
        style={{
          backgroundColor: 'var(--accent-secondary)',
          opacity: 0.3,
          animationDelay: '-4.8s',
        }}
      />

      {/* Ultra-subtle tactile paper grain */}
      <svg
        className="absolute inset-0 h-full w-full mix-blend-multiply"
        style={{ opacity: 'var(--grain-opacity)' }}
      >
        <filter id="cozy-paper-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.75"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#cozy-paper-grain)" />
      </svg>
    </div>
  );
}
