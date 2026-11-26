export interface Theme {
  colors: {
    navy: string;
    pageBackground: string;
    surface: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryText: string;
    border: string;
    selected: string;
    success: string;
    warning: string;
    error: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    '2xl': number;
  };
  typography: {
    fontFamily: string[];
    body: number;
    bodyLarge: number;
    caption: number;
    heading: number;
    title: number;
  };
  radii: {
    small: number;
    medium: number;
  };
  touchTargets: {
    minimum: number;
  };
  contentWidth: number;
}

export type ThemeOverrides = {
  [K in keyof Theme]?: K extends 'colors' | 'spacing' | 'typography' | 'radii' | 'touchTargets'
    ? Partial<Theme[K]>
    : Theme[K];
};

export const lightTheme: Theme = {
  colors: {
    navy: '#080541',
    pageBackground: '#eff7ff',
    surface: '#ffffff',
    text: '#080541',
    textMuted: '#60646c',
    primary: '#7770d8',
    primaryText: '#ffffff',
    border: '#89b6ff',
    selected: '#20dce3',
    success: '#c7edb5',
    warning: '#f3e846',
    error: '#b42318',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    '2xl': 32,
  },
  typography: {
    fontFamily: ['Poppins', 'Segoe UI', 'Arial', 'sans-serif'],
    body: 16,
    bodyLarge: 18,
    caption: 13,
    heading: 24,
    title: 32,
  },
  radii: {
    small: 10,
    medium: 12,
  },
  touchTargets: {
    minimum: 48,
  },
  contentWidth: 1428,
};
