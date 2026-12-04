import type { GrowthStageId, SessionType } from '../../timer';
import { BreakIllustration, FocusPlantIllustration, type FlowerSpeciesId } from '../botanical';

interface BotanicalPreviewSvgProps {
  isBreak?: boolean;
  breakMode?: Exclude<SessionType, 'focus'>;
  stage?: GrowthStageId;
  progress?: number;
  speciesId?: FlowerSpeciesId;
}

/**
 * Coordinates the Focus multi-stage plant illustration and restorative Break scenes
 * inside the central Bloom Dial.
 */
export function BotanicalPreviewSvg({
  isBreak = false,
  breakMode = 'shortBreak',
  stage = 'budding',
  progress = 0,
  speciesId = 'cherryBlossom',
}: BotanicalPreviewSvgProps) {
  if (isBreak || stage === 'resting') {
    return <BreakIllustration mode={breakMode} />;
  }

  return (
    <FocusPlantIllustration
      stage={stage}
      progress={progress}
      speciesId={speciesId}
    />
  );
}
