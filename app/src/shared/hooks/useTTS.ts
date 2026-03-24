import { useCallback } from 'react';
import Tts from 'react-native-tts';
import { useSettingsStore } from '@store/settingsStore';

Tts.setDefaultLanguage('ko-KR');

export function useTTS() {
  const ttsEnabled = useSettingsStore((s) => s.settings.ttsEnabled);
  const ttsVolume = useSettingsStore((s) => s.settings.ttsVolume);

  const speak = useCallback(
    (text: string) => {
      if (!ttsEnabled) return;
      Tts.stop();
      Tts.speak(text);
    },
    [ttsEnabled, ttsVolume],
  );

  const stop = useCallback(() => {
    Tts.stop();
  }, []);

  return { speak, stop };
}
