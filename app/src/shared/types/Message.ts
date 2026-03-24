export type SMSMessage = {
  id: string;
  address: string;
  senderName?: string;
  body: string;
  date: number;
  read: boolean;
  simplifiedBody?: string;
  riskLevel?: 'safe' | 'caution' | 'danger';
  riskReason?: string;
  riskAdvice?: string;
};
