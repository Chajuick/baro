import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@navigation/AppNavigator';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { STRINGS } from '@shared/constants/strings';
import { BigButton } from '@shared/components/BigButton';
import { useTTS } from '@shared/hooks/useTTS';
import { useSendMessage } from './useSendMessage';
import { useSettingsStore } from '@store/settingsStore';
import { useMessageStore } from '@store/messageStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;

type ScreenState = 'confirm' | 'sent';

export function MessageConfirmScreen() {
  const navigation = useNavigation<Nav>();
  const { speak } = useTTS();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const titleSize = getFontSize('title', fontSize);
  const bodySize = getFontSize('body', fontSize);
  const captionSize = getFontSize('caption', fontSize);

  const currentIntent = useMessageStore((s) => s.currentIntent);
  const { isSending, send, reset } = useSendMessage();
  const [screenState, setScreenState] = useState<ScreenState>('confirm');

  useEffect(() => {
    if (currentIntent?.recipientName && currentIntent?.messageBody) {
      speak(
        STRINGS.message.confirmTitle(
          currentIntent.recipientName,
          currentIntent.messageBody,
        ).replace(/\n/g, ' '),
      );
    }
  }, []);

  async function handleSend() {
    const ok = await send();
    if (ok) {
      setScreenState('sent');
      speak(STRINGS.message.sent);
    }
  }

  function handleDone() {
    reset();
    navigation.navigate('Home');
  }

  if (!currentIntent) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={{ fontSize: bodySize, color: colors.textSecondary }}>
            정보가 없어요. 처음부터 다시 시도해주세요.
          </Text>
          <BigButton label="홈으로" onPress={() => navigation.navigate('Home')} style={styles.btn} />
        </View>
      </SafeAreaView>
    );
  }

  // ── 전송 완료 화면 ─────────────────────────────────────────
  if (screenState === 'sent') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={[styles.sentIcon]}>✅</Text>
          <Text style={[styles.sentTitle, { fontSize: titleSize }]}>
            문자를 보냈어요
          </Text>
          <Text style={[styles.sentLabel, { fontSize: captionSize }]}>
            방금 보낸 문자
          </Text>
          <View style={styles.sentBox}>
            <Text style={[styles.sentRecipient, { fontSize: bodySize }]}>
              받는 사람: {currentIntent.recipientName}
            </Text>
            <Text style={[styles.sentBody, { fontSize: bodySize }]}>
              {currentIntent.messageBody}
            </Text>
          </View>
          <BigButton label="홈으로" onPress={handleDone} style={styles.btn} />
        </View>
      </SafeAreaView>
    );
  }

  // ── 전송 전 확인 화면 ──────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.label, { fontSize: captionSize }]}>
          이렇게 보낼까요?
        </Text>

        <View style={styles.card}>
          <Text style={[styles.cardLabel, { fontSize: captionSize }]}>받는 사람</Text>
          <Text style={[styles.cardValue, { fontSize: bodySize + 2 }]}>
            {currentIntent.recipientName}
          </Text>
          <Text style={[styles.cardPhone, { fontSize: captionSize }]}>
            {currentIntent.recipientPhone}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={[styles.cardLabel, { fontSize: captionSize }]}>보낼 내용</Text>
          <Text style={[styles.cardValue, { fontSize: bodySize }]}>
            {currentIntent.messageBody}
          </Text>
        </View>

        <View style={styles.buttons}>
          <BigButton
            label={STRINGS.message.retryVoice}
            onPress={() => {
              reset();
              navigation.navigate('VoiceInput');
            }}
            variant="ghost"
            style={styles.btn}
          />
          <BigButton
            label={STRINGS.message.cancel}
            onPress={() => {
              reset();
              navigation.navigate('Home');
            }}
            variant="ghost"
            style={styles.btn}
          />
          <BigButton
            label={STRINGS.message.send}
            onPress={handleSend}
            loading={isSending}
            style={styles.btnFull}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  label: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.md,
    gap: 6,
    elevation: 1,
  },
  cardLabel: {
    color: colors.textSecondary,
  },
  cardValue: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    lineHeight: 30,
  },
  cardPhone: {
    color: colors.textSecondary,
  },
  buttons: {
    gap: spacing.sm,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  btn: { width: '100%' },
  btnFull: { width: '100%' },
  // 전송 완료
  sentIcon: { fontSize: 64, textAlign: 'center' },
  sentTitle: {
    fontWeight: 'bold',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  sentLabel: {
    color: colors.textSecondary,
  },
  sentBox: {
    backgroundColor: colors.successLight,
    borderRadius: 14,
    padding: spacing.md,
    width: '100%',
    gap: 8,
  },
  sentRecipient: {
    color: colors.textSecondary,
  },
  sentBody: {
    color: colors.textPrimary,
    fontWeight: '600',
    lineHeight: 28,
  },
});
