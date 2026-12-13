import fs from 'node:fs';
import path from 'node:path';
import {
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Chapter1ReviewPack,
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
} from '../src/modules/knowledge-tree/learning-path-engine';

const ROOT = process.cwd();

function loadEnvLocal(): Record<string, string> {
  const envPath = path.join(ROOT, '.env.local');
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (typeof v === 'string') env[k] = v;
  }
  if (fs.existsSync(envPath)) {
    for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const idx = line.indexOf('=');
      if (idx === -1) continue;
      const key = line.slice(0, idx).trim();
      let val = line.slice(idx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!env[key]) env[key] = val;
    }
  }
  return env;
}

const ENV = loadEnvLocal();
const SUPABASE_URL = (ENV.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = ENV.SUPABASE_SERVICE_ROLE_KEY || '';

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('[ERROR] Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local');
  process.exit(1);
}

const HEADERS = {
  apikey: SERVICE_KEY,
  Authorization: 'Bearer ' + SERVICE_KEY,
  'Content-Type': 'application/json',
};

function guessMime(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.svg') return 'image/svg+xml';
  if (ext === '.gif') return 'image/gif';
  return 'image/jpeg';
}

function collectLocalImages(dirAbs: string, out: string[] = []): string[] {
  if (!fs.existsSync(dirAbs)) return out;
  for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
    const full = path.join(dirAbs, entry.name);
    if (entry.isDirectory()) collectLocalImages(full, out);
    else if (/\.(png|jpe?g|webp|gif|svg)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

async function seedChapter1Lessons() {
  const rows = [
    {
      slug: 'g12-ch1-b1',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 1,
      title: 'Bài 1. Tính đơn điệu và cực trị của hàm số',
      summary: 'Định lí xét dấu đạo hàm, tìm khoảng đồng biến/nghịch biến và cực đại/cực tiểu.',
      is_published: true,
      is_demo_public: true,
      payload: {
        units: buildGrade12Lesson1Units(),
        lessonChallenge: buildGrade12Lesson1Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b2',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 2,
      title: 'Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số',
      summary: 'Tìm GTLN - GTNN trên đoạn, khoảng và bài toán tối ưu thực tế.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson2Units(),
        lessonChallenge: buildGrade12Lesson2Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b3',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 3,
      title: 'Bài 3. Đường tiệm cận của đồ thị hàm số',
      summary: 'Tiệm cận đứng, tiệm cận ngang và tiệm cận xiên của hàm phân thức hữu tỉ.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson3Units(),
        lessonChallenge: buildGrade12Lesson3Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b4',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 4,
      title: 'Bài 4. Khảo sát sự biến thiên và vẽ đồ thị của hàm số',
      summary: 'Sơ đồ khảo sát hàm bậc ba, phân thức bậc 1/1 và bậc 2/1 kèm nhận diện đồ thị.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson4Units(),
        lessonChallenge: buildGrade12Lesson4Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-b5',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 5,
      title: 'Bài 5. Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn',
      summary: 'Tốc độ thay đổi tức thời và bài toán tối ưu kinh tế, vật lí, hình học.',
      is_published: true,
      is_demo_public: false,
      payload: {
        units: buildGrade12Lesson5Units(),
        lessonChallenge: buildGrade12Lesson5Challenge(),
      },
      updated_at: new Date().toISOString(),
    },
    {
      slug: 'g12-ch1-review',
      grade: 12,
      chapter_code: 'CH1',
      lesson_order: 6,
      title: 'Ôn tập cuối Chương I — Ứng dụng đạo hàm để khảo sát hàm số',
      summary: 'Hệ thống hóa toàn bộ Chương I kèm Đề kiểm tra tổng hợp chuẩn cấu trúc Bộ GD.',
      is_published: true,
      is_demo_public: false,
      payload: {
        reviewPack: buildGrade12Chapter1ReviewPack(),
        chapterChallenge: buildGrade12Chapter1ChallengeSpec(),
      },
      updated_at: new Date().toISOString(),
    },
  ];

  const res = await fetch(SUPABASE_URL + '/rest/v1/knowledge_lessons?on_conflict=slug', {
    method: 'POST',
    headers: {
      ...HEADERS,
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(rows),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Không ghi được public.knowledge_lessons (HTTP ' + res.status + '): ' + errText);
  }

  const saved = (await res.json()) as Array<{ slug: string; title: string }>;
  console.log('[OK] Đã nạp ' + saved.length + ' bài/chuyên đề Chương 1 Lớp 12 lên public.knowledge_lessons:');
  for (const item of saved) {
    console.log('  - ' + item.slug + ': ' + item.title);
  }
}

async function syncStaticPublicImages() {
  const dirs = [path.join(ROOT, 'public', 'images'), path.join(ROOT, 'public', 'media')];
  const files = dirs.flatMap((d) => collectLocalImages(d));
  if (files.length === 0) {
    console.log('[INFO] Không có ảnh tĩnh nào trong public/images hoặc public/media (ảnh Ctrl+V được đồng bộ trực tiếp qua giao diện Admin).');
    return;
  }

  let uploaded = 0;
  for (const absFile of files) {
    const rel = path.relative(path.join(ROOT, 'public'), absFile).replace(/\\/g, '/');
    const storagePath = 'static/' + rel;
    const mime = guessMime(absFile);
    const buf = fs.readFileSync(absFile);

    const up = await fetch(SUPABASE_URL + '/storage/v1/object/lyceum-media/' + storagePath, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: 'Bearer ' + SERVICE_KEY,
        'Content-Type': mime,
        'x-upsert': 'true',
      },
      body: buf,
    });

    if (up.ok) {
      const publicUrl = SUPABASE_URL + '/storage/v1/object/public/lyceum-media/' + storagePath;
      await fetch(SUPABASE_URL + '/rest/v1/lesson_media_assets?on_conflict=asset_key', {
        method: 'POST',
        headers: { ...HEADERS, Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({
          asset_key: 'static::' + rel,
          grade: 12,
          lesson_slug: 'g12-ch1',
          storage_path: storagePath,
          public_url: publicUrl,
          caption: JSON.stringify({ scale: 0.5, layout: 'center', label: rel }),
          mime_type: mime,
          updated_at: new Date().toISOString(),
        }),
      });
      uploaded += 1;
    }
  }
  console.log('[OK] Đã tải lên ' + uploaded + '/' + files.length + ' ảnh tĩnh vào bucket lyceum-media.');
}

async function main() {
  console.log('=== ĐỒNG BỘ CHƯƠNG 1 LỚP 12 & HÌNH ẢNH LÊN SUPABASE ===');
  await seedChapter1Lessons();
  await syncStaticPublicImages();
  console.log('=== HOÀN TẤT NẠP DỮ LIỆU SUPABASE ===');
}

main().catch((err) => {
  console.error('[FATAL]', err instanceof Error ? err.message : err);
  process.exit(1);
});
