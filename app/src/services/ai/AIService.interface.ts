import type { ParsedIntent } from '@shared/types/Intent';

export type SafetyCheckResult = {
  riskLevel: 'safe' | 'caution' | 'danger';
  reason: string;
  advice: string;
};

export type ReplyDraft = {
  drafts: [string, string];
};

export interface AIService {
  parseIntent(transcript: string): Promise<ParsedIntent>;
  summarize(smsBody: string): Promise<string>;
  generateReplyDrafts(smsBody: string): Promise<ReplyDraft>;
  checkSafety(phoneNumber: string, smsBody: string): Promise<SafetyCheckResult>;
}
