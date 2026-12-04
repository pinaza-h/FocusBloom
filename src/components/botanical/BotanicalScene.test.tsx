import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTimerConfig } from '../../timer';
import { BloomDialPreview } from '../sanctuary/BloomDialPreview';
import {
  BreakIllustration,
  FLOWER_SPECIES_ORDER,
  FocusPlantIllustration,
  getSpeciesForSessionIndex,
  PetalCelebration,
} from './index';

describe('Phase 3 Botanical Illustrations & Animations', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it('renders all 4 focus growth stages and cycles flower species cleanly', () => {
    const stages = ['seedling', 'sprout', 'budding', 'blooming'] as const;

    stages.forEach((stage, idx) => {
      const species = getSpeciesForSessionIndex(idx);
      const { container, unmount } = render(
        <FocusPlantIllustration stage={stage} progress={idx * 0.3} speciesId={species.id} />,
      );
      const svg = container.querySelector('svg');
      expect(svg?.getAttribute('data-growth-stage')).toBe(stage);
      expect(svg?.getAttribute('data-species')).toBe(FLOWER_SPECIES_ORDER[idx]);
      unmount();
    });
  });

  it('renders distinct restorative artwork for shortBreak and longBreak', () => {
    const { container, rerender } = render(<BreakIllustration mode="shortBreak" />);
    expect(container.querySelector('[data-break-scene="shortBreak"]')).toBeTruthy();

    rerender(<BreakIllustration mode="longBreak" />);
    expect(container.querySelector('[data-break-scene="longBreak"]')).toBeTruthy();
  });

  it('shows petal celebration only when active', () => {
    const { rerender } = render(<PetalCelebration active={false} />);
    expect(screen.queryByTestId('petal-celebration')).toBeNull();

    rerender(<PetalCelebration active={true} />);
    expect(screen.getByTestId('petal-celebration')).toBeTruthy();
  });

  it('triggers petal celebration on focus completion and transitions to break scene', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-04T12:00:00Z'));

    const config = createTimerConfig({
      durationsMinutes: { focus: 1, shortBreak: 5, longBreak: 15 },
    });

    const { container } = render(<BloomDialPreview config={config} />);

    fireEvent.click(screen.getByRole('button', { name: /Start Focus/i }));
    act(() => {
      vi.advanceTimersByTime(60_500);
    });

    expect(screen.getByTestId('petal-celebration')).toBeTruthy();
    expect(container.querySelector('[data-break-scene="shortBreak"]')).toBeTruthy();

    // Celebration timeout fires at 2600ms, then AnimatePresence exit finishes cleanly
    act(() => {
      vi.advanceTimersByTime(2650);
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.queryByTestId('petal-celebration')).toBeNull();
  });
});
