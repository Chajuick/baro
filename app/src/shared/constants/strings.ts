export const STRINGS = {
  call: {
    confirmTitle: (name: string) => `${name}한테 전화 거시겠어요?`,
    confirm: '전화 걸기',
    cancel: '취소',
    noNumber: '전화번호가 없어요',
  },
  message: {
    voicePrompt: '보낼 내용을 말씀해주세요',
    recording: '듣고 있어요...',
    processing: '잠깐만요...',
    confirmTitle: (name: string, body: string) => `${name}한테\n"${body}"\n보낼까요?`,
    send: '보내기',
    retryVoice: '다시 말하기',
    cancel: '취소',
    sent: '문자를 보냈어요',
    listTitle: '받은 문자',
    simplify: '쉬운 말로 설명',
    readAloud: '읽어줘',
    reply: '답장하기',
  },
  missedCall: {
    title: '부재중 전화',
    empty: '부재중 전화가 없어요',
  },
  emergency: {
    buttonLabel: '긴급 연락',
    noContact: '긴급 연락처를 설정해주세요',
  },
  safety: {
    unknownNumber: '모르는 번호예요',
    cautionMessage: '가족에게 먼저 확인해보세요',
    dangerTitle: '이 문자는 보이스피싱일 수 있어요',
    dangerAdvice: '절대 답장하거나 링크를 누르지 마세요',
  },
  error: {
    network: '인터넷 연결을 확인해주세요',
    aiKey: '설정에서 AI 키를 확인해주세요',
    retry: '다시 해볼까요?',
    permissionRequired: '권한이 필요해요',
  },
} as const;
