import { Platform, useColorScheme } from 'react-native';

// Visual tokens from the approved mockup (BRIEF.md, section 9).
const light = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  fill: '#F2F2F7',
  text: '#111114',
  text2: '#5B5B66',
  line: '#E3E3E8',
  accent: '#0066B1',
  accentText: '#0066B1',
  accentSoft: '#E6F0FA',
  onAccent: '#FFFFFF',
  danger: '#B3261E',
  ok: '#1E7A46',
  restSoft: '#E3F4EA',
  restText: '#14532D',
  figGear: '#A7AFBC',
  figBody: '#5B6472',
  figActive: '#0066B1',
};

const dark: typeof light = {
  bg: '#000000',
  card: '#1C1C1E',
  fill: '#2C2C2E',
  text: '#FFFFFF',
  text2: '#A9A9B4',
  line: '#2C2C2E',
  accent: '#0066B1',
  accentText: '#6CB4FF',
  accentSoft: '#10263D',
  onAccent: '#FFFFFF',
  danger: '#FF6B61',
  ok: '#5BD28A',
  restSoft: '#12301F',
  restText: '#B7E4C7',
  figGear: '#5A606B',
  figBody: '#A9B0BC',
  figActive: '#4DA3FF',
};

export type Theme = typeof light;

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** Full-screen colours of the interval timer, one per phase. */
export const PhaseColor = {
  ready: '#9A5B00',
  work: '#0066B1',
  rest: '#1E7A46',
  done: '#1C1C1E',
} as const;

export const Size = { title: 34, h2: 28, big: 22, body: 18, note: 15 } as const;
export const Radius = { card: 24, button: 16, step: 14 } as const;

/** SF Pro Rounded for numbers on iOS; the default font elsewhere. */
export const roundedFont = Platform.select({ ios: 'ui-rounded', default: undefined });
