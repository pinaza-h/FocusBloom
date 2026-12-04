export type MoodThemeId = 'sunbeam' | 'golden' | 'candlelit';

export interface MoodTheme {
  id: MoodThemeId;
  label: string;
  shortLabel: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string];
  tokens: {
    '--bg-gradient-start': string;
    '--bg-gradient-mid': string;
    '--bg-gradient-end': string;
    '--glow-primary': string;
    '--glow-secondary': string;
    '--glow-lamp': string;
    '--surface-card': string;
    '--surface-card-strong': string;
    '--surface-pill': string;
    '--surface-pill-hover': string;
    '--surface-input': string;
    '--border-soft': string;
    '--border-highlight': string;
    '--ink-primary': string;
    '--ink-secondary': string;
    '--ink-muted': string;
    '--accent-primary': string;
    '--accent-primary-hover': string;
    '--accent-primary-ink': string;
    '--accent-secondary': string;
    '--accent-secondary-soft': string;
    '--accent-butter': string;
    '--ring-track': string;
    '--ring-start': string;
    '--ring-end': string;
    '--shadow-card': string;
    '--shadow-button': string;
    '--grain-opacity': string;
  };
}

export const MOOD_THEMES: Record<MoodThemeId, MoodTheme> = {
  sunbeam: {
    id: 'sunbeam',
    label: 'Morning Sunbeam',
    shortLabel: 'Sunbeam',
    tagline: 'Oat-milk light & fresh windowsill sage',
    isDark: false,
    swatches: ['#FFF9F2', '#F3A694', '#9BC1A2'],
    tokens: {
      '--bg-gradient-start': '#FFFDF9',
      '--bg-gradient-mid': '#FDF4EA',
      '--bg-gradient-end': '#F9E9DC',
      '--glow-primary': 'rgba(252, 217, 166, 0.55)',
      '--glow-secondary': 'rgba(181, 215, 187, 0.36)',
      '--glow-lamp': 'rgba(255, 241, 209, 0.85)',
      '--surface-card': 'rgba(255, 252, 247, 0.78)',
      '--surface-card-strong': 'rgba(255, 253, 250, 0.94)',
      '--surface-pill': 'rgba(248, 236, 224, 0.72)',
      '--surface-pill-hover': 'rgba(244, 226, 210, 0.92)',
      '--surface-input': 'rgba(255, 255, 255, 0.72)',
      '--border-soft': 'rgba(186, 150, 126, 0.18)',
      '--border-highlight': 'rgba(255, 255, 255, 0.85)',
      '--ink-primary': '#46352C',
      '--ink-secondary': '#7A6356',
      '--ink-muted': '#A68F80',
      '--accent-primary': '#E68D7D',
      '--accent-primary-hover': '#DC7D6C',
      '--accent-primary-ink': '#FFFBF8',
      '--accent-secondary': '#7FA987',
      '--accent-secondary-soft': 'rgba(134, 176, 142, 0.16)',
      '--accent-butter': '#F9D994',
      '--ring-track': 'rgba(196, 164, 142, 0.2)',
      '--ring-start': '#F4A693',
      '--ring-end': '#8DB996',
      '--shadow-card': '0 22px 54px -18px rgba(138, 96, 68, 0.14), 0 4px 16px -4px rgba(138, 96, 68, 0.06)',
      '--shadow-button': '0 10px 24px -8px rgba(214, 118, 102, 0.44)',
      '--grain-opacity': '0.035',
    },
  },
  golden: {
    id: 'golden',
    label: 'Golden Hour',
    shortLabel: 'Golden',
    tagline: 'Honeyed afternoon glow & warm apricot mist',
    isDark: false,
    swatches: ['#FDF0DF', '#E58B6B', '#F5C478'],
    tokens: {
      '--bg-gradient-start': '#FFF7EB',
      '--bg-gradient-mid': '#FCE8D2',
      '--bg-gradient-end': '#F6D6BA',
      '--glow-primary': 'rgba(248, 193, 115, 0.56)',
      '--glow-secondary': 'rgba(242, 158, 134, 0.36)',
      '--glow-lamp': 'rgba(255, 224, 162, 0.85)',
      '--surface-card': 'rgba(255, 248, 238, 0.76)',
      '--surface-card-strong': 'rgba(255, 250, 242, 0.94)',
      '--surface-pill': 'rgba(248, 225, 200, 0.72)',
      '--surface-pill-hover': 'rgba(244, 214, 184, 0.94)',
      '--surface-input': 'rgba(255, 251, 244, 0.74)',
      '--border-soft': 'rgba(184, 130, 88, 0.2)',
      '--border-highlight': 'rgba(255, 252, 245, 0.82)',
      '--ink-primary': '#4B3226',
      '--ink-secondary': '#7F5D4A',
      '--ink-muted': '#AD8973',
      '--accent-primary': '#DE7E61',
      '--accent-primary-hover': '#D06E51',
      '--accent-primary-ink': '#FFF9F4',
      '--accent-secondary': '#C58B53',
      '--accent-secondary-soft': 'rgba(214, 152, 92, 0.17)',
      '--accent-butter': '#F4C16D',
      '--ring-track': 'rgba(194, 142, 102, 0.22)',
      '--ring-start': '#F0A868',
      '--ring-end': '#DF7A66',
      '--shadow-card': '0 24px 58px -18px rgba(154, 92, 48, 0.16), 0 4px 16px -4px rgba(154, 92, 48, 0.07)',
      '--shadow-button': '0 10px 26px -8px rgba(210, 106, 74, 0.45)',
      '--grain-opacity': '0.038',
    },
  },
  candlelit: {
    id: 'candlelit',
    label: 'Candlelit Evening',
    shortLabel: 'Candlelit',
    tagline: 'Soft desk lamp warmth & restful dusk tones',
    isDark: true,
    swatches: ['#292023', '#EEB27E', '#97B398'],
    tokens: {
      '--bg-gradient-start': '#221B1E',
      '--bg-gradient-mid': '#2C2224',
      '--bg-gradient-end': '#37292A',
      '--glow-primary': 'rgba(238, 168, 108, 0.22)',
      '--glow-secondary': 'rgba(155, 186, 156, 0.14)',
      '--glow-lamp': 'rgba(248, 198, 134, 0.28)',
      '--surface-card': 'rgba(48, 37, 39, 0.78)',
      '--surface-card-strong': 'rgba(54, 42, 44, 0.94)',
      '--surface-pill': 'rgba(68, 53, 55, 0.72)',
      '--surface-pill-hover': 'rgba(82, 65, 67, 0.92)',
      '--surface-input': 'rgba(36, 28, 30, 0.65)',
      '--border-soft': 'rgba(245, 214, 186, 0.12)',
      '--border-highlight': 'rgba(255, 234, 212, 0.11)',
      '--ink-primary': '#F7ECE1',
      '--ink-secondary': '#CDB9AB',
      '--ink-muted': '#9A8578',
      '--accent-primary': '#E9A574',
      '--accent-primary-hover': '#F0B284',
      '--accent-primary-ink': '#261C1B',
      '--accent-secondary': '#9AB89B',
      '--accent-secondary-soft': 'rgba(154, 184, 155, 0.16)',
      '--accent-butter': '#F3C784',
      '--ring-track': 'rgba(247, 236, 225, 0.11)',
      '--ring-start': '#F0B27C',
      '--ring-end': '#9BB99D',
      '--shadow-card': '0 26px 64px -18px rgba(10, 6, 6, 0.55), 0 4px 20px -4px rgba(10, 6, 6, 0.35)',
      '--shadow-button': '0 10px 26px -8px rgba(233, 165, 116, 0.35)',
      '--grain-opacity': '0.045',
    },
  },
};

export const MOOD_THEME_LIST: MoodTheme[] = [
  MOOD_THEMES.sunbeam,
  MOOD_THEMES.golden,
  MOOD_THEMES.candlelit,
];

export function applyMoodTheme(themeId: MoodThemeId): void {
  const theme = MOOD_THEMES[themeId];
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';

  for (const [token, value] of Object.entries(theme.tokens)) {
    root.style.setProperty(token, value);
  }
}
