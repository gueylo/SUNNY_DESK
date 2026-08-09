import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const accents = {
  red: '#B91D1D',
  blue: '#007AFF',
  purple: '#AF52DE',
  orange: '#FF9500',
  green: '#1DB954',
  rose: '#FF2D55'
};

export function ThemeProvider({ children }) {
  const [accentColor, setAccentColor] = useState('orange');

  useEffect(() => {
    // Load from local storage on mount
    const savedAccent = localStorage.getItem('desktopAccentColor');
    if (savedAccent && accents[savedAccent]) {
      setAccentColor(savedAccent);
    }
  }, []);

  useEffect(() => {
    // Apply to CSS variables on change
    const colorHex = accents[accentColor] || accents.orange;
    document.documentElement.style.setProperty('--accent-primary', colorHex);
    // Also save to local storage
    localStorage.setItem('desktopAccentColor', accentColor);
  }, [accentColor]);

  const changeAccent = (colorKey) => {
    if (accents[colorKey]) {
      setAccentColor(colorKey);
    }
  };

  return (
    <ThemeContext.Provider value={{ accentColor, changeAccent, availableAccents: accents }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
