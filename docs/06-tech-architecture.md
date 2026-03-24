# 06. Tech Architecture

## 기술 스택

### 앱 (React Native)
- **언어**: TypeScript (strict)
- **프레임워크**: React Native (Expo 또는 Bare CLI — 네이티브 모듈 필요하므로 Bare 권장)
- **상태 관리**: Zustand (가볍고 단순)
- **네비게이션**: React Navigation v6 (Stack Navigator)
- **폴더 구조**: feature-based

### AI / 외부 서비스
- **STT**: Android 기기 내장 Speech Recognition (`@react-native-voice/voice`) — 무료
  - 대안: Google Cloud Speech-to-Text API (정확도 높지만 유료)
- **LLM**: Grok API (xAI) — intent parsing, 요약, 답장 초안
  - 대안: Google Gemini API (무료 티어 있음)
- **TTS**: Android 기기 내장 TTS (`react-native-tts`) — 무료

### 기기 네이티브 기능
- **전화**: `react-native-phone-call` 또는 Android CallIntent
- **SMS 전송**: Android SMS Intent (앱에서 직접 전송 X, 기기 SMS 앱 활용)
- **SMS 읽기**: `react-native-get-sms-android`
- **주소록**: `react-native-contacts`
- **통화 기록**: Android CallLog ContentProvider

### 로컬 저장소
- **AsyncStorage**: 즐겨찾기 연락처, 긴급 연락처, 앱 설정
- **MMKV** (대안): 더 빠른 Key-Value 저장 (선택)

---

## 서비스 레이어 설계 (확장성 핵심)

MVP는 서버리스이지만, 나중에 백엔드로 이전하기 위해 **서비스 레이어를 완전히 추상화**한다.

```
앱 UI
 └─ Feature Hook (useVoiceMessage 등)
     └─ Service Layer (src/services/)
         ├─ AIService (interface)
         │   ├─ GrokAIService (구현체)
         │   └─ GeminiAIService (구현체, 교체 가능)
         ├─ STTService (interface)
         │   ├─ DeviceSTTService (기기 내장)
         │   └─ GoogleSTTService (나중에 교체)
         ├─ SMSService
         ├─ ContactService
         └─ CallService
```

AI 제공자를 바꾸거나 서버사이드로 이전할 때 UI 코드는 수정 없음.

---

## 폴더 구조

```
src/
├─ features/
│   ├─ home/
│   │   ├─ HomeScreen.tsx
│   │   └─ useHome.ts
│   ├─ call/
│   │   ├─ FavoriteCallCard.tsx
│   │   ├─ CallConfirmModal.tsx
│   │   └─ useCall.ts
│   ├─ message/
│   │   ├─ send/
│   │   │   ├─ VoiceInputScreen.tsx
│   │   │   ├─ MessageConfirmScreen.tsx
│   │   │   └─ useSendMessage.ts
│   │   └─ read/
│   │       ├─ MessageListScreen.tsx
│   │       ├─ MessageDetailScreen.tsx
│   │       └─ useReadMessage.ts
│   ├─ missed-call/
│   └─ settings/
│
├─ services/
│   ├─ ai/
│   │   ├─ AIService.interface.ts
│   │   ├─ GrokAIService.ts
│   │   └─ index.ts  (현재 사용 구현체 export)
│   ├─ stt/
│   │   ├─ STTService.interface.ts
│   │   └─ DeviceSTTService.ts
│   ├─ ContactService.ts
│   ├─ SMSService.ts
│   └─ CallService.ts
│
├─ store/
│   ├─ favoritesStore.ts
│   ├─ settingsStore.ts
│   └─ messageStore.ts
│
├─ shared/
│   ├─ components/
│   │   ├─ BigButton.tsx
│   │   ├─ ContactCard.tsx
│   │   └─ ConfirmModal.tsx
│   ├─ hooks/
│   │   └─ useTTS.ts
│   ├─ constants/
│   │   ├─ colors.ts
│   │   └─ typography.ts
│   └─ types/
│       ├─ Contact.ts
│       ├─ Message.ts
│       └─ Intent.ts
│
└─ navigation/
    └─ AppNavigator.tsx
```

---

## AI 호출 흐름 (MVP)

```
사용자 음성
  → DeviceSTTService.recognize() → transcript: string
  → GrokAIService.parseIntent(transcript) → Intent { recipient, message, confidence }
  → confidence < 0.7? → 재질문
  → confidence >= 0.7? → 확인 화면
  → 확인 → SMSService.send(phoneNumber, message)
```

---

## 권한 목록 (Android)

```
CALL_PHONE          # 전화 걸기
READ_CONTACTS       # 주소록 읽기
READ_CALL_LOG       # 통화 기록 읽기
READ_SMS            # 문자 읽기
RECORD_AUDIO        # 음성 입력
RECEIVE_SMS         # (선택) 새 문자 수신 알림
```

---

## 2차 개발 시 확장 포인트

- `AIService` 구현체를 서버사이드 API 호출로 교체
- `SMSService`를 서버 경유로 교체 (로그 저장 등)
- 보호자 기능: 별도 Guardian 앱 + Firebase 또는 REST API 연동
