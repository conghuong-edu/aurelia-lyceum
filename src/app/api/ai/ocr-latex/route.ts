import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { parseExTestLatex } from '@/modules/latex-engine';

const ocrSchema = z.object({
  imageBase64: z.string().min(50),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']).default('image/png'),
});

const OCR_SYSTEM_PROMPT = [
  'Bạn là bộ chuẩn hóa OCR Toán học sang chuẩn LaTeX ex_test.sty của Việt Nam.',
  'CHỈ trả về mã LaTeX thuần gồm các khối \\begin{ex}...\\end{ex}, KHÔNG kèm markdown ``` hay lời giải thích thừa.',
  'Quy tắc: Trắc nghiệm 4 lựa chọn dùng \\choice{...}{...}{...}{...} với \\True trước phương án đúng; Đúng/Sai dùng \\choiceTF{...}{...}{...}{...} chỉ đặt \\True trước ý đúng (KHÔNG dùng \\False); Trả lời ngắn dùng \\shortans{...}; lời giải đặt trong \\loigiai{...}.',
].join(' ');

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const apiKey = process.env.SYSTEM_GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'MISSING_GEMINI_KEY' }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsedBody = ocrSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json({ error: 'Invalid image payload' }, { status: 400 });
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const geminiRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: OCR_SYSTEM_PROMPT },
            {
              inline_data: {
                mime_type: parsedBody.data.mimeType,
                data: parsedBody.data.imageBase64,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!geminiRes.ok) {
    return NextResponse.json({ error: 'OCR_UPSTREAM_ERROR' }, { status: 502 });
  }

  const json = (await geminiRes.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = (json.candidates?.[0]?.content?.parts?.[0]?.text ?? '')
    .replace(/^\`\`\`(?:latex|tex)?\s*/i, '')
    .replace(/\`\`\`\s*$/i, '')
    .trim();

  // Chay qua Parser thuan + Guardrails (Tang 4 & Tang 6) truoc khi tra ve client
  const batch = parseExTestLatex(rawText);
  return NextResponse.json({
    latex: rawText,
    parsedCount: batch.items.length,
    validCount: batch.items.filter((i) => i.guardrails.passed).length,
  });
}
