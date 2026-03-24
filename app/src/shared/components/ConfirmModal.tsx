import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { useSettingsStore } from '@store/settingsStore';
import { BigButton } from './BigButton';

type Props = {
  visible: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** 전화 걸기 시 1초 딜레이 카운트다운. 0이면 즉시 */
  delaySeconds?: number;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export function ConfirmModal({
  visible,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  delaySeconds = 0,
  onConfirm,
  onCancel,
  danger = false,
}: Props) {
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const titleFontSize = getFontSize('title', fontSize);
  const bodyFontSize = getFontSize('body', fontSize);

  const [countdown, setCountdown] = useState(delaySeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!visible) {
      setCountdown(delaySeconds);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (delaySeconds > 0) {
      setCountdown(delaySeconds);
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            onConfirm();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [visible, delaySeconds, onConfirm]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
      accessibilityViewIsModal
    >
      <TouchableOpacity style={styles.backdrop} onPress={onCancel} activeOpacity={1}>
        <TouchableOpacity style={styles.card} activeOpacity={1}>
          <Text style={[styles.title, { fontSize: titleFontSize }]}>{title}</Text>

          {description ? (
            <Text style={[styles.description, { fontSize: bodyFontSize }]}>{description}</Text>
          ) : null}

          {delaySeconds > 0 && countdown > 0 && (
            <Text style={[styles.countdown, { fontSize: bodyFontSize }]}>
              {countdown}초 후 자동 실행돼요
            </Text>
          )}

          <View style={styles.buttons}>
            <BigButton
              label={cancelLabel}
              onPress={onCancel}
              variant="ghost"
              style={styles.btn}
            />
            <BigButton
              label={delaySeconds > 0 && countdown > 0
                ? `${confirmLabel} (${countdown})`
                : confirmLabel}
              onPress={onConfirm}
              variant={danger ? 'danger' : 'primary'}
              style={styles.btn}
            />
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  countdown: {
    color: colors.primary,
    textAlign: 'center',
    fontWeight: '600',
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  btn: {
    flex: 1,
  },
});
