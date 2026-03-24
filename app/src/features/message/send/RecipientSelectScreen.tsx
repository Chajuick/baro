import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { RootStackParamList } from '@navigation/AppNavigator';
import { colors } from '@shared/constants/colors';
import { getFontSize, spacing, minTouchTarget } from '@shared/constants/typography';
import { useSettingsStore } from '@store/settingsStore';
import { useMessageStore } from '@store/messageStore';
import { useFavoritesStore } from '@store/favoritesStore';
import { ContactService } from '@services/ContactService';
import type { FavoriteContact } from '@shared/types/Contact';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'RecipientSelect'>;

export function RecipientSelectScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const bodySize = getFontSize('body', fontSize);
  const captionSize = getFontSize('caption', fontSize);

  const currentIntent = useMessageStore((s) => s.currentIntent);
  const setIntent = useMessageStore((s) => s.setIntent);
  const favorites = useFavoritesStore((s) => s.favorites);

  const matches = ContactService.matchFavorites(route.params.recipientName, favorites);

  function handleSelect(contact: FavoriteContact) {
    if (!currentIntent) return;
    setIntent({ ...currentIntent, recipientPhone: contact.phoneNumber, recipientName: contact.name });
    navigation.navigate('MessageConfirm');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={[styles.subtitle, { fontSize: bodySize }]}>
          "{route.params.recipientName}"이(가) 여러 명이에요{'\n'}누구한테 보낼까요?
        </Text>

        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleSelect(item)}
              accessible
              accessibilityLabel={`${item.relation} ${item.name}`}
              accessibilityRole="button"
              style={styles.item}
            >
              <View style={styles.avatar}>
                <Text style={[styles.initial, { fontSize: bodySize }]}>
                  {item.name.charAt(0)}
                </Text>
              </View>
              <View>
                <Text style={[styles.name, { fontSize: bodySize }]}>{item.name}</Text>
                <Text style={[styles.relation, { fontSize: captionSize }]}>
                  {item.relation} · {item.phoneNumber}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: spacing.lg },
  subtitle: {
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 30,
    marginBottom: spacing.lg,
  },
  list: { gap: spacing.sm },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.md,
    minHeight: minTouchTarget + 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    color: colors.textOnPrimary,
    fontWeight: 'bold',
  },
  name: {
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  relation: {
    color: colors.textSecondary,
    marginTop: 2,
  },
});
