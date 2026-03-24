import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@navigation/AppNavigator';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing } from '@shared/constants/typography';
import { BigButton } from '@shared/components/BigButton';
import { useTTS } from '@shared/hooks/useTTS';
import { useSendMessage } from './useSendMessage';
import { useSettingsStore } from '@store/settingsStore';
import { useFavoritesStore } from '@store/favoritesStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'STTConfirm'>;

export function STTConfirmScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { speak } = useTTS();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const titleSize = getFontSize('title', fontSize);
  const bodySize = getFontSize('body', fontSize);

  const [editedText, setEditedText] = useState(route.params.transcript);
  const [isEditing, setIsEditing] = useState(route.params.transcript === '');

  const { step, error, parseIntent, matchContacts, confirmIntent } = useSendMessage();
  const favorites = useFavoritesStore((s) => s.favorites);
  const isProcessing = step === 'processing';

  useEffect(() => {
    if (route.params.transcript) {
      speak(`이렇게 들렸어요. ${route.params.transcript}`);
    }
  }, []);

  async function handleConfirm() {
    const text = editedText.trim();
    if (!text) {
      Alert.alert('내용을 입력해주세요');
      return;
    }

    try {
      const intent = await parseIntent(text);

      // confidence 낮거나 action 불명확
      if (intent.action === 'unknown' || intent.confidence < 0.7) {
        Alert.alert(
          '다시 말씀해주세요',
          '누구한테 뭐라고 보낼지 좀 더 명확하게 말씀해주세요.\n예) "아들한테 오늘 늦는다고 문자 보내줘"',
          [{ text: '확인' }],
        );
        return;
      }

      const recipientName = intent.recipientName ?? '';
      const matches = matchContacts(recipientName);

      if (matches.length === 0) {
        Alert.alert(
          '연락처를 찾을 수 없어요',
          `"${recipientName}"을(를) 즐겨찾기에서 찾을 수 없어요. 설정에서 즐겨찾기를 추가해주세요.`,
          [{ text: '확인' }],
        );
        return;
      }

      if (matches.length === 1) {
        // 단일 매칭 → 바로 확인 화면
        confirmIntent(intent, matches[0]);
        navigation.navigate('MessageConfirm');
      } else {
        // 동명이인 → 선택 화면
        // intent를 스토어에 임시 저장 후 이동
        confirmIntent(intent, matches[0]); // 임시로 첫 번째
        navigation.navigate('RecipientSelect', { recipientName });
      }
    } catch {
      // error는 hook에서 관리
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        {route.params.transcript ? (
          <>
            <Text style={[styles.label, { fontSize: bodySize }]}>
              이렇게 들렸어요
            </Text>

            {isEditing ? (
              <TextInput
                value={editedText}
                onChangeText={setEditedText}
                style={[styles.textInput, { fontSize: bodySize }]}
                multiline
                autoFocus
                accessible
                accessibilityLabel="내용 직접 수정"
              />
            ) : (
              <View style={styles.transcriptBox}>
                <Text style={[styles.transcript, { fontSize: bodySize }]}>
                  {editedText}
                </Text>
              </View>
            )}
          </>
        ) : (
          <>
            <Text style={[styles.label, { fontSize: bodySize }]}>
              보낼 내용을 직접 입력해주세요
            </Text>
            <TextInput
              value={editedText}
              onChangeText={setEditedText}
              style={[styles.textInput, { fontSize: bodySize }]}
              placeholder={`예) 아들한테 오늘 늦는다고 문자 보내줘`}
              placeholderTextColor={colors.textDisabled}
              multiline
              autoFocus
              accessible
              accessibilityLabel="문자 내용 입력"
            />
          </>
        )}

        {error ? (
          <Text style={[styles.error, { fontSize: bodySize - 2 }]}>{error}</Text>
        ) : null}

        <View style={styles.buttons}>
          <BigButton
            label="다시 말하기"
            onPress={() => navigation.goBack()}
            variant="ghost"
            style={styles.btn}
          />
          {!isEditing && route.params.transcript ? (
            <BigButton
              label="직접 고치기"
              onPress={() => setIsEditing(true)}
              variant="ghost"
              style={styles.btn}
            />
          ) : null}
          <BigButton
            label="맞아요"
            onPress={handleConfirm}
            loading={isProcessing}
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
    gap: spacing.lg,
    flexGrow: 1,
  },
  label: {
    color: colors.textSecondary,
    fontWeight: '600',
  },
  transcriptBox: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  transcript: {
    color: colors.textPrimary,
    lineHeight: 30,
  },
  textInput: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: colors.primary,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
    lineHeight: 30,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
  },
  buttons: {
    gap: spacing.sm,
    marginTop: 'auto',
  },
  btn: { width: '100%' },
  btnFull: { width: '100%' },
});
