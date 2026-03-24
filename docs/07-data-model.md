# 07. Data Model

## 저장 위치

모든 데이터는 **기기 로컬 저장소 (AsyncStorage)** 에 저장한다.
서버 없음 (MVP 기준).

---

## 엔티티

### FavoriteContact

즐겨찾기에 등록된 연락처. 기기 주소록에서 선택해 저장.

```ts
type FavoriteContact = {
  id: string;              // UUID (앱 내부 ID)
  deviceContactId: string; // 기기 주소록 ID
  name: string;
  phoneNumber: string;
  relation: string;        // "아들", "딸", "친구" 등 사용자 입력
  avatarUri?: string;      // 기기 주소록 사진 URI
  order: number;           // 홈 화면 표시 순서
};
```

---

### EmergencyContact

긴급 연락처. 1명만 저장.

```ts
type EmergencyContact = {
  deviceContactId: string;
  name: string;
  phoneNumber: string;
};
```

---

### ParsedIntent

LLM이 파싱한 음성 명령 결과. 화면 이동 간 상태 전달용 (영구 저장 안 함).

```ts
type ParsedIntent = {
  action: 'call' | 'send_message' | 'unknown';
  recipientName?: string;   // "아들", "민수" 등 추출된 이름
  recipientPhone?: string;  // 주소록 매칭 후 채워짐
  messageBody?: string;     // 문자 내용
  confidence: number;       // 0~1
  rawTranscript: string;    // STT 원문
};
```

---

### SMSMessage

기기 SMS를 읽어서 앱 UI에 표시할 때 사용하는 모델. 기기 DB에서 읽어옴.

```ts
type SMSMessage = {
  id: string;
  address: string;         // 발신 번호
  senderName?: string;     // 주소록 매칭 결과
  body: string;
  date: number;            // timestamp
  read: boolean;
  simplifiedBody?: string; // LLM 요약 결과 (요청 후 캐싱)
};
```

---

### AppSettings

앱 전체 설정. AsyncStorage에 단일 키로 저장.

```ts
type AppSettings = {
  fontSize: 'normal' | 'large' | 'xlarge';
  ttsVolume: number;       // 0~1
  ttsEnabled: boolean;
  aiProvider: 'grok' | 'gemini'; // 나중에 교체 가능
  aiApiKey: string;        // 암호화 저장 권장
  emergencySkipConfirm: boolean; // 긴급 연락 시 확인 생략 여부
};
```

---

### ActionLog

최근 10개 행동 로컬 저장. 기기 밖으로 전송 안 함.

```ts
type ActionLog = {
  id: string;
  timestamp: number;
  type: 'call' | 'message_send' | 'stt_fail' | 'ai_error' | 'message_read';
  success: boolean;
  detail?: string; // 예: "수신자: 아들", "오류: network timeout"
};
```

---

## 상태 관리 (Zustand Store)

### favoritesStore

```ts
{
  favorites: FavoriteContact[];
  addFavorite: (contact: FavoriteContact) => void;
  removeFavorite: (id: string) => void;
  reorder: (ids: string[]) => void;
}
```

### settingsStore

```ts
{
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => void;
  emergency: EmergencyContact | null;
  setEmergency: (contact: EmergencyContact | null) => void;
}
```

### messageStore (세션 내 캐시)

```ts
{
  messages: SMSMessage[];
  loadMessages: () => Promise<void>;
  getSummary: (id: string) => Promise<string>;
  currentIntent: ParsedIntent | null;
  setIntent: (intent: ParsedIntent | null) => void;
}
```

---

## 데이터 흐름 요약

```
기기 주소록 (READ_CONTACTS)
  → ContactService.getContacts()
  → 설정 화면에서 선택
  → favoritesStore에 저장 (AsyncStorage)

기기 SMS (READ_SMS)
  → SMSService.getRecent()
  → messageStore에 캐시
  → UI 표시

음성 입력
  → STTService → transcript
  → AIService.parseIntent() → ParsedIntent
  → messageStore.currentIntent (임시)
  → 확인 후 SMSService.send()
  → currentIntent 초기화
```
