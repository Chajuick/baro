# 08. AI Integration

## AI 사용 범위

### 사용하는 곳
1. **Intent Parsing**: 음성 텍스트에서 수신자 + 메시지 내용 추출
2. **Message Summarization**: 받은 문자를 쉬운 말로 요약
3. **Reply Draft Generation**: 답장 초안 1~2개 생성
4. **Safety Check**: 모르는 번호 문자 내용 분석 → 보이스피싱/사칭 위험도 판단

### 사용하지 않는 곳
- 전화 발신 결정 (AI가 전화를 직접 걸지 않음)
- SMS 직접 전송 (AI가 전송 버튼 역할 안 함)
- 연락처 추측 (연락처 매칭 실패 시 AI가 임의로 넘겨짚지 않음)
- 사용자 행동 분석 / 데이터 수집

---

## AI 제공자

### LLM: Grok API (xAI) — 기본
- 엔드포인트: `https://api.x.ai/v1/chat/completions`
- 모델: `grok-3-mini` (비용 효율적)
- 인증: API Key (앱 설정에서 입력)

### LLM 대안: Google Gemini API
- 무료 티어: `gemini-2.0-flash`
- 교체 시 `GeminiAIService`로 구현체만 바꾸면 됨 (서비스 레이어 추상화)

### STT: Android 기기 내장
- `@react-native-voice/voice` 라이브러리
- 인터넷 연결 필요 (Google STT 백엔드 사용)
- 비용 없음

### TTS: Android 기기 내장
- `react-native-tts` 라이브러리
- 완전 무료, 오프라인 가능

---

## 프롬프트 설계

### 0. 로컬 룰 필터 (AI 호출 전, 즉시 실행)

코드 레벨에서 처리. AI 호출 없음. 오프라인에서도 동작.

```ts
const DANGER_KEYWORDS = ['계좌', '송금', '인증번호', '클릭하세요', '경찰청', '검찰', '금감원', '환급'];
const SUSPICIOUS_PREFIXES = ['070', '080', '+'];

function localRuleCheck(phoneNumber: string, body: string): 'danger' | 'caution' | 'pass' {
  const hasDangerKeyword = DANGER_KEYWORDS.some((k) => body.includes(k));
  const isSuspiciousNumber = SUSPICIOUS_PREFIXES.some((p) => phoneNumber.startsWith(p));

  if (hasDangerKeyword) return 'danger';
  if (isSuspiciousNumber) return 'caution';
  return 'pass';
}
```

- `danger` → 즉시 경고 표시, LLM 호출 없음
- `caution` → 경고 배너 + LLM 2차 판단
- `pass` + 모르는 번호 → LLM 2차 판단

---

### 1. Safety Check 프롬프트 (보이스피싱 판단)

```
System:
너는 고령자를 보호하는 안전 도우미야.
받은 문자 내용을 분석해서 보이스피싱, 사칭, 스팸 여부를 판단해라.

판단 기준:
- danger: 계좌번호/카드번호 요구, 경찰/검찰/금감원 사칭, 긴급 송금 요청, 링크 클릭 유도 + 개인정보 요구
- caution: 모르는 곳에서 온 광고, 당첨 안내, 불분명한 기관 안내
- safe: 지인으로 추정되는 일반 대화, 명확한 기업 공지

규칙:
- 과도하게 danger로 분류하지 마라. 명확한 위협 패턴이 있을 때만 danger.
- 항상 JSON으로만 응답.
- reason은 어르신이 이해할 수 있는 쉬운 말로.

User:
{smsBody}
```

**응답 형식**:
```json
{
  "riskLevel": "danger",
  "reason": "경찰이라고 하면서 계좌번호를 알려달라고 해요. 이런 문자는 보이스피싱일 가능성이 높아요.",
  "advice": "절대 답장하거나 전화하지 마세요. 아들/딸에게 먼저 보여주세요."
}
```

---

### 2. Intent Parsing 프롬프트

```
System:
너는 고령자 전화·문자 보조 앱의 AI야.
사용자가 말한 내용에서 다음을 추출해라.
- action: "send_message" 또는 "call" 또는 "unknown"
- recipientName: 수신자 이름 (없으면 null)
- messageBody: 보낼 메시지 내용 (없으면 null)
- confidence: 0~1 (확신 정도)

규칙:
- 연락처를 추측하지 마라. 이름이 명확하지 않으면 null.
- confidence 0.7 미만이면 재질문 필요.
- 항상 JSON으로만 응답.

User:
{transcript}
```

**응답 형식**:
```json
{
  "action": "send_message",
  "recipientName": "아들",
  "messageBody": "오늘 저녁 늦는다고 해",
  "confidence": 0.92
}
```

---

### 2. Message Summarization 프롬프트

```
System:
너는 고령자를 위한 문자 해설 도우미야.
받은 문자를 70세 이상 어르신도 쉽게 이해할 수 있도록 풀어서 설명해라.

규칙:
- 한국어로만 답변
- 1~2문장으로 짧게
- 어려운 단어, 줄임말, 영어 풀어서 설명
- "~이에요", "~해요" 체로 친근하게
- 링크, 광고 포함 시 "광고 문자예요" 라고 알려줘

User:
{smsBody}
```

---

### 3. Reply Draft 프롬프트

```
System:
너는 고령자의 문자 답장을 도와주는 AI야.
받은 문자에 대한 자연스럽고 짧은 답장 2개를 제안해라.

규칙:
- 각 답장은 1~2문장
- 자연스러운 구어체 한국어
- 선택지 A, B 두 가지 (긍정/중립 or 짧음/김)
- JSON 형식으로만 응답

User:
받은 문자: {smsBody}
```

**응답 형식**:
```json
{
  "drafts": [
    "알겠어요, 조심해서 와요.",
    "응, 기다릴게요."
  ]
}
```

---

## 에러 처리

| 상황 | 처리 방식 |
|------|---------|
| API 키 없음/만료 | "설정에서 AI 키를 확인해주세요" 안내 |
| 네트워크 없음 | "인터넷이 연결되어 있지 않아요" 안내 |
| confidence < 0.7 | "누구한테, 뭐라고 보낼까요?" 재질문 |
| 파싱 실패 (action: unknown) | 다시 말하기 요청 |
| 요약 실패 | 원문만 표시, 재시도 버튼 |
| 타임아웃 (5초 초과) | 로딩 취소, 다시 시도 안내 |

---

## 보안 고려사항

- API 키는 `AppSettings`에 저장 시 `react-native-encrypted-storage` 사용
- 문자 내용은 AI API로만 전달, 외부 서버에 로깅 안 함
- STT 음성 데이터는 기기 OS에서 처리 (앱이 직접 수집 안 함)
