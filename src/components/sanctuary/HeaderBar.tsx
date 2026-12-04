import { Flame, Flower2, SlidersHorizontal, Sun, Sunrise, Volume2, VolumeX } from 'lucide-react';
import { MOOD_THEME_LIST, type MoodThemeId } from '../../design-system/themes';
import { CozyButton, SegmentedTabs, type SegmentedOption } from '../ui';
import { FocusBloomLogo } from './FocusBloomLogo';

export type PreviewSheetId = 'sounds' | 'garden' | 'settings' | null;

interface HeaderBarProps {
  activeTheme: MoodThemeId;
  onThemeChange: (theme: MoodThemeId) => void;
  onOpenSheet: (sheet: Exclude<PreviewSheetId, null>) => void;
  activeSoundCount?: number;
  soundMuted?: boolean;
}

const THEME_ICONS: Record<MoodThemeId, React.ReactNode> = {
  sunbeam: <Sun className="h-3.5 w-3.5" />,
  golden: <Sunrise className="h-3.5 w-3.5" />,
  candlelit: <Flame className="h-3.5 w-3.5" />,
};

/**
 * Top navigation sanctuary bar with live lighting mood switcher and gentle panel triggers.
 */
export function HeaderBar({
  activeTheme,
  onThemeChange,
  onOpenSheet,
  activeSoundCount = 0,
  soundMuted = false,
}: HeaderBarProps) {
  const themeOptions: SegmentedOption<MoodThemeId>[] = MOOD_THEME_LIST.map((theme) => ({
    id: theme.id,
    label: theme.shortLabel,
    icon: THEME_ICONS[theme.id],
  }));

  return (
    <header className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
      <FocusBloomLogo />

      {/* Desktop & tablet inline mood switcher */}
      <div className="order-3 sm:order-2 w-full sm:w-auto flex justify-center">
        <SegmentedTabs
          options={themeOptions}
          value={activeTheme}
          onChange={onThemeChange}
          layoutGroupId="mood-theme-tabs"
          ariaLabel="Lighting mood theme"
          compact
        />
      </div>

      {/* Quick drawer/modal triggers */}
      <nav aria-label="Sanctuary tools" className="order-2 sm:order-3 flex items-center gap-2">
        <CozyButton
          variant="secondary"
          size="sm"
          onClick={() => onOpenSheet('sounds')}
          ariaLabel="Open cozy soundscape mixer"
          title="Soundscape"
          className="px-3 sm:px-3.5"
        >
          {soundMuted ? (
            <VolumeX className="h-4 w-4" style={{ color: 'var(--ink-muted)' }} />
          ) : (
            <Volume2 className="h-4 w-4" style={{ color: 'var(--accent-secondary)' }} />
          )}
          <span className="hidden md:inline">
            {activeSoundCount > 0 && !soundMuted ? `Sounds (${activeSoundCount})` : 'Sounds'}
          </span>
        </CozyButton>

        <CozyButton
          variant="secondary"
          size="sm"
          onClick={() => onOpenSheet('garden')}
          ariaLabel="Open bloom garden preview"
          title="Bloom Garden"
          className="px-3 sm:px-3.5"
        >
          <Flower2 className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
          <span className="hidden md:inline">Garden</span>
        </CozyButton>

        <CozyButton
          variant="icon"
          size="sm"
          onClick={() => onOpenSheet('settings')}
          ariaLabel="Open preferences preview"
          title="Preferences"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </CozyButton>
      </nav>
    </header>
  );
}
