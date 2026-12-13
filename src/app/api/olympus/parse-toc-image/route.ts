import { NextResponse } from 'next/server';

interface ParseTocBody {
  imageBase64?: string;
  mimeType?: string;
  grade?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ParseTocBody;
    const rawBase64 = body.imageBase64?.trim();
    const mimeType = body.mimeType || 'image/jpeg';
    const grade = Number(body.grade) || 12;

    if (!rawBase64) {
      return NextResponse.json({ ok: false, error: 'Thiếu dữ liệu ảnh Mục lục.' }, { status: 400 });
    }

    const apiKey =
      process.env.SYSTEM_GEMINI_API_KEY || process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Chưa có GEMINI_API_KEY trong .env.local để OCR ảnh tự động. Bạn có thể thêm GEMINI_API_KEY vào .env.local hoặc dán văn bản Mục lục / nhập JSON.',
        },
        { status: 503 }
      );
    }

    const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    const prompt =
      'Hãy đọc chính xác ảnh Mục lục SGK Toán lớp ' +
      grade +
      ' này và xuất ra dạng văn bản thuần (KHÔNG dùng markdown, KHÔNG giải thích thêm). ' +
      'Mỗi chương một dòng bắt đầu bằng "CHƯƠNG I. ..." (hoặc CHƯƠNG II, ...), mỗi bài một dòng bắt đầu bằng "Bài 1. <Tên bài> <Số trang>". Bỏ qua phần Hoạt động thực hành trải nghiệm và Bảng tra cứu.';

    const endpoint =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' +
      encodeURIComponent(apiKey);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: cleanBase64,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { ok: false, error: 'Lỗi gọi AI OCR (' + res.status + '): ' + errText.slice(0, 180) },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const extracted =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('\n')
        .trim() || '';

    if (!extracted) {
      return NextResponse.json({ ok: false, error: 'Không đọc được chữ từ ảnh Mục lục.' }, { status: 422 });
    }

    return NextResponse.json({ ok: true, text: extracted });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi máy chủ khi bóc tách ảnh.';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
