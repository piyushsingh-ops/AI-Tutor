import React, { createContext, useContext, useEffect, useState } from 'react';

export const THEME_OPTIONS = ['dark', 'light', 'nomad'];

const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
  setTheme: () => {},
});

const THEME_STORAGE_KEY = 'ai_tutor_theme';

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (THEME_OPTIONS.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
}

function applyThemeToDocument(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
  root.classList.toggle('nomad', theme === 'nomad');
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = (nextTheme) => {
    setThemeState((prev) => {
      const resolved = typeof nextTheme === 'function' ? nextTheme(prev) : nextTheme;
      if (!THEME_OPTIONS.includes(resolved)) return prev;
      applyThemeToDocument(resolved);
      return resolved;
    });
  };

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => {
      const idx = THEME_OPTIONS.indexOf(prev);
      const next = THEME_OPTIONS[(idx + 1) % THEME_OPTIONS.length];
      applyThemeToDocument(next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
