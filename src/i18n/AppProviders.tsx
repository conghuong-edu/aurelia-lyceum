'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import vi from './dictionaries/vi.json';
import en from './dictionaries/en.json';

export type Locale = 'vi' | 'en';
export type RenderMode = '3d' | '2d';
export type WeatherMode =
  | 'mediterranean_dawn'
  | 'golden_antiquity'
  | 'aegean_dusk'
  | 'philosopher_night'
  | 'temple_mist';

export const WEATHER_MODES: WeatherMode[] = [
  'mediterranean_dawn',
  'golden_antiquity',
  'aegean_dusk',
  'philosopher_night',
  'temple_mist',
];

const dictionaries: Record<Locale, Record<string, Record<string, string>>> = { vi, en };

interface AppContextValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  toggleLocale: () => void;
  renderMode: RenderMode;
  setRenderMode: (m: RenderMode) => void;
  toggleRenderMode: () => void;
  weather: WeatherMode;
  setWeather: (w: WeatherMode) => void;
  cycleWeather: () => void;
  t: (pathKey: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('vi');
  const [renderMode, setRenderModeState] = useState<RenderMode>('3d');
  const [weather, setWeatherState] = useState<WeatherMode>('aegean_dusk');

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_locale', l);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => {
      const next: Locale = prev === 'vi' ? 'en' : 'vi';
      if (typeof window !== 'undefined') window.localStorage.setItem('al_locale', next);
      return next;
    });
  }, []);

  const setRenderMode = useCallback((m: RenderMode) => {
    setRenderModeState(m);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_render', m);
  }, []);

  const toggleRenderMode = useCallback(() => {
    setRenderModeState((prev) => {
      const next: RenderMode = prev === '3d' ? '2d' : '3d';
      if (typeof window !== 'undefined') window.localStorage.setItem('al_render', next);
      return next;
    });
  }, []);

  const setWeather = useCallback((w: WeatherMode) => {
    setWeatherState(w);
    if (typeof window !== 'undefined') window.localStorage.setItem('al_weather', w);
  }, []);

  const cycleWeather = useCallback(() => {
    setWeatherState((prev) => {
      const idx = WEATHER_MODES.indexOf(prev);
      const next = WEATHER_MODES[(idx + 1) % WEATHER_MODES.length];
      if (typeof window !== 'undefined') window.localStorage.setItem('al_weather', next);
      return next;
    });
  }, []);

  const t = useCallback(
    (pathKey: string): string => {
      const [domain, key] = pathKey.split('.');
      return dictionaries[locale]?.[domain]?.[key] ?? pathKey;
    },
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      renderMode,
      setRenderMode,
      toggleRenderMode,
      weather,
      setWeather,
      cycleWeather,
      t,
    }),
    [locale, setLocale, toggleLocale, renderMode, setRenderMode, toggleRenderMode, weather, setWeather, cycleWeather, t]
  );

  return (
    <AppContext.Provider value={value}>
      <div data-weather={weather} className="min-h-screen bg-[#0B1320] text-[#F1ECE1] transition-colors duration-500">
        {children}
      </div>
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProviders');
  return ctx;
}
