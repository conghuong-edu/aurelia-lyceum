import type { AnswerKeyPayload, GuardrailResult, QuestionFormat } from './types';
import { stripLatexComments } from './hash';

export function checkBalancedBraces(tex: string): string[] {
  const errors: string[] = [];
  let depth = 0;

  for (let i = 0; i < tex.length; i += 1) {
    const ch = tex[i];
    if (ch === '\\') {
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < 0) {
        errors.push('Dư dấu ngoặc nhọn đóng "}" không khớp.');
        return errors;
      }
    }
  }

  if (depth !== 0) {
    errors.push(`Thiếu ${depth} dấu ngoặc nhọn đóng "}".`);
  }
  return errors;
}

export function checkBalancedEnvironments(tex: string): string[] {
  const errors: string[] = [];
  const stack: string[] = [];
  const envRegex = /\\(begin|end)\{([^}]+)\}/g;
  let match: RegExpExecArray | null = envRegex.exec(tex);

  while (match !== null) {
    const kind = match[1];
    const name = match[2].trim();
    if (kind === 'begin') {
      stack.push(name);
    } else {
      const top = stack.pop();
      if (top !== name) {
        errors.push(`Môi trường LaTeX lệch cặp: \\begin{${top ?? 'NONE'}} nhưng gặp \\end{${name}}.`);
        return errors;
      }
    }
    match = envRegex.exec(tex);
  }

  if (stack.length > 0) {
    errors.push(`Chưa đóng môi trường LaTeX: ${stack.join(', ')}.`);
  }
  return errors;
}

export function checkBalancedInlineMath(tex: string): string[] {
  let singleCount = 0;
  for (let i = 0; i < tex.length; i += 1) {
    if (tex[i] === '\\') {
      i += 1;
      continue;
    }
    if (tex[i] === '$') {
      if (tex[i + 1] === '$') {
        i += 1;
        continue;
      }
      singleCount += 1;
    }
  }
  return singleCount % 2 !== 0 ? ['Dấu "$" công thức Toán không cân bằng (số lẻ).'] : [];
}

export function validateQuestionGuardrails(params: {
  rawTex: string;
  stem: string;
  format: QuestionFormat;
  options: string[];
  answerKey: AnswerKeyPayload;
}): GuardrailResult {
  const cleaned = stripLatexComments(params.rawTex);
  const errors: string[] = [
    ...checkBalancedBraces(cleaned),
    ...checkBalancedEnvironments(cleaned),
    ...checkBalancedInlineMath(cleaned),
  ];
  const warnings: string[] = [];

  if (!params.stem.trim()) {
    errors.push('Đề bài (stem) bị rỗng sau khi bóc tách.');
  }

  if (params.format === 'mcq_4') {
    if (params.options.length !== 4) {
      errors.push(`Câu trắc nghiệm \\choice phải có đủ 4 phương án (hiện có ${params.options.length}).`);
    }
    if (params.answerKey.correctIndex === undefined) {
      errors.push('Câu \\choice chưa đánh dấu đáp án đúng bằng \\True.');
    }
  } else if (params.format === 'true_false') {
    if (params.options.length !== 4) {
      errors.push(`Câu Đúng/Sai \\choiceTF phải có đủ 4 mệnh đề (hiện có ${params.options.length}).`);
    }
  } else if (params.format === 'short_answer') {
    if (!params.answerKey.shortAnswer || !params.answerKey.shortAnswer.trim()) {
      errors.push('Câu trả lời ngắn \\shortans bị thiếu đáp án.');
    }
  }

  if (!cleaned.includes('\\loigiai')) {
    warnings.push('Chưa có khối \\loigiai{...}.');
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
  };
}
