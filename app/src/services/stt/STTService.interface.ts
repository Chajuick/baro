export interface STTService {
  /** 녹음 시작. transcript를 스트리밍으로 반환하거나 완료 시 반환 */
  startListening(onResult: (transcript: string) => void, onError: (error: string) => void): void;
  stopListening(): void;
  isAvailable(): Promise<boolean>;
}
