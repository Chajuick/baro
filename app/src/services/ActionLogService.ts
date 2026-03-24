import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'action-logs';
const MAX_LOGS = 10;

export type ActionLogType =
  | 'call'
  | 'message_send'
  | 'stt_fail'
  | 'ai_error'
  | 'message_read';

export type ActionLog = {
  id: string;
  timestamp: number;
  type: ActionLogType;
  success: boolean;
  detail?: string;
};

export const ActionLogService = {
  async append(log: Omit<ActionLog, 'id' | 'timestamp'>): Promise<void> {
    try {
      const existing = await this.getAll();
      const entry: ActionLog = {
        id: Math.random().toString(36).slice(2),
        timestamp: Date.now(),
        ...log,
      };
      const updated = [entry, ...existing].slice(0, MAX_LOGS);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // 로그 실패는 무시
    }
  },

  async getAll(): Promise<ActionLog[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ActionLog[]) : [];
    } catch {
      return [];
    }
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};
