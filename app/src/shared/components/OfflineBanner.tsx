import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { useSettingsStore } from '@store/settingsStore';
import { useNetworkStatus } from '@shared/hooks/useNetworkStatus';

export function OfflineBanner() {
  const { isOnline } = useNetworkStatus();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const captionFontSize = getFontSize('caption', fontSize);

  if (isOnline) return null;

  return (
    <View style={styles.banner}>
      <Text style={[styles.text, { fontSize: captionFontSize }]}>
        📵 인터넷 연결 없음 — 전화는 됩니다
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.textSecondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  text: {
    color: colors.textOnPrimary,
    fontWeight: '600',
  },
});
