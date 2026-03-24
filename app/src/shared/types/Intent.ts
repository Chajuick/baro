export type ParsedIntent = {
  action: 'call' | 'send_message' | 'unknown';
  recipientName?: string;
  recipientPhone?: string;
  messageBody?: string;
  confidence: number;
  rawTranscript: string;
};
