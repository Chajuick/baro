import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@navigation/AppNavigator';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { STRINGS } from '@shared/constants/strings';
import { BigButton } from '@shared/components/BigButton';
import { OfflineBanner } from '@shared/components/OfflineBanner';
import { useNetworkStatus } from '@shared/hooks/useNetworkStatus';
import { useTTS } from '@shared/hooks/useTTS';
import { useSendMessage } from './useSendMessage';
import { useSettingsStore } from '@store/settingsStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function VoiceInputScreen() {
  const navigation = useNavigation<Nav>();
  const { isOnline } = useNetworkStatus();
  const { speak } = useTTS();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const titleSize = getFontSize('title', fontSize);
  const bodySize = getFontSize('body', fontSize);

  const { step, error, startRecording, stopRecording, reset } = useSendMessage();

  const isRecording = step === 'recording';

  useEffect(() => {
    speak(STRINGS.message.voicePrompt);
    return () => { reset(); };
  }, []);

  function handleMicPress() {
    if (isRecording) {
      stopRecording();
      return;
    }
    startRecording((transcript) => {
      navigation.navigate('STTConfirm', { transcript });
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <OfflineBanner />

      <View style={styles.container}>
        {!isOnline ? (
          <>
            <Text style={[styles.title, { fontSize: titleSize }]}>
              지금은 음성 기능이 안돼요
            </Text>
            <Text style={[styles.subtitle, { fontSize: bodySize }]}>
              인터넷 연결 후 다시 시도해주세요{'\n'}전화 기능은 홈에서 바로 쓸 수 있어요
            </Text>
            <BigButton
              label="홈으로 돌아가기"
              onPress={() => navigation.navigate('Home')}
              style={styles.btn}
            />
          </>
        ) : (
          <>
            <Text style={[styles.title, { fontSize: titleSize }]}>
              {isRecording ? STRINGS.message.recording : STRINGS.message.voicePrompt}
            </Text>

            {/* 마이크 버튼 */}
            <TouchableOpacity
              onPress={handleMicPress}
              accessible
              accessibilityLabel={isRecording ? '녹음 중단' : '녹음 시작'}
              accessibilityRole="button"
              style={[styles.mic, isRecording && styles.micActive]}
              activeOpacity={0.8}
            >
              {isRecording ? (
                <ActivityIndicator size="large" color={colors.textOnPrimary} />
              ) : (
                <Text style={styles.micIcon}>🎙️</Text>
              )}
            </TouchableOpacity>

            <Text style={[styles.hint, { fontSize: bodySize - 2 }]}>
              {isRecording ? '다시 탭하면 멈춰요' : '탭하면 녹음 시작'}
            </Text>

            {error ? (
              <Text style={[styles.error, { fontSize: bodySize - 2 }]}>{error}</Text>
            ) : null}

            {/* 직접 입력 대안 */}
            {!isRecording && (
              <BigButton
                label="직접 입력하기"
                onPress={() => navigation.navigate('STTConfirm', { transcript: '' })}
                variant="ghost"
                style={styles.btn}
              />
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  title: {
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
  },
  mic: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  micActive: {
    backgroundColor: colors.danger,
  },
  micIcon: {
    fontSize: 52,
  },
  hint: {
    color: colors.textSecondary,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
  },
  btn: {
    width: '100%',
    marginTop: spacing.sm,
  },
});
