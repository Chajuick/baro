import { Linking, PermissionsAndroid, Platform } from 'react-native';

export const CallService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.CALL_PHONE,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  },

  /** 전화 걸기 — CALL_PHONE 권한 사용 */
  async call(phoneNumber: string): Promise<void> {
    const cleaned = phoneNumber.replace(/[^0-9+]/g, '');
    const url = `tel:${cleaned}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      throw new Error('전화를 걸 수 없어요');
    }
    await Linking.openURL(url);
  },
};
