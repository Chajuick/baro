import { useEffect, useState } from 'react';
import { PermissionsAndroid } from 'react-native';
import { useFavoritesStore } from '@store/favoritesStore';
import { useSettingsStore } from '@store/settingsStore';
import { CallService } from '@services/CallService';
import { useTTS } from '@shared/hooks/useTTS';
import { STRINGS } from '@shared/constants/strings';

export function useHome() {
  const favorites = useFavoritesStore((s) => s.favorites);
  const emergency = useSettingsStore((s) => s.emergency);
  const emergencySkipConfirm = useSettingsStore((s) => s.settings.emergencySkipConfirm);
  const [missedCallCount, setMissedCallCount] = useState(0);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const { speak } = useTTS();

  useEffect(() => {
    requestPermissions();
  }, []);

  async function requestPermissions() {
    await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
      PermissionsAndroid.PERMISSIONS.READ_CALL_LOG,
      PermissionsAndroid.PERMISSIONS.READ_SMS,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ]);
  }

  function handleEmergencyPress() {
    if (!emergency) return;
    if (emergencySkipConfirm) {
      callEmergency();
    } else {
      setEmergencyModalVisible(true);
      speak(STRINGS.call.confirmTitle(emergency.name));
    }
  }

  async function handleEmergencyLongPress() {
    if (!emergency) return;
    speak('긴급 연락합니다');
    await callEmergency();
  }

  async function callEmergency() {
    if (!emergency) return;
    setEmergencyModalVisible(false);
    try {
      await CallService.call(emergency.phoneNumber);
    } catch {}
  }

  return {
    favorites: [...favorites].sort((a, b) => a.order - b.order),
    emergency,
    missedCallCount,
    emergencyModalVisible,
    setEmergencyModalVisible,
    handleEmergencyPress,
    handleEmergencyLongPress,
    callEmergency,
  };
}
