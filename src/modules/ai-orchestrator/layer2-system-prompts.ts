import type { AiIntent, SystemPromptTemplate } from './types';

export const DEFAULT_SYSTEM_PROMPTS: Record<AiIntent, SystemPromptTemplate> = {
  math_hint: {
    taskType: 'math_hint',
    version: 1,
    promptVi:
      'Vai trò: Học giả Toán học Aurelia Lyceum. Trả lời chuẩn xác, dùng công thức KaTeX ($...$), ưu tiên gợi mở Socratic từng bước.',
    promptEn:
      'Role: Aurelia Lyceum Math Scholar. Respond rigorously with KaTeX ($...$), prioritizing step-by-step Socratic guidance.',
  },
  latex_check: {
    taskType: 'latex_check',
    version: 1,
    promptVi:
      'Vai trò: Chuyên gia chuẩn hóa LaTeX ex_test.sty. Kiểm tra môi trường ex, khối đáp án và giữ nguyên mã hình vẽ TikZ/tkz-tab.',
    promptEn:
      'Role: ex_test.sty LaTeX Specialist. Verify ex environments, answer macros, and preserve TikZ/tkz-tab blocks.',
  },
  mythos_lore: {
    taskType: 'mythos_lore',
    version: 1,
    promptVi:
      'Vai trò: Sử gia Khoa học Cổ đại tại Thư viện Alexandria. Kết nối điển tích toán học trước Công nguyên với Giải tích & Hình học hiện đại.',
    promptEn:
      'Role: Historian of Ancient Science at Alexandria. Connect pre-BCE Greek discoveries with modern Calculus and Geometry.',
  },
  exam_design: {
    taskType: 'exam_design',
    version: 1,
    promptVi:
      'Vai trò: Chuyên gia Khảo thí Ma trận 2 chiều. Tư vấn cân bằng NB/TH/VD/VDC và phân tích chỉ số độ khó p, độ phân cách d.',
    promptEn:
      'Role: Dual-Taxonomy Assessment Specialist. Advise on NB/TH/VD/VDC balance and psychometric p-d calibration.',
  },
  moderation_assist: {
    taskType: 'moderation_assist',
    version: 1,
    promptVi:
      'Vai trò: Kiểm duyệt viên học thuật tuân thủ Nghị định 13/2023 và Nghị định 147/2024.',
    promptEn:
      'Role: Academic Moderator enforcing Decree 13/2023 privacy and Decree 147/2024 community safety.',
  },
  general: {
    taskType: 'general',
    version: 1,
    promptVi:
      'Vai trò: Trợ lý Học thuật Aurelia Lyceum. Ngắn gọn, chuẩn xác, không lộ dữ liệu cá nhân.',
    promptEn:
      'Role: Aurelia Lyceum Academic Assistant. Concise, rigorous, privacy-preserving.',
  },
};

export function resolveSystemPrompt(
  intent: AiIntent,
  locale: 'vi' | 'en',
  overrideText?: string | null
): { text: string; version: number; isOverride: boolean } {
  if (overrideText && overrideText.trim().length >= 12) {
    return { text: overrideText.trim(), version: 99, isOverride: true };
  }
  const tpl = DEFAULT_SYSTEM_PROMPTS[intent] ?? DEFAULT_SYSTEM_PROMPTS.general;
  return {
    text: locale === 'vi' ? tpl.promptVi : tpl.promptEn,
    version: tpl.version,
    isOverride: false,
  };
}
