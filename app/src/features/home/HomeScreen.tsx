import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@navigation/AppNavigator';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing, minTouchTarget } from '@shared/constants/typography';
import { STRINGS } from '@shared/constants/strings';
import { ContactCard } from '@shared/components/ContactCard';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { OfflineBanner } from '@shared/components/OfflineBanner';
import { BigButton } from '@shared/components/BigButton';
import { useHome } from './useHome';
import { useCall } from '@features/call/useCall';
import { useSettingsStore } from '@store/settingsStore';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const titleSize = getFontSize('title', fontSize);
  const bodySize = getFontSize('body', fontSize);
  const captionSize = getFontSize('caption', fontSize);

  const {
    favorites,
    emergency,
    missedCallCount,
    emergencyModalVisible,
    setEmergencyModalVisible,
    handleEmergencyPress,
    handleEmergencyLongPress,
    callEmergency,
  } = useHome();

  const { selectedContact, modalVisible, initiate, confirm, cancel } = useCall();

  return (
    <SafeAreaView style={styles.safe}>
      <OfflineBanner />

      {/* 상단 헤더 */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { fontSize: titleSize }]}>
          안녕하세요 👋
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          accessible
          accessibilityLabel="설정"
          accessibilityRole="button"
          style={styles.settingsBtn}
        >
          <Text style={{ fontSize: bodySize }}>⚙️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 즐겨찾기 연락처 */}
        <Text style={[styles.sectionLabel, { fontSize: captionSize }]}>
          자주 전화하는 분
        </Text>

        {favorites.length === 0 ? (
          <TouchableOpacity
            style={styles.emptyCard}
            onPress={() => navigation.navigate('FavoritesSettings')}
            accessible
            accessibilityLabel="즐겨찾기 추가하기"
            accessibilityRole="button"
          >
            <Text style={[styles.emptyText, { fontSize: bodySize }]}>
              + 자주 전화하는 분을 추가해보세요
            </Text>
          </TouchableOpacity>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.favoritesRow}
          >
            {favorites.map((contact) => (
              <ContactCard
                key={contact.id}
                contact={contact}
                onPress={initiate}
              />
            ))}
          </ScrollView>
        )}

        {/* 주요 액션 버튼 3개 */}
        <View style={styles.actions}>
          <BigButton
            label="📝  문자 보내기"
            onPress={() => navigation.navigate('VoiceInput')}
            style={styles.actionBtn}
          />
          <BigButton
            label="📨  문자 읽기"
            onPress={() => navigation.navigate('MessageList')}
            style={styles.actionBtn}
          />
          <BigButton
            label={
              missedCallCount > 0
                ? `📞  부재중 전화 (${missedCallCount})`
                : '📞  부재중 전화'
            }
            onPress={() => navigation.navigate('MissedCall')}
            variant={missedCallCount > 0 ? 'danger' : 'primary'}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>

      {/* 긴급 연락 버튼 (하단 고정) */}
      <Pressable
        onPress={handleEmergencyPress}
        onLongPress={handleEmergencyLongPress}
        delayLongPress={1500}
        accessible
        accessibilityLabel="긴급 연락 — 길게 누르면 바로 전화"
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.emergencyBtn,
          pressed && styles.emergencyBtnPressed,
        ]}
      >
        <Text style={[styles.emergencyText, { fontSize: bodySize }]}>
          🆘 {STRINGS.emergency.buttonLabel}
        </Text>
        {emergency ? (
          <Text style={[styles.emergencyName, { fontSize: captionSize }]}>
            {emergency.name} | 길게 누르면 바로 전화
          </Text>
        ) : (
          <Text style={[styles.emergencyName, { fontSize: captionSize }]}>
            탭해서 긴급 연락처 설정
          </Text>
        )}
      </Pressable>

      {/* 즐겨찾기 전화 확인 모달 */}
      <ConfirmModal
        visible={modalVisible}
        title={selectedContact ? STRINGS.call.confirmTitle(selectedContact.name) : ''}
        description={selectedContact?.phoneNumber}
        confirmLabel={STRINGS.call.confirm}
        cancelLabel={STRINGS.call.cancel}
        delaySeconds={1}
        onConfirm={confirm}
        onCancel={cancel}
      />

      {/* 긴급 연락 확인 모달 */}
      <ConfirmModal
        visible={emergencyModalVisible}
        title={emergency ? STRINGS.call.confirmTitle(emergency.name) : ''}
        description={emergency?.phoneNumber}
        confirmLabel={STRINGS.call.confirm}
        cancelLabel={STRINGS.call.cancel}
        onConfirm={callEmergency}
        onCancel={() => setEmergencyModalVisible(false)}
        danger
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
  },
  greeting: {
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  settingsBtn: {
    padding: spacing.sm,
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  favoritesRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  actionBtn: {
    width: '100%',
  },
  emergencyBtn: {
    backgroundColor: colors.danger,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  emergencyBtnPressed: {
    opacity: 0.8,
  },
  emergencyText: {
    color: colors.textOnPrimary,
    fontWeight: 'bold',
  },
  emergencyName: {
    color: 'rgba(255,255,255,0.85)',
  },
});
