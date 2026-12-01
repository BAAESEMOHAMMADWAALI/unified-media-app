export type ThemeId =
  | 'tachiyomi'
  | 'midnight_dusk'
  | 'tokyo_night'
  | 'nord'
  | 'catppuccin'
  | 'lavender'
  | 'green_apple'
  | 'strawberry'
  | 'tako'
  | 'teal_turquoise'
  | 'tidal_wave'
  | 'yin_yang'
  | 'yotsuba'
  | 'monochrome'
  | 'monet';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ColorSchemeTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  error: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  light: ColorSchemeTokens;
  dark: ColorSchemeTokens;
}
