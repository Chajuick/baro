import type { AIService, SafetyCheckResult, ReplyDraft } from './AIService.interface';
import type { ParsedIntent } from '@shared/types/Intent';

const GROK_API_URL = 'https://api.x.ai/v1/chat/completions';
const MODEL = 'grok-3-mini';
const TIMEOUT_MS = 8000;

export class GrokAIService implements AIService {
  constructor(private apiKey: string) {}

  private async chat(systemPrompt: string, userContent: string): Promise<string> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(GROK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          temperature: 0.2,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
      }

      const data = await res.json() as { choices: { message: { content: string } }[] };
      return data.choices[0].message.content.trim();
    } finally {
      clearTimeout(timer);
    }
  }

  async parseIntent(transcript: string): Promise<ParsedIntent> {
    const system = `너는 고령자 전화·문자 보조 앱의 AI야.
사용자가 말한 내용에서 다음을 추출해라.
- action: "send_message" 또는 "call" 또는 "unknown"
- recipientName: 수신자 이름 (없으면 null)
- messageBody: 보낼 메시지 내용 (없으면 null)
- confidence: 0~1 (확신 정도)

규칙:
- 연락처를 추측하지 마라. 이름이 명확하지 않으면 null.
- confidence 0.7 미만이면 재질문 필요.
- 반드시 JSON만 응답.`;

    try {
      const raw = await this.chat(system, transcript);
      const json = JSON.parse(raw) as {
        action: ParsedIntent['action'];
        recipientName?: string;
        messageBody?: string;
        confidence: number;
      };

      return {
        action: json.action ?? 'unknown',
        recipientName: json.recipientName ?? undefined,
        messageBody: json.messageBody ?? undefined,
        confidence: json.confidence ?? 0,
        rawTranscript: transcript,
      };
    } catch {
      return { action: 'unknown', confidence: 0, rawTranscript: transcript };
    }
  }

  async summarize(smsBody: string): Promise<string> {
    const system = `너는 고령자를 위한 문자 해설 도우미야.
받은 문자를 70세 이상 어르신도 쉽게 이해할 수 있도록 풀어서 설명해라.

규칙:
- 한국어로만 답변
- 1~2문장으로 짧게
- 어려운 단어, 줄임말, 영어 풀어서 설명
- "~이에요", "~해요" 체로 친근하게
- 링크, 광고 포함 시 "광고 문자예요" 라고 알려줘
- JSON 없이 텍스트만 응답`;

    try {
      return await this.chat(system, smsBody);
    } catch {
      throw new Error('요약에 실패했어요.');
    }
  }

  async generateReplyDrafts(smsBody: string): Promise<ReplyDraft> {
    const system = `너는 고령자의 문자 답장을 도와주는 AI야.
받은 문자에 대한 자연스럽고 짧은 답장 2개를 제안해라.

규칙:
- 각 답장은 1~2문장
- 자연스러운 구어체 한국어
- 선택지 A, B 두 가지 (긍정/중립 또는 짧음/긺)
- 반드시 JSON만 응답: {"drafts": ["...", "..."]}`;

    try {
      const raw = await this.chat(system, `받은 문자: ${smsBody}`);
      const json = JSON.parse(raw) as { drafts: [string, string] };
      return { drafts: json.drafts };
    } catch {
      throw new Error('답장 초안 생성에 실패했어요.');
    }
  }

  async checkSafety(phoneNumber: string, smsBody: string): Promise<SafetyCheckResult> {
    const system = `너는 고령자를 보호하는 안전 도우미야.
받은 문자 내용을 분석해서 보이스피싱, 사칭, 스팸 여부를 판단해라.

판단 기준:
- danger: 계좌번호/카드번호 요구, 경찰/검찰/금감원 사칭, 긴급 송금 요청, 링크 클릭 + 개인정보 요구
- caution: 광고, 당첨 안내, 불분명한 기관 안내
- safe: 지인 대화, 명확한 기업 공지

규칙:
- 명확한 위협 패턴이 있을 때만 danger로 분류.
- reason과 advice는 어르신이 이해할 수 있는 쉬운 말로.
- 반드시 JSON만 응답: {"riskLevel":"...","reason":"...","advice":"..."}`;

    try {
      const raw = await this.chat(system, `발신번호: ${phoneNumber}\n문자 내용: ${smsBody}`);
      const json = JSON.parse(raw) as SafetyCheckResult;
      return {
        riskLevel: json.riskLevel ?? 'safe',
        reason: json.reason ?? '',
        advice: json.advice ?? '',
      };
    } catch {
      return { riskLevel: 'caution', reason: '확인이 필요해요', advice: '가족에게 먼저 물어보세요' };
    }
  }
}
