# 12. Coding Conventions

## TypeScript

- `strict: true` 필수
- `any` 사용 금지. 불가피한 경우 `// eslint-disable-next-line @typescript-eslint/no-explicit-any` + 주석 설명
- 모든 함수 파라미터와 반환 타입 명시
- `interface` 보다 `type` 선호 (단, 서비스 인터페이스는 `interface` 사용)

---

## 파일/폴더 명명

| 대상 | 규칙 | 예시 |
|------|------|------|
| 컴포넌트 파일 | PascalCase | `BigButton.tsx` |
| 훅 파일 | camelCase, `use` 접두사 | `useSendMessage.ts` |
| 서비스 파일 | PascalCase + Service | `GrokAIService.ts` |
| 스토어 파일 | camelCase + Store | `favoritesStore.ts` |
| 타입 파일 | PascalCase | `Contact.ts` |
| 상수 파일 | camelCase | `colors.ts` |

---

## 컴포넌트 구조

```tsx
// 1. 타입 정의
type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

// 2. 컴포넌트 (프레젠테이션, 로직 없음)
export function BigButton({ label, onPress, disabled = false }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      accessible={true}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

// 3. 스타일
const styles = StyleSheet.create({ ... });
```

**규칙**:
- 컴포넌트는 프레젠테이션만. 비즈니스 로직은 훅으로 분리
- 모든 인터랙티브 요소에 `accessibilityLabel`, `accessibilityRole` 필수
- `StyleSheet.create` 사용 (인라인 스타일 금지)

---

## 훅 구조

```ts
// useSendMessage.ts
export function useSendMessage() {
  const [state, setState] = useState<'idle' | 'recording' | 'processing' | 'confirming'>('idle');
  const [intent, setIntent] = useState<ParsedIntent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startRecording = async () => { ... };
  const confirm = async () => { ... };
  const cancel = () => { ... };

  return { state, intent, error, startRecording, confirm, cancel };
}
```

**규칙**:
- 훅은 단일 기능/플로우에 집중
- 상태값은 명확한 유니온 타입으로 (`'idle' | 'loading' | 'error'`)
- 훅이 스토어에 직접 접근 가능, 컴포넌트는 훅을 통해서만

---

## 서비스 레이어

```ts
// AIService.interface.ts
export interface AIService {
  parseIntent(transcript: string): Promise<ParsedIntent>;
  summarize(text: string): Promise<string>;
  generateReplyDrafts(originalMessage: string): Promise<string[]>;
}
```

```ts
// GrokAIService.ts
export class GrokAIService implements AIService {
  constructor(private apiKey: string) {}

  async parseIntent(transcript: string): Promise<ParsedIntent> { ... }
}
```

**규칙**:
- 서비스는 반드시 인터페이스를 구현
- `index.ts`에서 현재 사용 구현체 export (교체 용이)
- 서비스는 UI 상태에 의존하지 않음

---

## UI 텍스트

- 모든 사용자 노출 텍스트는 상수로 분리

```ts
// shared/constants/strings.ts
export const STRINGS = {
  call: {
    confirmTitle: (name: string) => `${name}한테 전화 거시겠어요?`,
    confirm: '전화 걸기',
    cancel: '취소',
  },
  message: {
    voicePrompt: '보낼 내용을 말씀해주세요',
    sendConfirm: (name: string, body: string) => `${name}한테 "${body}" 보낼까요?`,
  },
} as const;
```

---

## 에러 처리

- 모든 async 함수는 `try/catch` 필수
- 에러는 훅 레벨에서 잡아서 `error: string | null` 상태로 UI에 전달
- 사용자에게는 기술적 에러 메시지 노출 금지. 단순 안내문으로 변환

```ts
// 금지
setError(err.message); // "Network request failed at..."

// 권장
setError('인터넷 연결을 확인해주세요.');
```

---

## 접근성 필수 사항

- 모든 버튼: `accessibilityLabel`, `accessibilityRole="button"`
- 모든 이미지: `accessibilityLabel` 또는 `accessible={false}` (장식용)
- 입력 필드: `accessibilityLabel`, `accessibilityHint`
- 중요 상태 변경: `AccessibilityInfo.announceForAccessibility()` 호출

---

## Import 순서

```ts
// 1. React/React Native
import React, { useState } from 'react';
import { View, Text } from 'react-native';

// 2. 외부 라이브러리
import { useNavigation } from '@react-navigation/native';

// 3. 내부 (절대경로 alias 사용)
import { BigButton } from '@shared/components/BigButton';
import { useCall } from '@features/call/useCall';

// 4. 상대경로
import { styles } from './styles';
```

---

## 절대경로 Alias (tsconfig.json)

```json
{
  "compilerOptions": {
    "paths": {
      "@features/*": ["src/features/*"],
      "@services/*": ["src/services/*"],
      "@store/*": ["src/store/*"],
      "@shared/*": ["src/shared/*"],
      "@navigation/*": ["src/navigation/*"]
    }
  }
}
```
