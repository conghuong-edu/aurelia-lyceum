export interface SpeechSegment {
  id: string;
  label?: string;
  text: string;
}

export type SpeechRateOption = 0.9 | 1 | 1.15;

export const SPEECH_RATE_OPTIONS: Array<{ value: SpeechRateOption; label: string }> = [
  { value: 0.9, label: '0.9×' },
  { value: 1, label: '1.0×' },
  { value: 1.15, label: '1.15×' },
];

/**
 * Converts common math LaTeX tokens into natural Vietnamese spoken phrases
 * so Web Speech API reads lessons smoothly without stuttering on raw symbols.
 */
export function cleanTextForVietnameseSpeech(raw: string): string {
  return raw
    .replace(/\$\$/g, ' ')
    .replace(/\$/g, ' ')
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1 phần $2')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'căn bậc hai của $1')
    .replace(/\\infty/g, 'vô cực')
    .replace(/\\mathbb\{R\}/g, 'tập số thực R')
    .replace(/\\forall/g, 'với mọi')
    .replace(/\\in/g, 'thuộc')
    .replace(/\\neq/g, 'khác')
    .replace(/\\le/g, 'nhỏ hơn hoặc bằng')
    .replace(/\\ge/g, 'lớn hơn hoặc bằng')
    .replace(/\\Rightarrow/g, 'suy ra')
    .replace(/\\Leftrightarrow/g, 'tương đương')
    .replace(/\\to/g, 'tiến tới')
    .replace(/\\lim/g, 'giới hạn')
    .replace(/\\cdot/g, 'nhân')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/f'\(x\)/g, 'f phẩy x')
    .replace(/y'/g, 'y phẩy')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
