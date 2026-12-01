import type { ColorSchemeTokens, ThemeDefinition, ThemeId } from '../types/theme.js';

function makeTheme(
  id: ThemeId,
  name: string,
  primaryLight: string,
  containerLight: string,
  secondaryLight: string,
  primaryDark: string,
  containerDark: string,
  secondaryDark: string,
  darkBg = '#121318',
  darkSurface = '#1A1C23',
  darkSurfaceVar = '#252832',
  lightBg = '#FAF9FD',
  lightSurface = '#FFFFFF',
  lightSurfaceVar = '#ECEEF4',
): ThemeDefinition {
  return {
    id,
    name,
    light: {
      primary: primaryLight,
      onPrimary: '#FFFFFF',
      primaryContainer: containerLight,
      onPrimaryContainer: '#111827',
      secondary: secondaryLight,
      onSecondary: '#FFFFFF',
      background: lightBg,
      onBackground: '#1A1C1E',
      surface: lightSurface,
      onSurface: '#1A1C1E',
      surfaceVariant: lightSurfaceVar,
      onSurfaceVariant: '#44474F',
      outline: '#C4C6D0',
      error: '#BA1A1A',
    },
    dark: {
      primary: primaryDark,
      onPrimary: '#0F172A',
      primaryContainer: containerDark,
      onPrimaryContainer: '#F8FAFC',
      secondary: secondaryDark,
      onSecondary: '#0F172A',
      background: darkBg,
      onBackground: '#E4E2E6',
      surface: darkSurface,
      onSurface: '#E4E2E6',
      surfaceVariant: darkSurfaceVar,
      onSurfaceVariant: '#C4C6D0',
      outline: '#44474F',
      error: '#FFB4AB',
    },
  };
}

export const MIHON_THEMES: Record<ThemeId, ThemeDefinition> = {
  tachiyomi: makeTheme('tachiyomi', 'Tachiyomi', '#2979FF', '#D6E4FF', '#00629E', '#82B1FF', '#004788', '#8ACEFF'),
  midnight_dusk: makeTheme('midnight_dusk', 'Midnight Dusk', '#BB0054', '#FFD9E2', '#7D5260', '#F02475', '#66002E', '#FF80AB', '#16151D', '#1E1C28', '#2A2738'),
  tokyo_night: makeTheme('tokyo_night', 'Tokyo Night', '#2959AA', '#D6E3FF', '#5A4A78', '#7AA2F7', '#2B3B63', '#BB9AF7', '#1A1B26', '#24283B', '#2F3549'),
  nord: makeTheme('nord', 'Nord', '#5E81AC', '#D8E5F5', '#4C566A', '#88C0D0', '#2E3440', '#81A1C1', '#2E3440', '#3B4252', '#434C5E'),
  catppuccin: makeTheme('catppuccin', 'Catppuccin', '#8839EF', '#EAD9FF', '#EA76CB', '#CBA6F7', '#4A2D7A', '#F5C2E7', '#1E1E2E', '#252538', '#313244'),
  lavender: makeTheme('lavender', 'Lavender', '#7B46AF', '#EBD9FF', '#6E5676', '#D0BCFF', '#4F378B', '#CCC2DC', '#141218', '#1D1B20', '#2B2930'),
  green_apple: makeTheme('green_apple', 'Green Apple', '#188140', '#B6F2C5', '#4E6352', '#7ADB8F', '#005324', '#B5CCB9'),
  strawberry: makeTheme('strawberry', 'Strawberry', '#B61E40', '#FFDAD9', '#775657', '#FFB3B4', '#920028', '#E6BDBD'),
  tako: makeTheme('tako', 'Tako', '#66577E', '#ECDCFF', '#F3B375', '#F3B375', '#4D4162', '#D2BCFF', '#21212E', '#2A2A3C', '#36364D'),
  teal_turquoise: makeTheme('teal_turquoise', 'Teal & Turquoise', '#008080', '#9CF1F1', '#00696B', '#40E0D0', '#004F50', '#80CBC4'),
  tidal_wave: makeTheme('tidal_wave', 'Tidal Wave', '#0061A4', '#D1E4FF', '#006874', '#9ECAFF', '#00497D', '#4FD8EB', '#091826', '#102336', '#19324A'),
  yin_yang: makeTheme('yin_yang', 'Yin & Yang', '#000000', '#E2E2E2', '#474747', '#FFFFFF', '#2F2F2F', '#B0B0B0', '#121212', '#1C1C1C', '#2A2A2A'),
  yotsuba: makeTheme('yotsuba', 'Yotsuba', '#AE3200', '#FFDBD0', '#77574B', '#FFB59C', '#852200', '#E7BDB0'),
  monochrome: makeTheme('monochrome', 'Monochrome', '#303030', '#E0E0E0', '#5E5E5E', '#D4D4D4', '#3D3D3D', '#A0A0A0', '#111111', '#1B1B1B', '#282828', '#FAFAFA', '#FFFFFF', '#EBEBEB'),
  monet: makeTheme('monet', 'Monet (Dynamic)', '#3B82F6', '#DBEAFE', '#6366F1', '#93C5FD', '#1E3A8A', '#A5B4FC'),
};

export const THEME_LIST: ThemeDefinition[] = Object.values(MIHON_THEMES);

export function resolveThemeTokens(
  themeId: ThemeId,
  isDark: boolean,
  pureBlackAmoled: boolean,
  monetAccentHex?: string,
): ColorSchemeTokens {
  const def = MIHON_THEMES[themeId] ?? MIHON_THEMES.tachiyomi;
  const base = { ...(isDark ? def.dark : def.light) };

  if (themeId === 'monet' && monetAccentHex && /^#[0-9A-Fa-f]{6}$/.test(monetAccentHex)) {
    base.primary = monetAccentHex;
    base.secondary = monetAccentHex;
  }

  if (isDark && pureBlackAmoled) {
    base.background = '#000000';
    base.surface = '#080808';
    base.surfaceVariant = '#141414';
  }

  return base;
}
