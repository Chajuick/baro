import { Linking, PermissionsAndroid, Platform } from 'react-native';
import type { SMSMessage } from '@shared/types/Message';

// react-native-get-sms-android 별도 설치 필요
// npm install react-native-get-sms-android
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let SmsAndroid: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  SmsAndroid = require('react-native-get-sms-android').default;
} catch {}

export const SMSService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_SMS,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  },

  /** 최근 수신 문자 N개 읽기 */
  async getRecent(limit = 20): Promise<SMSMessage[]> {
    if (!SmsAndroid) return [];

    return new Promise((resolve) => {
      const filter = {
        box: 'inbox',
        maxCount: limit,
      };

      SmsAndroid.list(
        JSON.stringify(filter),
        (fail: string) => {
          console.warn('SMS read failed:', fail);
          resolve([]);
        },
        (_count: number, smsList: string) => {
          try {
            const raw = JSON.parse(smsList) as {
              _id: string;
              address: string;
              body: string;
              date: number;
              read: number;
            }[];
            const messages: SMSMessage[] = raw.map((s) => ({
              id: String(s._id),
              address: s.address,
              body: s.body,
              date: s.date,
              read: s.read === 1,
            }));
            resolve(messages);
          } catch {
            resolve([]);
          }
        },
      );
    });
  },

  /**
   * 문자 전송 — Android SMS Intent 사용
   * 앱이 직접 전송하지 않고 기기 SMS 앱으로 넘겨 사용자가 최종 확인
   */
  async send(phoneNumber: string, body: string): Promise<void> {
    const url = `sms:${phoneNumber}?body=${encodeURIComponent(body)}`;
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      throw new Error('문자 앱을 열 수 없어요');
    }
    await Linking.openURL(url);
  },
};
