import { useColorScheme } from 'react-native';
import { useSettingsStore } from '../store/settings';

export interface Theme {
  dark: boolean;
  colors: {
    bg: string;
    surface: string;
    surfaceAlt: string;
    elevated: string;
    border: string;
    text: string;
    textMuted: string;
    textFaint: string;
    primary: string;
    primarySoft: string;
    onPrimary: string;
    accent: string;
    success: string;
    warning: string;
    danger: string;
    overlay: string;
    track: string;
  };
  radius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
    pill: number;
  };
  space: (n: number) => number;
  shadow: object;
}

const radius = { sm: 8, md: 12, lg: 18, xl: 26, pill: 999 };
const space = (n: number) => n * 4;

const lightColors = {
  bg: '#F5F6FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF0F7',
  elevated: '#FFFFFF',
  border: '#E3E6EF',
  text: '#141726',
  textMuted: '#5B6076',
  textFaint: '#9298AE',
  primary: '#5B4BFF',
  primarySoft: '#EAE7FF',
  onPrimary: '#FFFFFF',
  accent: '#00C2A8',
  success: '#22B573',
  warning: '#F5A524',
  danger: '#F04438',
  overlay: 'rgba(16,18,32,0.45)',
  track: '#E7E9F2',
};

const darkColors = {
  bg: '#0E1017',
  surface: '#171A24',
  surfaceAlt: '#1E2230',
  elevated: '#1C202C',
  border: '#262B3A',
  text: '#F2F4FA',
  textMuted: '#A2A9BF',
  textFaint: '#6B7189',
  primary: '#7C6BFF',
  primarySoft: '#241F4D',
  onPrimary: '#FFFFFF',
  accent: '#21D0B2',
  success: '#31D08A',
  warning: '#FFB84D',
  danger: '#FF6B5E',
  overlay: 'rgba(0,0,0,0.6)',
  track: '#232838',
};

export const priorityColors = {
  low: { light: '#3B82F6', dark: '#5B9BFF' },
  medium: { light: '#F5A524', dark: '#FFB84D' },
  high: { light: '#F97316', dark: '#FF9040' },
  urgent: { light: '#EF4444', dark: '#FF6B5E' },
} as const;

export const CATEGORY_PALETTE = [
  '#5B4BFF',
  '#00C2A8',
  '#F5A524',
  '#EF4444',
  '#3B82F6',
  '#EC4899',
  '#22B573',
  '#8B5CF6',
  '#F97316',
  '#14B8A6',
];

function build(dark: boolean): Theme {
  return {
    dark,
    colors: dark ? darkColors : lightColors,
    radius,
    space,
    shadow: dark
      ? {
          shadowColor: '#000',
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 6,
        }
      : {
          shadowColor: '#0B1020',
          shadowOpacity: 0.08,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 3,
        },
  };
}

export const lightTheme = build(false);
export const darkTheme = build(true);

/** Resolves the active theme from user setting + system scheme. */
export function useTheme(): Theme {
  const mode = useSettingsStore((s) => s.settings.themeMode);
  const system = useColorScheme();
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  return dark ? darkTheme : lightTheme;
}

export function resolveDark(mode: 'light' | 'dark' | 'system', system: string | null | undefined): boolean {
  return mode === 'system' ? system === 'dark' : mode === 'dark';
}
