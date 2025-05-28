'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>('light');
  const [isThemeLoaded, setIsThemeLoaded] = useState(false); // Flag to indicate if theme is loaded

  // Initialize theme state based on localStorage (client-side only)
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme as Theme);
    }
    setIsThemeLoaded(true);
  }, []);

  // Apply theme to <html> tag when the theme changes using data-theme
  useEffect(() => {
    if (isThemeLoaded) {
      const html = document.querySelector('html');

      // Set the data-theme attribute to the current theme
      html?.setAttribute('data-theme', theme);

      // Store the theme in localStorage when it changes
      localStorage.setItem('theme', theme);
    }
  }, [theme, isThemeLoaded]);

  // Prevent rendering during SSR to avoid hydration mismatch
  if (!isThemeLoaded) {
    return null; // Return nothing during the first render until the theme is loaded
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
