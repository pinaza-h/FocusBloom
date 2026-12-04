import { Coffee, Leaf, Pause, Pencil, Play, RotateCcw, SkipForward, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_TIMER_CONFIG, useFocusTimer, type SessionType, type TimerConfig } from '../../timer';
import { getSpeciesForSessionIndex, PetalCelebration, type FlowerSpeciesId } from '../botanical';
import { BadgePill, CozyButton, SegmentedTabs, SurfaceCard, type SegmentedOption } from '../ui';
import { BotanicalPreviewSvg } from './BotanicalPreviewSvg';

const MODE_OPTIONS: SegmentedOption<SessionType>[] = [
  { id: 'focus', label: 'Focus', icon: <Leaf className="h-3.5 w-3.5" /> },
  { id: 'shortBreak', label: 'Short Break', icon: <Coffee className="h-3.5 w-3.5" /> },
  { id: 'longBreak', label: 'Long Break', icon: <Sparkles className="h-3.5 w-3.5" /> },
];

interface BloomDialPreviewProps {
  config?: TimerConfig;
  intention?: string;
  onIntentionChange?: (next: string) => void;
  onSessionComplete?: (
    completedType: SessionType,
    details: { durationMinutes: number; speciesId: FlowerSpeciesId },
  ) => void;
}

/**
 * Centerpiece sanctuary timer card wired to the FocusBloom timestamp-accurate timer engine.
 */
export function BloomDialPreview({
  config = DEFAULT_TIMER_CONFIG,
  intention: controlledIntention,
  onIntentionChange,
  onSessionComplete,
}: BloomDialPreviewProps) {
  const timer = useFocusTimer(config);
  const [localIntention, setLocalIntention] = useState('');
  const intention = controlledIntention ?? localIntention;
  const setIntention = onIntentionChange ?? setLocalIntention;

  const [showCelebration, setShowCelebration] = useState(false);
  const lastCelebratedTokenRef = useRef<number>(timer.state.lastCompletionToken);
  const onSessionCompleteRef = useRef(onSessionComplete);
  onSessionCompleteRef.current = onSessionComplete;

  // Trigger completion chime, bloom log callback, & gentle petal celebration when a session finishes.
  useEffect(() => {
    const token = timer.state.lastCompletionToken;
    const completedType = timer.state.lastCompletedSessionType;
    if (token > lastCelebratedTokenRef.current && completedType) {
      lastCelebratedTokenRef.current = token;
      const durationMinutes = Math.max(
        1,
        Math.round(config.durationsMs[completedType] / 60_000),
      );
      const completedSpeciesIdx =
        completedType === 'focus'
          ? Math.max(0, timer.totalCompletedFocus - 1)
          : timer.totalCompletedFocus;
      const speciesId = getSpeciesForSessionIndex(completedSpeciesIdx).id;

      onSessionCompleteRef.current?.(completedType, {
        durationMinutes,
        speciesId,
      });

      if (completedType === 'focus') {
        setShowCelebration(true);
        const timeoutId = window.setTimeout(() => setShowCelebration(false), 2600);
        return () => window.clearTimeout(timeoutId);
      }
      return;
    }
    lastCelebratedTokenRef.current = token;
  }, [
    config.durationsMs,
    timer.state.lastCompletionToken,
    timer.state.lastCompletedSessionType,
    timer.totalCompletedFocus,
  ]);

  const activeSpecies = getSpeciesForSessionIndex(timer.totalCompletedFocus);
  const breakMode: Exclude<SessionType, 'focus'> =
    timer.sessionType === 'longBreak' ? 'longBreak' : 'shortBreak';

  // SVG dial geometry
  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - timer.progress);

  const cycleDots = Array.from({ length: timer.sessionsPerCycle }, (_, idx) => idx);
  const cycleStatusLabel =
    timer.completedFocusInCycle >= timer.sessionsPerCycle
      ? `${timer.completedFocusInCycle} of ${timer.sessionsPerCycle} blooms • Long break`
      : `${timer.completedFocusInCycle} of ${timer.sessionsPerCycle} blooms`;

  return (
    <SurfaceCard
      padding="lg"
      className="w-full max-w-xl mx-auto flex flex-col items-center text-center"
    >
      {/* Gentle intention input pill */}
      <div className="w-full max-w-sm mb-5">
        <label htmlFor="intention-input" className="sr-only">
          Current focus intention
        </label>
        <div
          className="flex items-center gap-2.5 rounded-full px-4 py-2.5 transition-colors duration-300"
          style={{
            backgroundColor: 'var(--surface-input)',
            border: '1px solid var(--border-soft)',
          }}
        >
          <Pencil className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ink-muted)' }} />
          <input
            id="intention-input"
            type="text"
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
            placeholder="What would you like to bloom today?"
            maxLength={64}
            className="w-full bg-transparent text-sm font-medium outline-none placeholder:opacity-75"
            style={{ color: 'var(--ink-primary)' }}
          />
        </div>
      </div>

      {/* Mode tabs */}
      <SegmentedTabs
        options={MODE_OPTIONS}
        value={timer.sessionType}
        onChange={timer.selectSession}
        layoutGroupId="timer-mode-tabs"
        ariaLabel="Timer mode selector"
      />

      {/* Central Bloom Dial */}
      <div className="relative my-6 sm:my-8 flex items-center justify-center">
        {/* Soft glowing halo behind ring */}
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-full blur-2xl transition-colors duration-700"
          style={{
            background: timer.isBreak
              ? 'radial-gradient(circle, var(--glow-secondary) 0%, transparent 72%)'
              : 'radial-gradient(circle, var(--glow-primary) 0%, transparent 72%)',
          }}
        />

        <div className="relative h-[17.5rem] w-[17.5rem] sm:h-[19.5rem] sm:w-[19.5rem] flex items-center justify-center">
          <svg
            viewBox="0 0 288 288"
            className="absolute inset-0 h-full w-full -rotate-90"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="bloom-ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--ring-start)" />
                <stop offset="100%" stopColor="var(--ring-end)" />
              </linearGradient>
            </defs>

            {/* Track circle */}
            <circle
              cx="144"
              cy="144"
              r={radius}
              fill="none"
              stroke="var(--ring-track)"
              strokeWidth="10"
            />

            {/* Soft rounded progress arc */}
            <motion.circle
              cx="144"
              cy="144"
              r={radius}
              fill="none"
              stroke="url(#bloom-ring-gradient)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset }}
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
            />
          </svg>

          {/* Inner botanical & countdown stack */}
          <div className="relative z-10 flex flex-col items-center justify-center pt-2">
            <PetalCelebration active={showCelebration} />
            <BotanicalPreviewSvg
              isBreak={timer.isBreak}
              breakMode={breakMode}
              stage={timer.growthStage}
              progress={timer.progress}
              speciesId={activeSpecies.id}
            />

            <div
              role="timer"
              aria-live="off"
              className="timer-numerals mt-1 text-5xl sm:text-[3.45rem] font-bold leading-none"
              style={{ color: 'var(--ink-primary)' }}
            >
              {timer.formattedTime}
            </div>

            <div className="mt-2.5">
              <BadgePill tone={timer.isBreak ? 'sage' : 'blush'}>{timer.growthStageLabel}</BadgePill>
            </div>
          </div>
        </div>
      </div>

      {/* Gentle subtitle + cycle petal dots */}
      <p className="text-sm font-medium" style={{ color: 'var(--ink-secondary)' }}>
        {timer.caption}
      </p>

      <div
        className="mt-3 flex items-center gap-2"
        aria-label={`Focus cycle progress: ${timer.completedFocusInCycle} of ${timer.sessionsPerCycle} focus sessions completed`}
      >
        {cycleDots.map((idx) => {
          const isCompleted = idx < timer.completedFocusInCycle;
          const isActiveFocus =
            !timer.isBreak &&
            idx === timer.completedFocusInCycle &&
            timer.completedFocusInCycle < timer.sessionsPerCycle;

          return (
            <span
              key={idx}
              className="h-2 w-2 rounded-full transition-all duration-300"
              style={{
                backgroundColor: isCompleted
                  ? 'var(--accent-primary)'
                  : isActiveFocus
                    ? 'color-mix(in srgb, var(--accent-primary) 42%, transparent)'
                    : 'var(--ring-track)',
                boxShadow: isActiveFocus ? '0 0 0 1.5px var(--accent-primary)' : 'none',
                transform: isCompleted ? 'scale(1.15)' : 'scale(1)',
              }}
            />
          );
        })}
        <span className="ml-1 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
          {cycleStatusLabel}
        </span>
      </div>

      {/* Primary control row (thumb-friendly spacing) */}
      <div className="mt-6 sm:mt-7 flex items-center justify-center gap-3 sm:gap-4 w-full">
        <CozyButton
          variant="secondary"
          size="md"
          onClick={timer.reset}
          disabled={timer.isPristine}
          ariaLabel="Reset timer"
          title="Reset"
          className="h-12 w-12 px-0"
        >
          <RotateCcw className="h-4.5 w-4.5" />
        </CozyButton>

        <CozyButton
          variant="primary"
          size="lg"
          onClick={timer.toggleStartPause}
          className="min-w-[11.5rem] sm:min-w-[13rem]"
        >
          {timer.status === 'running' ? (
            <Pause className="h-4.5 w-4.5 fill-current" />
          ) : (
            <Play className="h-4.5 w-4.5 fill-current" />
          )}
          <span>{timer.primaryButtonLabel}</span>
        </CozyButton>

        <CozyButton
          variant="secondary"
          size="md"
          onClick={timer.skip}
          ariaLabel="Skip to next session"
          title="Skip"
          className="h-12 w-12 px-0"
        >
          <SkipForward className="h-4.5 w-4.5" />
        </CozyButton>
      </div>

      {/* Gentle completion message */}
      {timer.completionNotice && (
        <motion.p
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-full px-3.5 py-1.5 text-xs font-medium"
          style={{
            backgroundColor: 'var(--surface-pill)',
            color: 'var(--ink-secondary)',
          }}
        >
          {timer.completionNotice}
        </motion.p>
      )}
    </SurfaceCard>
  );
}
