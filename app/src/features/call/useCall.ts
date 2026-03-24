import { useState, useCallback } from 'react';
import { CallService } from '@services/CallService';
import { ActionLogService } from '@services/ActionLogService';
import { useTTS } from '@shared/hooks/useTTS';
import { STRINGS } from '@shared/constants/strings';
import type { FavoriteContact } from '@shared/types/Contact';

export function useCall() {
  const [selectedContact, setSelectedContact] = useState<FavoriteContact | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { speak } = useTTS();

  const initiate = useCallback((contact: FavoriteContact) => {
    setSelectedContact(contact);
    setError(null);
    setModalVisible(true);
    speak(STRINGS.call.confirmTitle(contact.name));
  }, [speak]);

  const confirm = useCallback(async () => {
    if (!selectedContact) return;
    setModalVisible(false);

    try {
      await CallService.call(selectedContact.phoneNumber);
      await ActionLogService.append({
        type: 'call',
        success: true,
        detail: `수신자: ${selectedContact.name}`,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : STRINGS.error.retry;
      setError(msg);
      await ActionLogService.append({
        type: 'call',
        success: false,
        detail: msg,
      });
    }
  }, [selectedContact]);

  const cancel = useCallback(() => {
    setModalVisible(false);
    setSelectedContact(null);
  }, []);

  return {
    selectedContact,
    modalVisible,
    error,
    initiate,
    confirm,
    cancel,
  };
}
