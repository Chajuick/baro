# 11. Task Breakdown

## 구현 순서 원칙

- 기능 단위로 작게 쪼갬
- 각 태스크는 Claude에게 독립적으로 맡길 수 있는 크기
- 의존성 있는 태스크는 선행 태스크 완료 후 진행

---

## Phase 0: 프로젝트 초기화

| ID | 작업 | 산출물 |
|----|------|--------|
| T001 | React Native (Bare) + TypeScript 프로젝트 초기화 | package.json, tsconfig |
| T002 | 폴더 구조 생성 (features, services, store, shared, navigation) | 디렉토리 트리 |
| T003 | 디자인 토큰 설정 (colors, typography, spacing) | `shared/constants/` |
| T004 | React Navigation 기본 Stack 설정 | AppNavigator.tsx |
| T005 | Zustand 스토어 기본 설정 (favoritesStore, settingsStore) | store/ |

---

## Phase 1: 서비스 레이어

| ID | 작업 | 산출물 |
|----|------|--------|
| T010 | AIService 인터페이스 정의 | `services/ai/AIService.interface.ts` |
| T011 | GrokAIService 구현 (intent parsing) | `services/ai/GrokAIService.ts` |
| T012 | GrokAIService 구현 (summarization, reply draft) | GrokAIService.ts 확장 |
| T013 | DeviceSTTService 구현 | `services/stt/DeviceSTTService.ts` |
| T014 | ContactService 구현 (기기 주소록 읽기) | `services/ContactService.ts` |
| T015 | SMSService 구현 (읽기 + Intent 전송) | `services/SMSService.ts` |
| T016 | CallService 구현 (CallIntent) | `services/CallService.ts` |

---

## Phase 2: 공통 컴포넌트

| ID | 작업 | 산출물 |
|----|------|--------|
| T020 | BigButton 컴포넌트 (큰 버튼, 접근성) | `shared/components/BigButton.tsx` |
| T021 | ContactCard 컴포넌트 (즐겨찾기 카드) | `shared/components/ContactCard.tsx` |
| T022 | ConfirmModal 컴포넌트 (확인/취소) | `shared/components/ConfirmModal.tsx` |
| T023 | useTTS 훅 (TTS 안내 공통 훅) | `shared/hooks/useTTS.ts` |

---

## Phase 3: 핵심 기능 구현

| ID | 작업 | 산출물 |
|----|------|--------|
| T030 | 홈 화면 레이아웃 | `features/home/HomeScreen.tsx` |
| T031 | 즐겨찾기 전화 걸기 (카드 → 확인 → 전화) | `features/call/` |
| T032 | 음성 입력 화면 | `features/message/send/VoiceInputScreen.tsx` |
| T032a | STT 중간 확인 화면 ("이렇게 들렸어요") | `features/message/send/STTConfirmScreen.tsx` |
| T033 | 문자 전송 확인 화면 + 완료 후 재표시 | `features/message/send/MessageConfirmScreen.tsx` |
| T033a | 동명이인 선택 UI | `features/message/send/RecipientSelectScreen.tsx` |
| T034 | useSendMessage 훅 (STT → 중간확인 → 매칭 → AI → 확인) | `features/message/send/useSendMessage.ts` |
| T035 | 문자 목록 화면 | `features/message/read/MessageListScreen.tsx` |
| T036 | 문자 상세 + 요약 화면 | `features/message/read/MessageDetailScreen.tsx` |
| T036a | 안전 경고 UI 컴포넌트 (SafetyWarningBanner) | `shared/components/SafetyWarningBanner.tsx` |
| T036b | SafetyCheckService 구현 (로컬 룰 필터 + LLM 분석) | `services/SafetyCheckService.ts` |
| T037 | 부재중 전화 목록 화면 | `features/missed-call/` |
| T038 | 긴급 연락 버튼 + 동작 | HomeScreen에 통합 |
| T039 | 답장 초안 생성 화면 | `features/message/read/ReplyScreen.tsx` |

---

## Phase 4: 설정 화면

| ID | 작업 | 산출물 |
|----|------|--------|
| T040 | 설정 화면 레이아웃 | `features/settings/SettingsScreen.tsx` |
| T041 | 즐겨찾기 연락처 등록/삭제 | `features/settings/FavoritesSettingScreen.tsx` |
| T042 | 긴급 연락처 설정 | 설정 화면 내 |
| T043 | 글씨 크기 / TTS 설정 | 설정 화면 내 |
| T044 | AI API 키 입력 (암호화 저장) | 설정 화면 내 고급 섹션 |

---

## Phase 5: 마무리

| ID | 작업 | 산출물 |
|----|------|--------|
| T050 | Android 권한 요청 흐름 처리 | PermissionService |
| T051 | 에러 상태 전체 점검 | 각 화면 에러 UI |
| T052 | 자동 TTS 안내 전 화면 적용 (문자 수신, 위험 감지 포함) | useTTS 훅 연결 |
| T053 | 오프라인 감지 + graceful 비활성화 | `shared/hooks/useNetworkStatus.ts` |
| T054 | 액션 로그 서비스 | `services/ActionLogService.ts` |
| T055 | 접근성 검토 (버튼 크기, 대비, 라벨) | 전 화면 |
| T056 | APK 빌드 + 실기기 테스트 | .apk 파일 |

---

## Claude에게 태스크 맡기는 방법

각 태스크를 맡길 때 다음 형식으로:

```
docs/06-tech-architecture.md, docs/12-coding-conventions.md 기준으로
T031 즐겨찾기 전화 걸기를 구현해라.

범위:
- features/call/FavoriteCallCard.tsx
- features/call/CallConfirmModal.tsx
- features/call/useCall.ts

조건:
- BigButton, ConfirmModal 공통 컴포넌트 사용
- CallService.call(phoneNumber) 호출
- TTS: "전화 거시겠어요?"
- 확인 / 취소 두 버튼
```
