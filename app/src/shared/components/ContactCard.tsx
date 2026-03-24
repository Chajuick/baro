import React from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  Image,
} from 'react-native';
import { colors } from '@shared/constants/colors';
import { getFontSize } from '@shared/constants/typography';
import { useSettingsStore } from '@store/settingsStore';
import type { FavoriteContact } from '@shared/types/Contact';

type Props = {
  contact: FavoriteContact;
  onPress: (contact: FavoriteContact) => void;
};

export function ContactCard({ contact, onPress }: Props) {
  const fontSize = useSettingsStore((s) => s.settings.fontSize);
  const nameFontSize = getFontSize('button', fontSize);
  const subFontSize = getFontSize('caption', fontSize);

  const initial = contact.name.charAt(0);

  return (
    <TouchableOpacity
      onPress={() => onPress(contact)}
      accessible
      accessibilityLabel={`${contact.relation} ${contact.name}에게 전화`}
      accessibilityRole="button"
      style={styles.card}
      activeOpacity={0.8}
    >
      {contact.avatarUri ? (
        <Image source={{ uri: contact.avatarUri }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.initial}>{initial}</Text>
        </View>
      )}
      <Text style={[styles.name, { fontSize: nameFontSize }]} numberOfLines={1}>
        {contact.name}
      </Text>
      <Text style={[styles.relation, { fontSize: subFontSize }]} numberOfLines={1}>
        {contact.relation}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 140,
    minHeight: 140,
    backgroundColor: colors.surface,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginBottom: 8,
  },
  avatarPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  initial: {
    fontSize: 28,
    color: colors.textOnPrimary,
    fontWeight: 'bold',
  },
  name: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  relation: {
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
});
