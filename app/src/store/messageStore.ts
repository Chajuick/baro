import { create } from 'zustand';
import type { SMSMessage } from '@shared/types/Message';
import type { ParsedIntent } from '@shared/types/Intent';

type MessageState = {
  messages: SMSMessage[];
  currentIntent: ParsedIntent | null;
  setMessages: (messages: SMSMessage[]) => void;
  updateMessage: (id: string, partial: Partial<SMSMessage>) => void;
  setIntent: (intent: ParsedIntent | null) => void;
};

export const useMessageStore = create<MessageState>()((set) => ({
  messages: [],
  currentIntent: null,
  setMessages: (messages) => set({ messages }),
  updateMessage: (id, partial) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, ...partial } : m)),
    })),
  setIntent: (intent) => set({ currentIntent: intent }),
}));
