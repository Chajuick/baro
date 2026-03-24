// 기본 폰트 크기 (설정에서 fontSize: 'normal' | 'large' | 'xlarge' 에 따라 +0/+4/+8)
export const baseFontSize = {
  body: 18,
  button: 20,
  title: 24,
  caption: 14,
} as const;

export const fontSizeOffset: Record<'normal' | 'large' | 'xlarge', number> = {
  normal: 0,
  large: 4,
  xlarge: 8,
};

export const getFontSize = (
  base: keyof typeof baseFontSize,
  scale: 'normal' | 'large' | 'xlarge' = 'normal',
) => baseFontSize[base] + fontSizeOffset[scale];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

// 최소 터치 타겟 (WCAG + Android 기준)
export const minTouchTarget = 56;
