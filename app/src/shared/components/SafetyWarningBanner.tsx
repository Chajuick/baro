import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { useSettingsStore } from '@store/settingsStore';
import type { SafetyCheckResult } from '@services/ai';

type Props = {
  result: SafetyCheckResult;
};

export function SafetyWarningBanner({ result }: Props) {
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const bodyFontSize = getFontSize('body', fontSize);
  const captionFontSize = getFontSize('caption', fontSize);

  if (result.riskLevel === 'safe') return null;

  const isDanger = result.riskLevel === 'danger';

  return (
    <View style={[styles.banner, isDanger ? styles.danger : styles.caution]}>
      <Text style={[styles.icon, { fontSize: bodyFontSize + 4 }]}>
        {isDanger ? '🚨' : '⚠️'}
      </Text>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { fontSize: bodyFontSize }]}>
          {isDanger ? '이 문자는 보이스피싱일 수 있어요' : '모르는 번호예요'}
        </Text>
        {result.reason ? (
          <Text style={[styles.reason, { fontSize: captionFontSize }]}>
            {result.reason}
          </Text>
        ) : null}
        {result.advice ? (
          <Text style={[styles.advice, { fontSize: captionFontSize }]}>
            {result.advice}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  danger: {
    backgroundColor: colors.dangerLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.safetyDanger,
  },
  caution: {
    backgroundColor: colors.warningLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.safetyCaution,
  },
  icon: {
    marginTop: 2,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  reason: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
  advice: {
    color: colors.textPrimary,
    fontWeight: '600',
    lineHeight: 20,
  },
});
