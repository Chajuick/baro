import { PermissionsAndroid, Platform } from 'react-native';
import type { FavoriteContact } from '@shared/types/Contact';

// react-native-contacts 별도 설치 필요
// npm install react-native-contacts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Contacts: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Contacts = require('react-native-contacts').default;
} catch {}

export type DeviceContact = {
  recordID: string;
  displayName: string;
  phoneNumbers: { number: string; label: string }[];
  thumbnailPath?: string;
};

export const ContactService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') return false;
    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
    );
    return result === PermissionsAndroid.RESULTS.GRANTED;
  },

  async getAll(): Promise<DeviceContact[]> {
    if (!Contacts) return [];
    try {
      const contacts = await Contacts.getAll() as DeviceContact[];
      return contacts.filter((c) => c.phoneNumbers.length > 0);
    } catch {
      return [];
    }
  },

  /**
   * 이름 또는 relation으로 즐겨찾기 연락처 매칭
   * - relation 우선 매칭 (예: "아들" → relation이 "아들"인 연락처)
   * - 이름 매칭 (예: "민수" → name에 "민수" 포함)
   * - 복수 결과 반환 → 호출 측에서 동명이인 UI 처리
   */
  matchFavorites(query: string, favorites: FavoriteContact[]): FavoriteContact[] {
    const q = query.trim();

    // 1) relation 완전 일치
    const byRelation = favorites.filter((f) => f.relation === q);
    if (byRelation.length > 0) return byRelation;

    // 2) 이름 포함 검색
    const byName = favorites.filter((f) => f.name.includes(q));
    return byName;
  },
};
