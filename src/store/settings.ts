import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Settings, ThemeMode } from '../types';

interface SettingsState {
  settings: Settings;
  setThemeMode: (mode: ThemeMode) => void;
  toggleWeekStart: () => void;
  toggleShowCompleted: () => void;
  hydrate: () => void;
}

const defaultSettings: Settings = {
  themeMode: 'system',
  weekStartsOnSunday: false,
  showCompleted: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      setThemeMode: (mode) =>
        set((s) => ({ settings: { ...s.settings, themeMode: mode } })),
      toggleWeekStart: () =>
        set((s) => ({
          settings: { ...s.settings, weekStartsOnSunday: !s.settings.weekStartsOnSunday },
        })),
      toggleShowCompleted: () =>
        set((s) => ({
          settings: { ...s.settings, showCompleted: !s.settings.showCompleted },
        })),
      hydrate: () => {},
    }),
    {
      name: 'dtt-settings',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ settings: s.settings }),
    }
  )
);
