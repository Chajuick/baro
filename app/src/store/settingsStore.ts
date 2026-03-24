import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EmergencyContact } from '@shared/types/Contact';

type AppSettings = {
  fontSize: 'normal' | 'large' | 'xlarge';
  ttsVolume: number;
  ttsEnabled: boolean;
  aiProvider: 'grok' | 'gemini';
  aiApiKey: string;
  emergencySkipConfirm: boolean;
};

type SettingsState = {
  settings: AppSettings;
  emergency: EmergencyContact | null;
  updateSettings: (partial: Partial<AppSettings>) => void;
  setEmergency: (contact: EmergencyContact | null) => void;
};

const defaultSettings: AppSettings = {
  fontSize: 'large',
  ttsVolume: 0.8,
  ttsEnabled: true,
  aiProvider: 'grok',
  aiApiKey: '',
  emergencySkipConfirm: false,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      emergency: null,
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),
      setEmergency: (contact) => set({ emergency: contact }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
