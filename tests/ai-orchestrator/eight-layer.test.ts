import { describe, expect, it } from 'vitest';
import {
  balanceInlineLatexDelimiters,
  moderateAgoraContent,
  redactPiiNd13,
  runEightLayerAi,
} from '@/modules/ai-orchestrator';

describe('Aurelia Lyceum — Step 8: 8-Layer AI Orchestrator & Decree 147 Moderation', () => {
  it('masks Vietnamese phone numbers, 12-digit CCCD, and emails under Decree 13', () => {
    const res = redactPiiNd13('Gọi 0908500875 hoặc CCCD 079079012345 và mail test@example.com');
    expect(res.redactedCount).toBe(3);
    expect(res.text).not.toContain('0908500875');
    expect(res.text).not.toContain('079079012345');
    expect(res.text).not.toContain('test@example.com');
  });

  it('queues clean academic Agora posts as pending under Decree 147', () => {
    const decision = moderateAgoraContent(
      'Cách chứng minh bất đẳng thức Cauchy-Schwarz',
      'Mình muốn hỏi cách giảng trực quan bất đẳng thức Cauchy-Schwarz cho học sinh lớp 10 bằng diện tích hình học.'
    );
    expect(decision.status).toBe('pending');
    expect(decision.reasons).toHaveLength(0);
    expect(decision.piiDetected).toBe(false);
  });

  it('rejects posts containing banned gambling/cheating terms under Decree 147', () => {
    const decision = moderateAgoraContent(
      'Nhận bán đề thi toán toàn quốc',
      'Liên hệ ngay để mua đáp án và hack điểm thi học kỳ đảm bảo đậu.'
    );
    expect(decision.status).toBe('rejected');
    expect(decision.reasons.length).toBeGreaterThan(0);
  });

  it('rejects link-spam posts containing 3 or more external URLs', () => {
    const decision = moderateAgoraContent(
      'Tài liệu tổng hợp miễn phí',
      'Xem tại https://a.test https://b.test và https://c.test để tải thêm ngay hôm nay.'
    );
    expect(decision.status).toBe('rejected');
  });

  it('flags and masks posts containing personal phone numbers', () => {
    const decision = moderateAgoraContent(
      'Tìm bạn học nhóm Giải tích 12',
      'Bạn nào muốn ôn chuyên đề cực trị cùng mình thì nhắn số 0912345678 nhé.'
    );
    expect(decision.status).toBe('flagged');
    expect(decision.piiDetected).toBe(true);
    expect(decision.sanitizedBody).not.toContain('0912345678');
  });

  it('executes all 8 layers and short-circuits at Layer 3 (0 VND) for pre-BCE lore', async () => {
    const res = await runEightLayerAi({
      prompt: 'Archimedes đã dùng phương pháp vét cạn tính số Pi thế nào?',
      locale: 'vi',
      zoneContext: 'lyceum',
      allowExternalLlm: false,
    });
    expect(res.layerTrace).toHaveLength(8);
    expect(res.intent).toBe('mythos_lore');
    expect(res.provider).toBe('zero-cost-l3');
    expect(res.estimatedCostVnd).toBe(0);
    expect(res.answer).toContain('96');
  });

  it('falls back cleanly to 0-VND local scholar when external LLM is unavailable', async () => {
    const res = await runEightLayerAi({
      prompt: 'Làm sao thiết kế lộ trình tự học toán hiệu quả trong 3 tháng?',
      locale: 'vi',
      allowExternalLlm: false,
    });
    expect(res.layerTrace).toHaveLength(8);
    expect(res.provider).toBe('local-scholar-fallback');
    expect(res.estimatedCostVnd).toBe(0);
  });

  it('repairs unbalanced inline KaTeX dollar delimiters in Layer 7', () => {
    const res = balanceInlineLatexDelimiters('Giá trị $x^2 + 1 luôn dương');
    expect(res.repaired).toBe(true);
    expect(res.text.endsWith('$')).toBe(true);
  });
});
