import type { SafetyCheckResult } from './ai';

// 문서 08-ai-integration.md 기준 로컬 룰 필터
const DANGER_KEYWORDS = [
  '계좌번호', '계좌', '송금', '이체', '인증번호',
  '경찰청', '검찰', '금감원', '금융감독원',
  '클릭하세요', '눌러주세요', '링크',
];

const CAUTION_PREFIXES = ['070', '080'];
const OVERSEAS_PREFIX = '+';

function localRuleCheck(
  phoneNumber: string,
  body: string,
): 'danger' | 'caution' | 'pass' {
  const hasDangerKeyword = DANGER_KEYWORDS.some((k) => body.includes(k));
  if (hasDangerKeyword) return 'danger';

  const isCautionNumber =
    CAUTION_PREFIXES.some((p) => phoneNumber.startsWith(p)) ||
    phoneNumber.startsWith(OVERSEAS_PREFIX);
  if (isCautionNumber) return 'caution';

  return 'pass';
}

type CheckInput = {
  phoneNumber: string;
  body: string;
  isUnknown: boolean; // 주소록에 없는 번호 여부
};

/**
 * 안전 경고 판단 — 2단계
 * 1. 로컬 룰 필터 (즉시, 오프라인 가능)
 * 2. LLM 분석 (룰 통과 + 모르는 번호일 때)
 */
export async function checkMessageSafety(
  input: CheckInput,
  aiCheckSafety: (phoneNumber: string, body: string) => Promise<SafetyCheckResult>,
): Promise<SafetyCheckResult> {
  const { phoneNumber, body, isUnknown } = input;

  // 1단계: 로컬 룰
  const ruleResult = localRuleCheck(phoneNumber, body);

  if (ruleResult === 'danger') {
    return {
      riskLevel: 'danger',
      reason: '계좌번호 요구나 기관 사칭 문구가 포함되어 있어요',
      advice: '절대 답장하거나 링크를 누르지 마세요. 가족에게 먼저 보여주세요.',
    };
  }

  // 룰 통과 + 알고 있는 번호 → 안전
  if (ruleResult === 'pass' && !isUnknown) {
    return { riskLevel: 'safe', reason: '', advice: '' };
  }

  // 2단계: LLM 분석 (caution이거나 모르는 번호)
  try {
    return await aiCheckSafety(phoneNumber, body);
  } catch {
    // LLM 실패 시 룰 결과로 fallback
    return ruleResult === 'caution'
      ? {
          riskLevel: 'caution',
          reason: '모르는 번호예요',
          advice: '가족에게 먼저 확인해보세요',
        }
      : { riskLevel: 'safe', reason: '', advice: '' };
  }
}
