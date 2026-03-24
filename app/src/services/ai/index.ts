import { GrokAIService } from './GrokAIService';
import type { AIService } from './AIService.interface';

export type { AIService };
export type { SafetyCheckResult, ReplyDraft } from './AIService.interface';

// 현재 사용 구현체. AI 제공자 교체 시 여기만 수정.
export function createAIService(apiKey: string): AIService {
  return new GrokAIService(apiKey);
}
