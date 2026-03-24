import type { STTService } from './STTService.interface';

// @react-native-voice/voice 는 별도 설치 필요
// npm install @react-native-voice/voice
// 타입 선언이 없을 경우를 대비해 동적 require
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let Voice: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Voice = require('@react-native-voice/voice').default;
} catch {
  // 라이브러리 미설치 시 graceful 처리
}

export class DeviceSTTService implements STTService {
  private onResultCallback: ((transcript: string) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    if (Voice) {
      Voice.onSpeechResults = (e: { value?: string[] }) => {
        const transcript = e.value?.[0] ?? '';
        if (transcript && this.onResultCallback) {
          this.onResultCallback(transcript);
        }
      };
      Voice.onSpeechError = (e: { error?: { message?: string } }) => {
        const msg = e.error?.message ?? '음성 인식에 실패했어요';
        if (this.onErrorCallback) {
          this.onErrorCallback(msg);
        }
      };
    }
  }

  startListening(onResult: (transcript: string) => void, onError: (error: string) => void): void {
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;

    if (!Voice) {
      onError('음성 인식을 사용할 수 없어요');
      return;
    }

    Voice.start('ko-KR').catch(() => {
      onError('음성 인식 시작에 실패했어요');
    });
  }

  stopListening(): void {
    if (Voice) {
      Voice.stop().catch(() => {});
    }
    this.onResultCallback = null;
    this.onErrorCallback = null;
  }

  async isAvailable(): Promise<boolean> {
    if (!Voice) return false;
    try {
      const available = await Voice.isAvailable();
      return Boolean(available);
    } catch {
      return false;
    }
  }
}
