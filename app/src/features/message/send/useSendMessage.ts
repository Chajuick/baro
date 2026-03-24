import { useState, useCallback, useRef } from 'react';
import { DeviceSTTService } from '@services/stt/DeviceSTTService';
import { createAIService } from '@services/ai';
import { ContactService } from '@services/ContactService';
import { SMSService } from '@services/SMSService';
import { ActionLogService } from '@services/ActionLogService';
import { useMessageStore } from '@store/messageStore';
import { useSettingsStore } from '@store/settingsStore';
import { useFavoritesStore } from '@store/favoritesStore';
import type { FavoriteContact } from '@shared/types/Contact';
import type { ParsedIntent } from '@shared/types/Intent';

export type SendStep =
  | 'idle'
  | 'recording'
  | 'processing'   // STT → AI 파싱 중
  | 'confirming'   // 최종 전송 확인
  | 'sent';

const sttService = new DeviceSTTService();

export function useSendMessage() {
  const [step, setStep] = useState<SendStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const setIntent = useMessageStore((s) => s.setIntent);
  const currentIntent = useMessageStore((s) => s.currentIntent);
  const aiApiKey = useSettingsStore((s) => s.settings.aiApiKey);
  const favorites = useFavoritesStore((s) => s.favorites);

  const sttTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── 1. STT 시작 ──────────────────────────────────────────
  const startRecording = useCallback(
    (onTranscript: (transcript: string) => void) => {
      setError(null);
      setStep('recording');

      // 15초 자동 종료
      sttTimeoutRef.current = setTimeout(() => {
        sttService.stopListening();
        setStep('idle');
        setError('음성이 인식되지 않았어요. 다시 말씀해주세요.');
      }, 15000);

      sttService.startListening(
        (transcript) => {
          if (sttTimeoutRef.current) clearTimeout(sttTimeoutRef.current);
          setStep('idle');
          onTranscript(transcript);
        },
        (err) => {
          if (sttTimeoutRef.current) clearTimeout(sttTimeoutRef.current);
          setStep('idle');
          setError(err);
          ActionLogService.append({ type: 'stt_fail', success: false, detail: err });
        },
      );
    },
    [],
  );

  const stopRecording = useCallback(() => {
    if (sttTimeoutRef.current) clearTimeout(sttTimeoutRef.current);
    sttService.stopListening();
    setStep('idle');
  }, []);

  // ── 2. AI intent 파싱 (STT 확인 후 호출) ─────────────────
  const parseIntent = useCallback(
    async (transcript: string): Promise<ParsedIntent> => {
      setStep('processing');
      setError(null);

      const ai = createAIService(aiApiKey);

      try {
        const intent = await ai.parseIntent(transcript);
        return intent;
      } catch (e) {
        const msg = '의도 파악에 실패했어요. 다시 말씀해주세요.';
        setError(msg);
        ActionLogService.append({ type: 'ai_error', success: false, detail: msg });
        throw new Error(msg);
      } finally {
        setStep('idle');
      }
    },
    [aiApiKey],
  );

  // ── 3. 연락처 매칭 ────────────────────────────────────────
  const matchContacts = useCallback(
    (recipientName: string): FavoriteContact[] => {
      return ContactService.matchFavorites(recipientName, favorites);
    },
    [favorites],
  );

  // ── 4. intent + 연락처 확정 후 스토어에 저장 ─────────────
  const confirmIntent = useCallback(
    (intent: ParsedIntent, contact: FavoriteContact) => {
      setIntent({ ...intent, recipientPhone: contact.phoneNumber });
      setStep('confirming');
    },
    [setIntent],
  );

  // ── 5. 최종 전송 ──────────────────────────────────────────
  const send = useCallback(async (): Promise<boolean> => {
    if (!currentIntent?.recipientPhone || !currentIntent?.messageBody) return false;

    setIsSending(true);
    try {
      await SMSService.send(currentIntent.recipientPhone, currentIntent.messageBody);
      setStep('sent');
      ActionLogService.append({
        type: 'message_send',
        success: true,
        detail: `수신자: ${currentIntent.recipientName}`,
      });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : '전송에 실패했어요.';
      setError(msg);
      ActionLogService.append({ type: 'message_send', success: false, detail: msg });
      return false;
    } finally {
      setIsSending(false);
    }
  }, [currentIntent]);

  const reset = useCallback(() => {
    setStep('idle');
    setError(null);
    setIntent(null);
    setIsSending(false);
  }, [setIntent]);

  return {
    step,
    error,
    isSending,
    currentIntent,
    startRecording,
    stopRecording,
    parseIntent,
    matchContacts,
    confirmIntent,
    send,
    reset,
  };
}
