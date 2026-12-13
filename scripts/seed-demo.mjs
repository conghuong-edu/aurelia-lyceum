import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('[seed:demo] Thieu NEXT_PUBLIC_SUPABASE_URL hoac SUPABASE_SERVICE_ROLE_KEY trong .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } });

async function must(promise, label) {
  const { data, error } = await promise;
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
}

async function run() {
  console.log('>>> [seed:demo] Dang nap & kiem tra chat che du lieu Demo cong khai...');

  const curr = await must(
    supabase
      .from('curriculum_nodes')
      .upsert(
        {
          path_slug: 'toan-12-c1-b1',
          node_type: 'lesson',
          title_vi: 'Tính đơn điệu và cực trị của hàm số',
          title_en: 'Monotonicity and Extrema of Functions',
          sort_order: 1,
          is_demo_public: true,
        },
        { onConflict: 'path_slug' }
      )
      .select()
      .single(),
    'curriculum_nodes'
  );

  const topic = await must(
    supabase
      .from('topic_nodes')
      .upsert(
        {
          path_slug: 'giai-tich-cuc-tri-ham-da-thuc',
          node_type: 'problem_type',
          title_vi: 'Cực trị hàm đa thức bậc ba',
          title_en: 'Extrema of Cubic Polynomial Functions',
          is_demo_public: true,
        },
        { onConflict: 'path_slug' }
      )
      .select()
      .single(),
    'topic_nodes'
  );

  const rawTex =
    "\\begin{ex}Cho hàm số $y = x^3 - 3x + 1$. Điểm cực đại của hàm số là\\choice{\\True $x=-1$}{$x=1$}{$x=0$}{$x=2$}\\loigiai{Ta có $y' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$. Hàm số đạt cực đại tại $x=-1$.}\\end{ex}";
  const contentHash = crypto.createHash('sha256').update(rawTex).digest('hex');

  const q = await must(
    supabase
      .from('question_bank')
      .upsert(
        {
          status: 'approved',
          visibility_scope: 'shared_public',
          is_demo_public: true,
          format: 'mcq_4',
          cognitive_level: 'NB',
          curriculum_node_id: curr.id,
          topic_node_id: topic.id,
          raw_tex: rawTex,
          parsed_ast: {
            stem: 'Cho hàm số $y = x^3 - 3x + 1$. Điểm cực đại của hàm số là',
            options: ['$x=-1$', '$x=1$', '$x=0$', '$x=2$'],
          },
          content_hash: contentHash,
        },
        { onConflict: 'content_hash' }
      )
      .select()
      .single(),
    'question_bank'
  );

  await must(
    supabase
      .from('question_secrets')
      .upsert(
        {
          question_id: q.id,
          answer_key: { correct: 'A' },
          solution_tex: "Ta có $y' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$.",
        },
        { onConflict: 'question_id' }
      ),
    'question_secrets'
  );

  const realms = await must(
    supabase
      .from('learning_realms')
      .upsert(
        [
          {
            curriculum_node_id: curr.id,
            slug: 'lyceum-courtyard',
            mythos_title_vi: 'Học viện Lyceum — Sân tròn Giải tích',
            mythos_title_en: 'Lyceum Academy — Courtyard of Analysis',
            architecture_zone: 'lyceum',
            world_coords_3d: { x: 0, y: 0, z: 0 },
            map_coords_2d: { x: 25, y: 55 },
            sort_order: 1,
            is_demo_public: true,
          },
          {
            curriculum_node_id: curr.id,
            slug: 'alexandria-lighthouse',
            mythos_title_vi: 'Thư viện Alexandria — Hải đăng Xác suất',
            mythos_title_en: 'Library of Alexandria — Lighthouse of Probability',
            architecture_zone: 'alexandria',
            world_coords_3d: { x: 18, y: 2, z: -12 },
            map_coords_2d: { x: 55, y: 38 },
            sort_order: 2,
            is_demo_public: true,
          },
          {
            curriculum_node_id: curr.id,
            slug: 'atlantis-rings',
            mythos_title_vi: 'Quần đảo Atlantis — Vòng thành Hình học',
            mythos_title_en: 'Atlantis Archipelago — Rings of Geometry',
            architecture_zone: 'atlantis',
            world_coords_3d: { x: -16, y: 1, z: -14 },
            map_coords_2d: { x: 78, y: 62 },
            sort_order: 3,
            is_demo_public: true,
          },
        ],
        { onConflict: 'slug' }
      )
      .select('slug'),
    'learning_realms'
  );

  const post = await must(
    supabase
      .from('journal_posts')
      .upsert(
        {
          slug: 'ai-va-tu-duy-toan-hoc-co-dien',
          category: 'ai',
          title_vi: 'AI và Tư duy Toán học Cổ điển trong Kỷ nguyên Khảo thí Số',
          title_en: 'AI and Classical Mathematical Thinking in Digital Assessment',
          summary_vi: 'Kết hợp độ chính xác tuyệt đối của parser thuần code với kiến trúc AI 8 tầng.',
          summary_en: 'Combining deterministic parser accuracy with an 8-layer AI architecture.',
          content_md_vi: '### Khởi nguồn từ Lyceum\nToán học đòi hỏi sự chính xác tuyệt đối, còn AI mở ra lộ trình cá nhân hóa.',
          content_md_en: '### Inspired by the Lyceum\nMathematics demands deterministic rigor while AI unlocks personalized mastery.',
          is_published: true,
          is_demo_public: true,
          published_at: new Date().toISOString(),
        },
        { onConflict: 'slug' }
      )
      .select()
      .single(),
    'journal_posts'
  );

  // Tuong thich ca 2 phien ban schema (co hoac khong co cot slug o journal_polls)
  const existingPolls = await must(
    supabase.from('journal_polls').select('id').eq('post_id', post.id).limit(1),
    'journal_polls(check)'
  );
  if (existingPolls.length === 0) {
    const basePoll = {
      post_id: post.id,
      question_vi: 'Bạn muốn ưu tiên mở rộng học liệu tương tác 3D cho chuyên đề nào trước?',
      question_en: 'Which topic should get interactive 3D visualizations first?',
      options: [
        { key: 'calc', vi: 'Khảo sát hàm số & Tích phân', en: 'Calculus & Integrals' },
        { key: 'geo3d', vi: 'Hình học không gian Oxyz', en: '3D Analytic Geometry' },
        { key: 'prob', vi: 'Tổ hợp & Xác suất có điều kiện', en: 'Combinatorics & Conditional Probability' },
      ],
      is_demo_public: true,
    };
    const { error: pollErr } = await supabase
      .from('journal_polls')
      .insert({ ...basePoll, slug: 'poll-uu-tien-3d-2026' });
    if (pollErr && pollErr.message.includes('slug')) {
      await must(supabase.from('journal_polls').insert(basePoll), 'journal_polls(insert)');
    } else if (pollErr) {
      throw new Error(`journal_polls(insert): ${pollErr.message}`);
    }
  }

  await must(
    supabase.from('forum_categories').upsert(
      [
        {
          slug: 'toan-hoc-khao-thi',
          title_vi: 'Toán học & Khảo thí (Ma trận / p-d)',
          title_en: 'Mathematics & Psychometrics',
          min_tier_to_post: 'member',
          sort_order: 1,
          is_demo_public: true,
        },
        {
          slug: 'ai-stem-nckh',
          title_vi: 'AI, Công nghệ, STEM & Đổi mới sáng tạo',
          title_en: 'AI, Tech, STEM & Innovation',
          min_tier_to_post: 'member',
          sort_order: 2,
          is_demo_public: true,
        },
      ],
      { onConflict: 'slug' }
    ),
    'forum_categories'
  );

  await must(
    supabase.from('service_plans').upsert(
      [
        {
          code: 'scholar_monthly',
          name_vi: 'Gói Học giả (30 ngày)',
          name_en: 'Scholar Plan (30 days)',
          price_vnd: 99000,
          credits_granted: 100,
          duration_days: 30,
          features_vi: [
            'Đăng bài & đặt hàng câu hỏi trên Agora',
            '100 Credits học thuật một chiều',
            'Phân tích chỉ số p-d nâng cao',
          ],
          features_en: [
            'Post & request questions on Agora',
            '100 one-way academic credits',
            'Advanced p-d psychometric analytics',
          ],
          is_active: true,
          is_demo_public: true,
        },
      ],
      { onConflict: 'code' }
    ),
    'service_plans'
  );

  console.log(`[seed:demo] PASS — Da nap thanh cong ${realms.length} den dai 3D va toan bo du lieu Demo!`);
}

run().catch((err) => {
  console.error('[seed:demo] FAIL:', err.message || err);
  process.exit(1);
});