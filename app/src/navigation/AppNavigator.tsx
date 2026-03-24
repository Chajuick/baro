import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '@shared/constants/colors';

import { HomeScreen } from '@features/home/HomeScreen';
import { VoiceInputScreen } from '@features/message/send/VoiceInputScreen';
import { STTConfirmScreen } from '@features/message/send/STTConfirmScreen';
import { RecipientSelectScreen } from '@features/message/send/RecipientSelectScreen';
import { MessageConfirmScreen } from '@features/message/send/MessageConfirmScreen';

export type RootStackParamList = {
  Home: undefined;
  VoiceInput: undefined;
  STTConfirm: { transcript: string };
  RecipientSelect: { recipientName: string };
  MessageConfirm: undefined;
  MessageList: undefined;
  MessageDetail: { messageId: string };
  Reply: { messageId: string };
  MissedCall: undefined;
  Settings: undefined;
  FavoritesSettings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontSize: 20, fontWeight: 'bold' },
          headerBackTitle: '뒤로',
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="VoiceInput" component={VoiceInputScreen} options={{ title: '문자 보내기' }} />
        <Stack.Screen name="STTConfirm" component={STTConfirmScreen} options={{ title: '이렇게 들렸어요' }} />
        <Stack.Screen name="RecipientSelect" component={RecipientSelectScreen} options={{ title: '누구한테 보낼까요?' }} />
        <Stack.Screen name="MessageConfirm" component={MessageConfirmScreen} options={{ title: '문자 확인' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
