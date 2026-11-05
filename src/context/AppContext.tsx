import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, darkColors, lightColors } from '../theme';

export type TextSize = 'Extra Small' | 'Small' | 'Medium' | 'Large' | 'Extra Large';
export type Bookmark = { id: string; savedAt: number };

type Ctx = {
  ready: boolean;
  dark: boolean;
  c: Colors;
  toggleDark: () => void;
  textSize: TextSize;
  adjustTextSize: (steps: number) => void;
  increaseTextSize: () => void;
  decreaseTextSize: () => void;
  cycleTextSize: () => void;
  fs: (n: number) => number;
  bookmarks: Bookmark[];
  isBookmarked: (id: string) => boolean;
  toggleBookmark: (id: string) => void;
  clearBookmarks: () => void;
};

const KEY = 'nestjs-docs:state:v1';
const SCALE: Record<TextSize, number> = {
  'Extra Small': 0.8,
  Small: 0.9,
  Medium: 1,
  Large: 1.1,
  'Extra Large': 1.2,
};
const ORDER: TextSize[] = ['Extra Small', 'Small', 'Medium', 'Large', 'Extra Large'];

const AppContext = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dark, setDark] = useState(true);
  const [textSize, setTextSize] = useState<TextSize>('Medium');
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const s = JSON.parse(raw);
        if (typeof s.dark === 'boolean') setDark(s.dark);
        if (ORDER.includes(s.textSize)) setTextSize(s.textSize);
        if (Array.isArray(s.bookmarks)) setBookmarks(s.bookmarks);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(KEY, JSON.stringify({ dark, textSize, bookmarks })).catch(() => {});
  }, [ready, dark, textSize, bookmarks]);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarks((prev) =>
      prev.some((b) => b.id === id) ? prev.filter((b) => b.id !== id) : [{ id, savedAt: Date.now() }, ...prev],
    );
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ready,
      dark,
      c: dark ? darkColors : lightColors,
      toggleDark: () => setDark((d) => !d),
      textSize,
      adjustTextSize: (steps: number) =>
        setTextSize((t) =>
          ORDER[Math.max(0, Math.min(ORDER.indexOf(t) + steps, ORDER.length - 1))],
        ),
      increaseTextSize: () =>
        setTextSize((t) => ORDER[Math.min(ORDER.indexOf(t) + 1, ORDER.length - 1)]),
      decreaseTextSize: () =>
        setTextSize((t) => ORDER[Math.max(ORDER.indexOf(t) - 1, 0)]),
      cycleTextSize: () => setTextSize((t) => ORDER[(ORDER.indexOf(t) + 1) % ORDER.length]),
      fs: (n: number) => Math.round(n * SCALE[textSize]),
      bookmarks,
      isBookmarked: (id: string) => bookmarks.some((b) => b.id === id),
      toggleBookmark,
      clearBookmarks: () => setBookmarks([]),
    }),
    [ready, dark, textSize, bookmarks, toggleBookmark],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
