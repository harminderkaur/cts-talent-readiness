import React, { createContext, useContext, type ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { lightTheme, type Theme, type ThemeOverrides } from './tokens';

export function mergeTheme(overrides?: ThemeOverrides): Theme {
  if (!overrides) return lightTheme;

  return {
    ...lightTheme,
    ...overrides,
    colors: { ...lightTheme.colors, ...overrides.colors },
    spacing: { ...lightTheme.spacing, ...overrides.spacing },
    typography: { ...lightTheme.typography, ...overrides.typography },
    radii: { ...lightTheme.radii, ...overrides.radii },
    touchTargets: { ...lightTheme.touchTargets, ...overrides.touchTargets },
  };
}

const ThemeContext = createContext<Theme>(lightTheme);

export interface ThemeProviderProps {
  theme?: ThemeOverrides;
  children: ReactNode;
}

export function ThemeProvider({ theme, children }: ThemeProviderProps) {
  return (
    <SafeAreaProvider>
      <ThemeContext.Provider value={mergeTheme(theme)}>{children}</ThemeContext.Provider>
    </SafeAreaProvider>
  );
}

export function useTheme(): Theme {
  return useContext(ThemeContext);
}
