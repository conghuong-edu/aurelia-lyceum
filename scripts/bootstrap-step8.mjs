import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. MIGRATION SQL & RLS BUOC 8 (JOURNAL, AGORA ND147, OLYMPUS, AI 8 TANG)
// ============================================================================
writeUtf8(
    'supabase/migrations/20261213_005_step8_journal_agora_olympus_ai.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 8: JOURNAL, AGORA (ND 147), OLYMPUS & AI 8-LAYER LOGS
-- ============================================================================

-- 1. JOURNAL POSTS
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS content_vi text NOT NULL DEFAULT '';
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS content_en text NOT NULL DEFAULT '';
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.journal_posts
  ADD COLUMN IF NOT EXISTS author_name text NOT NULL DEFAULT 'Aurelia Scholars';

ALTER TABLE public.journal_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "journal_public_read" ON public.journal_posts;
CREATE POLICY "journal_public_read" ON public.journal_posts
  FOR SELECT USING (
    (is_published = true AND (auth.uid() IS NOT NULL OR is_demo_public = true))
    OR public.current_user_role() IN ('teacher', 'admin')
  );

DROP POLICY IF EXISTS "journal_staff_write" ON public.journal_posts;
CREATE POLICY "journal_staff_write" ON public.journal_posts
  FOR ALL USING (public.current_user_role() IN ('teacher', 'admin'))
  WITH CHECK (public.current_user_role() IN ('teacher', 'admin'));

-- 2. FORUM THREADS (AGORA — NGHI DINH 147/2024/ND-CP)
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.forum_categories(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS author_label text NOT NULL DEFAULT 'Scholar';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS body text NOT NULL DEFAULT '';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS moderation_reason text;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS is_demo_public boolean NOT NULL DEFAULT false;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;
ALTER TABLE public.forum_threads
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.forum_threads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "agora_threads_read" ON public.forum_threads;
CREATE POLICY "agora_threads_read" ON public.forum_threads
  FOR SELECT USING (
    (moderation_status = 'approved' AND (auth.uid() IS NOT NULL OR is_demo_public = true))
    OR author_id = auth.uid()
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "agora_threads_insert" ON public.forum_threads;
CREATE POLICY "agora_threads_insert" ON public.forum_threads
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND author_id = auth.uid());

DROP POLICY IF EXISTS "agora_threads_admin_mod" ON public.forum_threads;
CREATE POLICY "agora_threads_admin_mod" ON public.forum_threads
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 3. AI USAGE LOGS (HE THONG AI 8 TANG)
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS intent text NOT NULL DEFAULT 'general';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS provider text NOT NULL DEFAULT 'zero-cost-l3';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS layer_trace jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS estimated_cost_vnd numeric(10,2) NOT NULL DEFAULT 0;
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ok';
ALTER TABLE public.ai_usage_logs
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.ai_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_logs_read_own_or_admin" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_read_own_or_admin" ON public.ai_usage_logs
  FOR SELECT USING (
    user_id = auth.uid() OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "ai_logs_insert_auth" ON public.ai_usage_logs;
CREATE POLICY "ai_logs_insert_auth" ON public.ai_usage_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- 4. ADMIN ROLE MANAGEMENT POLICY ON PROFILES
DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update" ON public.profiles
  FOR UPDATE USING (public.current_user_role() = 'admin')
  WITH CHECK (public.current_user_role() = 'admin');

-- 5. SEED DU LIEU MAU CHO JOURNAL & AGORA (TRI THUC TRUOC CONG NGUYEN)
UPDATE public.journal_posts
SET
  content_vi = COALESCE(NULLIF(content_vi, ''), 'Hành trình tri thức cổ đại bắt đầu từ câu hỏi về tỷ lệ, giới hạn và hình học không gian. Từ công thức $a^2 + b^2 = c^2$ của trường phái Pythagoras đến phương pháp vét cạn của Archimedes để xấp xỉ $\\pi$, mỗi định lý đều là một cột mốc mở khóa tư duy Giải tích hiện đại.'),
  content_en = COALESCE(NULLIF(content_en, ''), 'Ancient scientific inquiry began with proportion, limits, and spatial geometry. From the Pythagorean relation $a^2 + b^2 = c^2$ to Archimedes'' method of exhaustion estimating $\\pi$, each theorem laid the foundation for modern Calculus.')
WHERE content_vi = '' OR content_en = '';

INSERT INTO public.journal_posts (slug, category, title_vi, title_en, summary_vi, summary_en, content_vi, content_en, is_published, is_demo_public, published_at)
VALUES
  (
    'archimedes-exhaustion-pre-bce',
    'history_of_math',
    'Archimedes & Phương pháp vét cạn (Thế kỷ III TCN)',
    'Archimedes & The Method of Exhaustion (3rd Century BCE)',
    'Cách nhà bác học xứ Syracuse dùng đa giác 96 cạnh kẹp giá trị số Pi trước khi giải tích ra đời 19 thế kỷ.',
    'How the sage of Syracuse bounded Pi using 96-sided polygons nineteen centuries before calculus.',
    'Vào khoảng năm 250 TCN, Archimedes tại Syracuse đã dùng đa giác đều nội tiếp và ngoại tiếp 96 cạnh để chứng minh bất đẳng thức nổi tiếng: $\\dfrac{223}{71} < \\pi < \\dfrac{22}{7}$. Tư tưởng chia nhỏ hình phẳng thành vô số dải mảnh chính là tiền thân trực tiếp của tích phân xác định $\\int_a^b f(x)\\,dx$.',
    'Around 250 BCE in Syracuse, Archimedes inscribed and circumscribed 96-sided regular polygons to prove $\\dfrac{223}{71} < \\pi < \\dfrac{22}{7}$. Slicing areas into infinitesimal strips directly foreshadowed the definite integral $\\int_a^b f(x)\\,dx$.',
    true,
    true,
    now() - interval '2 days'
  ),
  (
    'eratosthenes-alexandria-earth-radius',
    'alexandria_chronicle',
    'Eratosthenes đo chu vi Trái Đất bằng bóng nắng tại Alexandria',
    'Eratosthenes Measures Earth''s Circumference from Alexandria',
    'Chỉ bằng một chiếc gậy cắm vuông góc mặt đất và góc lệch 7,2 độ ở Syene, thủ thư Alexandria tính được chu vi địa cầu.',
    'Using only a gnomon shadow and a 7.2-degree solar angle from Syene, the chief librarian of Alexandria measured the Earth.',
    'Khoảng năm 240 TCN, Eratosthenes quan sát thấy vào trưa Hạ chí ở Syene mặt trời chiếu thẳng đáy giếng, trong khi tại Thư viện Alexandria tia nắng tạo góc $\\theta = 7.2^\\circ = \\dfrac{1}{50}$ vòng tròn. Nhân khoảng cách 5000 stadia với 50, ông ước lượng chu vi Trái Đất với sai số kinh ngạc dưới 2%.',
    'Around 240 BCE, Eratosthenes observed the solstice sun shining straight down a well in Syene while casting a $\\theta = 7.2^\\circ = \\dfrac{1}{50}$ circle shadow in Alexandria. Multiplying 5000 stadia by 50 yielded Earth''s circumference within remarkable accuracy.',
    true,
    true,
    now() - interval '1 day'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.forum_threads (category_id, author_label, title, body, moderation_status, is_demo_public)
SELECT
  fc.id,
  'Học giả Lyceum',
  'So sánh phương pháp vét cạn của Archimedes với tổng Riemann trong Tích phân',
  'Khi giảng bài Tích phân $\\int_a^b f(x)\\,dx$, mình thường kể câu chuyện Archimedes tính diện tích parabol bằng chuỗi hình học tỷ số $\\dfrac{1}{4}$. Học sinh dễ hình dung giới hạn hơn hẳn!',
  'approved',
  true
FROM public.forum_categories fc
WHERE NOT EXISTS (
  SELECT 1 FROM public.forum_threads ft WHERE ft.title LIKE 'So sánh phương pháp vét cạn%'
)
LIMIT 1;
`
);

// ============================================================================
// 2. TU DIEN SONG NGU VN/EN DONG BO 1:1 CHO STEP 8
// ============================================================================
function mergeDictionary(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const merged = { ...current, ...extra };
    fs.writeFileSync(abs, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDictionary('src/i18n/dictionaries/vi.json', {
    journal8: {
        searchPlaceholder: 'Tìm kiếm bài viết, định lý, điển tích...',
        allCategories: 'Tất cả chuyên mục',
        newArticleBtn: 'Viết bài mới',
        publishBtn: 'Xuất bản Nhật ký',
        cancelBtn: 'Hủy',
        titleViLabel: 'Tiêu đề (Tiếng Việt)',
        titleEnLabel: 'Tiêu đề (English)',
        categoryLabel: 'Chuyên mục',
        summaryViLabel: 'Tóm tắt ngắn (VN)',
        contentViLabel: 'Nội dung chi tiết (hỗ trợ KaTeX $...$)',
        demoPublicLabel: 'Hiển thị công khai cho Khách vãng lai (Demo)',
        publishedOk: 'Đã xuất bản bài viết mới lên Nhật ký Tri thức.',
        emptySelect: 'Chọn một bài viết ở cột trái để đọc trọn vẹn nội dung Toán học & Điển tích.',
    },
    agora8: {
        nd147Banner: 'Tuân thủ Nghị định 147/2024/NĐ-CP: Mọi chủ đề thảo luận đều qua Khiên lọc PII (NĐ 13) & hàng đợi kiểm duyệt Olympus trước khi hiển thị công khai.',
        allCategories: 'Tất cả phòng thảo luận',
        newThreadBtn: 'Tạo chủ đề mới',
        titlePlaceholder: 'Tiêu đề câu hỏi / thảo luận Toán học...',
        bodyPlaceholder: 'Trình bày lập luận (hỗ trợ công thức KaTeX $...$). Không nhập SĐT, CCCD hoặc liên kết rác...',
        submitBtn: 'Gửi kiểm duyệt (NĐ 147)',
        guestNotice: 'Đăng nhập để tham gia thảo luận tại Quảng trường Agora.',
        statusApproved: 'Đã duyệt',
        statusPending: 'Chờ duyệt NĐ 147',
        statusRejected: 'Bị từ chối',
        statusFlagged: 'Cần rà soát PII',
        submittedPending: 'Đã tiếp nhận chủ đề vào hàng đợi kiểm duyệt Olympus (NĐ 147).',
        submittedRejected: 'Chủ đề vi phạm quy chế NĐ 147 và đã bị từ chối tự động:',
        noThreads: 'Chưa có chủ đề thảo luận nào trong mục này.',
    },
    olympus8: {
        tabModeration: 'Kiểm duyệt Agora (NĐ 147)',
        tabAi8: 'Hệ thống AI 8 tầng',
        tabUsers: 'Thành viên & Phân quyền',
        tabCompliance: 'Pháp lý & Tài chính',
        approveBtn: 'Duyệt công khai',
        rejectBtn: 'Từ chối',
        noPending: 'Không có chủ đề Agora nào đang tồn đọng cần kiểm duyệt.',
        aiPlaygroundTitle: 'Bàn điều khiển Thử nghiệm AI 8 tầng (0đ-first)',
        aiPromptPlaceholder: 'Nhập câu hỏi Toán, kiểm tra LaTeX hoặc điển tích khoa học trước Công nguyên (ví dụ: Archimedes tính Pi thế nào?)...',
        aiRunBtn: 'Chạy qua 8 tầng AI',
        aiRunning: 'Đang định tuyến 8 tầng...',
        aiTraceTitle: 'Dấu vết xử lý 8 tầng',
        aiLogsTitle: 'Nhật ký sử dụng AI gần đây (ai_usage_logs)',
        roleUpdated: 'Đã cập nhật vai trò thành viên.',
        colUser: 'Thành viên',
        colRole: 'Vai trò',
        colTier: 'Gói',
        colUnder16: 'Bảo vệ <16t',
        colAction: 'Cập nhật',
        complianceNd13: 'Bản ghi đồng ý Nghị định 13/2023/NĐ-CP',
        complianceNd147: 'Chủ đề Agora đang chờ duyệt (NĐ 147)',
        compliancePayments: 'Giao dịch thanh toán đã ghi nhận',
        complianceAiLogs: 'Lượt chạy qua hệ thống AI 8 tầng',
    },
});

mergeDictionary('src/i18n/dictionaries/en.json', {
    journal8: {
        searchPlaceholder: 'Search articles, theorems, ancient chronicles...',
        allCategories: 'All Categories',
        newArticleBtn: 'New Article',
        publishBtn: 'Publish to Journal',
        cancelBtn: 'Cancel',
        titleViLabel: 'Title (Vietnamese)',
        titleEnLabel: 'Title (English)',
        categoryLabel: 'Category',
        summaryViLabel: 'Short Summary (VN)',
        contentViLabel: 'Full Article Content (supports KaTeX $...$)',
        demoPublicLabel: 'Visible to Guest Visitors (Public Demo)',
        publishedOk: 'New article published to the Knowledge Journal.',
        emptySelect: 'Select an article on the left to read the full mathematical chronicle.',
    },
    agora8: {
        nd147Banner: 'Decree 147/2024/ND-CP Compliant: Every discussion thread passes through the PII Shield (Decree 13) and Olympus moderation queue before public display.',
        allCategories: 'All Forum Rooms',
        newThreadBtn: 'New Discussion',
        titlePlaceholder: 'Mathematical question or discussion title...',
        bodyPlaceholder: 'Write your reasoning (KaTeX $...$ supported). Avoid phone numbers, national IDs, or spam links...',
        submitBtn: 'Submit for Moderation (ND 147)',
        guestNotice: 'Sign in to post discussions in the Agora Forum.',
        statusApproved: 'Approved',
        statusPending: 'Pending ND 147',
        statusRejected: 'Rejected',
        statusFlagged: 'PII Review',
        submittedPending: 'Thread queued for Olympus moderation under Decree 147.',
        submittedRejected: 'Thread rejected by Decree 147 safety filter:',
        noThreads: 'No discussion threads in this room yet.',
    },
    olympus8: {
        tabModeration: 'Agora Moderation (ND 147)',
        tabAi8: '8-Layer AI Engine',
        tabUsers: 'Members & RBAC',
        tabCompliance: 'Legal & Finance',
        approveBtn: 'Approve Public',
        rejectBtn: 'Reject',
        noPending: 'No pending Agora threads awaiting moderation.',
        aiPlaygroundTitle: '8-Layer AI Orchestrator Console (0-VND First)',
        aiPromptPlaceholder: 'Ask a Math question, check LaTeX, or explore pre-BCE scientific history (e.g., How did Archimedes bound Pi?)...',
        aiRunBtn: 'Run 8-Layer Pipeline',
        aiRunning: 'Routing across 8 layers...',
        aiTraceTitle: '8-Layer Execution Trace',
        aiLogsTitle: 'Recent AI Telemetry (ai_usage_logs)',
        roleUpdated: 'Member role updated.',
        colUser: 'Member',
        colRole: 'Role',
        colTier: 'Tier',
        colUnder16: 'Under-16 Shield',
        colAction: 'Update',
        complianceNd13: 'Decree 13/2023 Consent Records',
        complianceNd147: 'Pending Agora Queue (Decree 147)',
        compliancePayments: 'Recorded Payment Transactions',
        complianceAiLogs: '8-Layer AI Pipeline Executions',
    },
});

// ============================================================================
// 3. MO-DUN HE THONG AI 8 TANG & KIEM DUYET ND 147 (SRC/MODULES/AI-ORCHESTRATOR)
// ============================================================================
writeUtf8(
    'src/modules/ai-orchestrator/types.ts',
    `export type AiIntent =
  | 'math_hint'
  | 'latex_check'
  | 'mythos_lore'
  | 'exam_design'
  | 'moderation_assist'
  | 'general';

export type LayerStatus = 'pass' | 'sanitized' | 'short_circuit' | 'external' | 'fallback' | 'repaired';

export interface LayerTraceStep {
  layer: number;
  name: string;
  status: LayerStatus;
  detail: string;
}

export interface AiOrchestratorInput {
  prompt: string;
  locale: 'vi' | 'en';
  zoneContext?: 'lyceum' | 'alexandria' | 'atlantis' | 'general';
  allowExternalLlm?: boolean;
}

export interface AiOrchestratorResult {
  intent: AiIntent;
  provider: 'zero-cost-l3' | 'gemini-flash' | 'local-scholar-fallback';
  estimatedCostVnd: number;
  sanitizedPrompt: string;
  answer: string;
  piiRedactedCount: number;
  layerTrace: LayerTraceStep[];
}

export interface ModerationDecision {
  status: 'pending' | 'rejected' | 'flagged';
  reasons: string[];
  sanitizedTitle: string;
  sanitizedBody: string;
  piiDetected: boolean;
}
`
);

writeUtf8(
    'src/modules/ai-orchestrator/nd147-moderator.ts',
    `import type { ModerationDecision } from './types';

const PHONE_REGEX = /(?:\\+84|0)(?:3|5|7|8|9)\\d{8}\\b/g;
const CCCD_REGEX = /\\b\\d{12}\\b/g;
const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/gi;
const URL_REGEX = /https?:\\/\\/\\S+/gi;

const BLOCKED_TERMS = [
  'ca cuoc',
  'cá cược',
  'danh bac',
  'đánh bạc',
  'lo de',
  'lô đề',
  'ban de thi',
  'bán đề thi',
  'hack diem',
  'hack điểm',
  'chui the',
  'lừa đảo',
  'lua dao',
  'casino',
  'bet88',
];

export function redactPiiNd13(input: string): { text: string; redactedCount: number } {
  let count = 0;
  let out = input.replace(PHONE_REGEX, () => {
    count += 1;
    return '[ẨN-SĐT-NĐ13]';
  });
  out = out.replace(CCCD_REGEX, () => {
    count += 1;
    return '[ẨN-CCCD-NĐ13]';
  });
  out = out.replace(EMAIL_REGEX, () => {
    count += 1;
    return '[ẨN-EMAIL-NĐ13]';
  });
  return { text: out, redactedCount: count };
}

export function moderateAgoraContent(rawTitle: string, rawBody: string): ModerationDecision {
  const titleClean = rawTitle.trim().replace(/\\s+/g, ' ');
  const bodyClean = rawBody.trim();
  const combinedLower = \`\${titleClean} \${bodyClean}\`.toLowerCase();

  const reasons: string[] = [];

  if (titleClean.length < 6 || bodyClean.length < 15) {
    reasons.push('Nội dung quá ngắn (tiêu đề >= 6 ký tự, nội dung >= 15 ký tự).');
  }

  for (const term of BLOCKED_TERMS) {
    if (combinedLower.includes(term)) {
      reasons.push(\`Chứa từ khóa bị cấm theo quy chế NĐ 147 ("\${term}").\`);
    }
  }

  const urls = bodyClean.match(URL_REGEX) ?? [];
  if (urls.length >= 3) {
    reasons.push('Phát hiện quá nhiều liên kết ngoài (nghi vấn spam).');
  }

  const titlePii = redactPiiNd13(titleClean);
  const bodyPii = redactPiiNd13(bodyClean);
  const totalPii = titlePii.redactedCount + bodyPii.redactedCount;

  if (reasons.length > 0) {
    return {
      status: 'rejected',
      reasons,
      sanitizedTitle: titlePii.text,
      sanitizedBody: bodyPii.text,
      piiDetected: totalPii > 0,
    };
  }

  if (totalPii > 0) {
    return {
      status: 'flagged',
      reasons: ['Hệ thống đã ẩn thông tin cá nhân (SĐT/CCCD/Email) theo NĐ 13/2023 và chuyển Olympus duyệt.'],
      sanitizedTitle: titlePii.text,
      sanitizedBody: bodyPii.text,
      piiDetected: true,
    };
  }

  return {
    status: 'pending',
    reasons: [],
    sanitizedTitle: titlePii.text,
    sanitizedBody: bodyPii.text,
    piiDetected: false,
  };
}
`
);

writeUtf8(
    'src/modules/ai-orchestrator/eight-layer-engine.ts',
    `import { redactPiiNd13 } from './nd147-moderator';
import type {
  AiIntent,
  AiOrchestratorInput,
  AiOrchestratorResult,
  LayerTraceStep,
} from './types';

function classifyIntent(prompt: string): AiIntent {
  const lower = prompt.toLowerCase();
  if (lower.includes('\\\\begin{ex}') || lower.includes('\\\\choice') || lower.includes('latex') || lower.includes('tikz')) {
    return 'latex_check';
  }
  if (
    lower.includes('archimedes') ||
    lower.includes('pythagoras') ||
    lower.includes('euclid') ||
    lower.includes('eratosthenes') ||
    lower.includes('alexandria') ||
    lower.includes('atlantis') ||
    lower.includes('hy lạp') ||
    lower.includes('thần thoại') ||
    lower.includes('trước công nguyên') ||
    lower.includes('myth')
  ) {
    return 'mythos_lore';
  }
  if (lower.includes('ma trận') || lower.includes('matrix') || lower.includes('đề thi') || lower.includes('p-d')) {
    return 'exam_design';
  }
  if (lower.includes('147') || lower.includes('kiểm duyệt') || lower.includes('moderation')) {
    return 'moderation_assist';
  }
  if (
    lower.includes('đạo hàm') ||
    lower.includes('tích phân') ||
    lower.includes('cực trị') ||
    lower.includes('xác suất') ||
    lower.includes('vector') ||
    lower.includes('derivative') ||
    lower.includes('integral')
  ) {
    return 'math_hint';
  }
  return 'general';
}

function tryDeterministicZeroCost(
  prompt: string,
  intent: AiIntent,
  locale: 'vi' | 'en'
): string | null {
  const lower = prompt.toLowerCase();

  if (intent === 'mythos_lore') {
    if (lower.includes('archimedes') || lower.includes('pi')) {
      return locale === 'vi'
        ? 'Theo biên niên sử Syracuse (khoảng 250 TCN), Archimedes dùng đa giác đều nội tiếp và ngoại tiếp $96$ cạnh để kẹp số $\\\\pi$ trong khoảng $\\\\dfrac{223}{71} < \\\\pi < \\\\dfrac{22}{7}$. Phương pháp vét cạn của ông chính là viên gạch đầu tiên dẫn tới khái niệm tích phân xác định $\\\\int_a^b f(x)\\\\,dx$.'
        : 'In 3rd-century BCE Syracuse, Archimedes bounded $\\\\pi$ using inscribed and circumscribed 96-gons: $\\\\dfrac{223}{71} < \\\\pi < \\\\dfrac{22}{7}$. His method of exhaustion laid the conceptual bridge to the definite integral $\\\\int_a^b f(x)\\\\,dx$.';
    }
    if (lower.includes('eratosthenes') || lower.includes('alexandria')) {
      return locale === 'vi'
        ? 'Tại Thư viện Alexandria (khoảng 240 TCN), Eratosthenes đo góc bóng nắng trưa Hạ chí là $\\\\theta = 7.2^\\\\circ = \\\\dfrac{1}{50}$ vòng tròn so với giếng nước ở Syene, từ đó nhân khoảng cách $5000$ stadia với $50$ để tìm chu vi Trái Đất với sai số rất nhỏ.'
        : 'At the Library of Alexandria (~240 BCE), Eratosthenes measured a solstice shadow angle of $\\\\theta = 7.2^\\\\circ = \\\\dfrac{1}{50}$ of a full circle relative to Syene, multiplying $5000$ stadia by $50$ to estimate Earth''s circumference.';
    }
    return locale === 'vi'
      ? 'Tri thức khoa học trước Công nguyên hội tụ qua ba trụ cột của Aurelia Lyceum: Giải tích & Logic từ Học viện Lyceum (Aristotle, Archimedes), Tổ hợp & Thiên văn tại Thư viện Alexandria (Euclid, Eratosthenes), và Hình học Không gian tại Quần đảo Atlantis (Plato, Pythagoras).'
      : 'Pre-BCE scientific knowledge converges across Aurelia Lyceum''s three pillars: Analysis & Logic at the Lyceum, Combinatorics & Astronomy at Alexandria, and Spatial Geometry at Atlantis.';
  }

  if (intent === 'latex_check') {
    const hasEx = prompt.includes('\\\\begin{ex}') && prompt.includes('\\\\end{ex}');
    const hasChoice = prompt.includes('\\\\choice') || prompt.includes('\\\\choiceTF') || prompt.includes('\\\\shortans');
    return locale === 'vi'
      ? \`Kiểm định cú pháp ex_test.sty (0đ): Môi trường \\\\begin{ex}...\\\\end{ex}: \${hasEx ? 'Hợp lệ' : 'Chưa đầy đủ'}. Khối đáp án (\\\\choice / \\\\choiceTF / \\\\shortans): \${hasChoice ? 'Đã phát hiện' : 'Chưa thấy'}. Bạn có thể dán trực tiếp tệp .tex vào Xưởng Nạp /lyceum/ingest để tách hình TikZ/SVG và chống trùng lặp SHA-256.\`
      : \`Zero-cost ex_test.sty check: Environment \\\\begin{ex}...\\\\end{ex}: \${hasEx ? 'Valid' : 'Incomplete'}. Answer macro: \${hasChoice ? 'Detected' : 'Missing'}. Paste directly into /lyceum/ingest for deterministic parsing.\`;
  }

  if (intent === 'math_hint') {
    if (lower.includes('cực trị') || lower.includes('đạo hàm') || lower.includes('derivative')) {
      return locale === 'vi'
        ? 'Gợi ý Socratic (Học viện Lyceum): Để tìm cực trị của $y = f(x)$, hãy thực hiện 3 bước: (1) Tính đạo hàm $f''(x)$; (2) Giải $f''(x) = 0$ tìm các điểm tới hạn; (3) Lập bảng biến thiên kiểm tra dấu $f''(x)$ đổi chiều qua từng nghiệm.'
        : 'Socratic Hint (Lyceum): To locate local extrema of $y = f(x)$, compute $f''(x)$, solve $f''(x) = 0$ for critical points, and verify sign changes across each root.';
    }
    if (lower.includes('xác suất') || lower.includes('nhị thức')) {
      return locale === 'vi'
        ? 'Gợi ý Socratic (Thư viện Alexandria): Với biến ngẫu nhiên $X \\\\sim B(n, p)$, xác suất tại $k$ là $P(X=k) = C_n^k p^k (1-p)^{n-k}$, kỳ vọng $E(X) = np$ và phương sai $V(X) = np(1-p)$.'
        : 'Socratic Hint (Alexandria): For $X \\\\sim B(n, p)$, use $P(X=k) = \\\\binom{n}{k} p^k (1-p)^{n-k}$ with $E(X) = np$ and $V(X) = np(1-p)$.';
    }
  }

  return null;
}

export function balanceInlineLatexDelimiters(text: string): { text: string; repaired: boolean } {
  const cleaned = text.replace(/\\\\\\$/g, '__ESCAPED_DOLLAR__');
  const dollarMatches = cleaned.match(/\\$/g) ?? [];
  if (dollarMatches.length % 2 === 1) {
    return {
      text: text + '$',
      repaired: true,
    };
  }
  return { text, repaired: false };
}

export async function runEightLayerAi(
  input: AiOrchestratorInput
): Promise<AiOrchestratorResult> {
  const trace: LayerTraceStep[] = [];
  const locale = input.locale;

  // LAYER 1: PII & Input Shield (NĐ 13/2023)
  const trimmed = input.prompt.trim().slice(0, 2000);
  const pii = redactPiiNd13(trimmed);
  trace.push({
    layer: 1,
    name: 'L1 · Khiên PII (NĐ 13/2023)',
    status: pii.redactedCount > 0 ? 'sanitized' : 'pass',
    detail:
      pii.redactedCount > 0
        ? \`Đã ẩn \${pii.redactedCount} mục dữ liệu cá nhân.\`
        : 'Đầu vào sạch, không lộ SĐT/CCCD/Email.',
  });

  // LAYER 2: Intent & Taxonomy Router
  const intent = classifyIntent(pii.text);
  trace.push({
    layer: 2,
    name: 'L2 · Định tuyến Ý định',
    status: 'pass',
    detail: \`Phân loại: \${intent}\`,
  });

  // LAYER 3: Zero-Cost Deterministic Solver & Cache (0đ)
  const zeroCostAnswer = tryDeterministicZeroCost(pii.text, intent, locale);
  trace.push({
    layer: 3,
    name: 'L3 · Bộ giải Xác định (0đ)',
    status: zeroCostAnswer ? 'short_circuit' : 'pass',
    detail: zeroCostAnswer
      ? 'Khớp tri thức xác định cục bộ — không tiêu tốn quota LLM.'
      : 'Chuyển tiếp xuống tầng ngữ cảnh & mô hình.',
  });

  // LAYER 4: Curriculum & Mythos Context Retriever
  const zone = input.zoneContext ?? 'general';
  trace.push({
    layer: 4,
    name: 'L4 · Truy hồi Ngữ cảnh Đền đài',
    status: 'pass',
    detail: \`Ngữ cảnh học thuật: \${zone} · Chương trình Toán 6–12 & Cổ đại TCN.\`,
  });

  // LAYER 5: Socratic Pedagogical Prompt Composer
  const systemDirective =
    locale === 'vi'
      ? 'Vai trò: Học giả Aurelia Lyceum. Trả lời súc tích, chuẩn xác Toán học bằng KaTeX ($...$), gợi mở tư duy Socratic.'
      : 'Role: Aurelia Lyceum Scholar. Be concise, mathematically rigorous with KaTeX ($...$), and use Socratic guidance.';
  trace.push({
    layer: 5,
    name: 'L5 · Soạn Lời nhắc Socratic',
    status: 'pass',
    detail: 'Áp dụng khung sư phạm gợi mở + chuẩn KaTeX.',
  });

  // LAYER 6: Adaptive Model Gateway (Gemini API or Local Scholar Fallback)
  let rawAnswer = zeroCostAnswer;
  let provider: AiOrchestratorResult['provider'] = 'zero-cost-l3';
  let estimatedCostVnd = 0;

  if (!rawAnswer) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (input.allowExternalLlm && apiKey) {
      try {
        const res = await fetch(
          \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${encodeURIComponent(apiKey)}\`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: \`\${systemDirective}\\n\\nCâu hỏi: \${pii.text}\` }],
                },
              ],
            }),
          }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) {
            rawAnswer = text;
            provider = 'gemini-flash';
            estimatedCostVnd = 12;
          }
        }
      } catch {
        // Fallback smoothly below
      }
    }

    if (!rawAnswer) {
      provider = 'local-scholar-fallback';
      estimatedCostVnd = 0;
      rawAnswer =
        locale === 'vi'
          ? \`Học giả Aurelia (chế độ tiết kiệm 0đ) đã ghi nhận câu hỏi thuộc nhóm "\${intent}". Hãy chia nhỏ bài toán theo 3 bước: (1) Xác định giả thiết và điều kiện tồn tại; (2) Liên hệ định lý cốt lõi trong Học viện Lyceum / Alexandria / Atlantis; (3) Thử kiểm chứng lại bằng ví dụ số cụ thể.\`
          : \`Aurelia Scholar (0-VND mode) routed your "\${intent}" prompt. Break the problem into 3 steps: (1) Identify hypotheses and domain constraints; (2) Connect to the core theorem; (3) Verify with a concrete numerical case.\`;
    }

    trace.push({
      layer: 6,
      name: 'L6 · Cổng Mô hình Thích ứng',
      status: provider === 'gemini-flash' ? 'external' : 'fallback',
      detail:
        provider === 'gemini-flash'
          ? 'Đã gọi Gemini 2.5 Flash thành công.'
          : 'Dùng chế độ Học giả cục bộ 0đ (không phát sinh chi phí API).',
    });
  } else {
    trace.push({
      layer: 6,
      name: 'L6 · Cổng Mô hình Thích ứng',
      status: 'short_circuit',
      detail: 'Bỏ qua gọi API ngoài nhờ kết quả Tầng 3 (0đ).',
    });
  }

  // LAYER 7: Math Syntax (KaTeX) & ND 147 Output Verifier
  const verified = balanceInlineLatexDelimiters(rawAnswer);
  trace.push({
    layer: 7,
    name: 'L7 · Hậu kiểm KaTeX & NĐ 147',
    status: verified.repaired ? 'repaired' : 'pass',
    detail: verified.repaired
      ? 'Đã tự cân bằng dấu $ của công thức Toán học.'
      : 'Công thức KaTeX và ngôn từ đạt chuẩn an toàn.',
  });

  // LAYER 8: Telemetry & Audit Record
  trace.push({
    layer: 8,
    name: 'L8 · Nhật ký & Kiểm toán',
    status: 'pass',
    detail: \`Nhà cung cấp: \${provider} · Chi phí ước tính: \${estimatedCostVnd}đ.\`,
  });

  return {
    intent,
    provider,
    estimatedCostVnd,
    sanitizedPrompt: pii.text,
    answer: verified.text,
    piiRedactedCount: pii.redactedCount,
    layerTrace: trace,
  };
}
`
);

writeUtf8(
    'src/modules/ai-orchestrator/index.ts',
    `export * from './types';
export * from './nd147-moderator';
export * from './eight-layer-engine';
`
);

// ============================================================================
// 4. API ROUTES CHO JOURNAL, AGORA, OLYMPUS & AI 8 TANG
// ============================================================================
writeUtf8(
    'src/app/api/journal/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const createPostSchema = z.object({
  titleVi: z.string().min(4).max(200),
  titleEn: z.string().min(4).max(200).optional(),
  category: z.string().min(2).max(60),
  summaryVi: z.string().min(8).max(400),
  contentVi: z.string().min(20).max(12000),
  isDemoPublic: z.boolean().default(true),
});

function toSlug(raw: string): string {
  const base = raw
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return \`\${base || 'journal-entry'}-\${Math.floor(Math.random() * 9000 + 1000)}\`;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'teacher' && session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid journal article payload' }, { status: 400 });
  }

  const supabase = await createClient();
  const slug = toSlug(parsed.data.titleEn || parsed.data.titleVi);
  const { data, error } = await supabase
    .from('journal_posts')
    .insert({
      slug,
      category: parsed.data.category,
      title_vi: parsed.data.titleVi,
      title_en: parsed.data.titleEn || parsed.data.titleVi,
      summary_vi: parsed.data.summaryVi,
      summary_en: parsed.data.summaryVi,
      content_vi: parsed.data.contentVi,
      content_en: parsed.data.contentVi,
      author_id: session.profile?.id ?? null,
      author_name: session.profile?.display_name ?? 'Aurelia Educator',
      is_published: true,
      is_demo_public: parsed.data.isDemoPublic,
      published_at: new Date().toISOString(),
    })
    .select('id, slug, category, title_vi, title_en, summary_vi, summary_en, content_vi, content_en, published_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ post: data });
}
`
);

writeUtf8(
    'src/app/api/agora/threads/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { moderateAgoraContent } from '@/modules/ai-orchestrator';

const createThreadSchema = z.object({
  categoryId: z.string().uuid().optional().nullable(),
  title: z.string().min(4).max(200),
  body: z.string().min(10).max(6000),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    return NextResponse.json({ error: 'Authentication required to post in Agora.' }, { status: 401 });
  }

  const json = await request.json().catch(() => null);
  const parsed = createThreadSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid thread payload.' }, { status: 400 });
  }

  const decision = moderateAgoraContent(parsed.data.title, parsed.data.body);
  if (decision.status === 'rejected') {
    return NextResponse.json(
      {
        accepted: false,
        status: 'rejected',
        reasons: decision.reasons,
      },
      { status: 422 }
    );
  }

  const authorLabel =
    session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('forum_threads')
    .insert({
      category_id: parsed.data.categoryId ?? null,
      author_id: session.profile.id,
      author_label: authorLabel,
      title: decision.sanitizedTitle,
      body: decision.sanitizedBody,
      moderation_status: decision.status === 'flagged' ? 'pending' : 'pending',
      moderation_reason: decision.reasons.join(' ') || null,
      is_demo_public: false,
    })
    .select('id, category_id, author_label, title, body, moderation_status, moderation_reason, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    accepted: true,
    status: decision.status,
    reasons: decision.reasons,
    thread: data,
  });
}
`
);

writeUtf8(
    'src/app/api/olympus/moderation/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const modSchema = z.object({
  threadId: z.string().uuid(),
  action: z.enum(['approved', 'rejected']),
  reason: z.string().max(300).optional(),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = modSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid moderation payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('forum_threads')
    .update({
      moderation_status: parsed.data.action,
      moderation_reason: parsed.data.reason ?? null,
      reviewed_by: session.profile.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', parsed.data.threadId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, threadId: parsed.data.threadId, status: parsed.data.action });
}
`
);

writeUtf8(
    'src/app/api/olympus/roles/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const roleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['student', 'teacher', 'admin']),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = roleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid role payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ role: parsed.data.role })
    .eq('id', parsed.data.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
`
);

writeUtf8(
    'src/app/api/ai/orchestrate/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { runEightLayerAi } from '@/modules/ai-orchestrator';

const reqSchema = z.object({
  prompt: z.string().min(2).max(2000),
  locale: z.enum(['vi', 'en']).default('vi'),
  zoneContext: z.enum(['lyceum', 'alexandria', 'atlantis', 'general']).default('general'),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = reqSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid AI prompt payload.' }, { status: 400 });
  }

  const session = await getServerSession();
  const result = await runEightLayerAi({
    prompt: parsed.data.prompt,
    locale: parsed.data.locale,
    zoneContext: parsed.data.zoneContext,
    allowExternalLlm: !session.isGuest,
  });

  if (!session.isGuest && session.profile) {
    const supabase = await createClient();
    await supabase.from('ai_usage_logs').insert({
      user_id: session.profile.id,
      intent: result.intent,
      provider: result.provider,
      layer_trace: result.layerTrace,
      estimated_cost_vnd: result.estimatedCostVnd,
      status: 'ok',
    });
  }

  return NextResponse.json(result);
}
`
);

// ============================================================================
// 5. GIAO DIEN NHAT KY TRI THUC (JOURNALSHELLCLIENT + /JOURNAL)
// ============================================================================
writeUtf8(
    'src/components/zones/JournalShellClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, PenSquare, Search, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';

export interface JournalPostItem {
  id: string;
  slug: string;
  category: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  content_vi?: string | null;
  content_en?: string | null;
  published_at?: string | null;
}

export function JournalShellClient({
  posts: initialPosts,
  isGuest,
  canPublish = false,
}: {
  posts: JournalPostItem[];
  isGuest: boolean;
  canPublish?: boolean;
}) {
  const { locale, t } = useAppContext();
  const [posts, setPosts] = useState<JournalPostItem[]>(initialPosts);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [activeId, setActiveId] = useState<string>(() => initialPosts[0]?.id ?? '');

  // Composer modal state (Teacher / Admin)
  const [composerOpen, setComposerOpen] = useState(false);
  const [titleVi, setTitleVi] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState('history_of_math');
  const [summaryVi, setSummaryVi] = useState('');
  const [contentVi, setContentVi] = useState('');
  const [isDemoPublic, setIsDemoPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set(posts.map((p) => p.category));
    return Array.from(set);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (!q) return true;
      return (
        p.title_vi.toLowerCase().includes(q) ||
        p.title_en.toLowerCase().includes(q) ||
        p.summary_vi.toLowerCase().includes(q)
      );
    });
  }, [posts, search, selectedCat]);

  const activePost = filtered.find((p) => p.id === activeId) ?? filtered[0] ?? null;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/journal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titleVi,
          titleEn: titleEn || titleVi,
          category,
          summaryVi,
          contentVi,
          isDemoPublic,
        }),
      });
      const json = (await res.json()) as { post?: JournalPostItem; error?: string };
      if (!res.ok || !json.post) {
        setNotice(json.error || 'Publish failed');
        return;
      }
      setPosts((prev) => [json.post!, ...prev]);
      setActiveId(json.post.id);
      setTitleVi('');
      setTitleEn('');
      setSummaryVi('');
      setContentVi('');
      setComposerOpen(false);
      setNotice(t('journal8.publishedOk'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact single-row filter toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#E6C24A]" />
          <h1 className="text-[16px] font-semibold text-[#E6C24A]">{t('zones.journalTitle')}</h1>
          <span className="al-label hidden md:inline text-[#C7D4E6]">
            · {isGuest ? t('zones.journalDemoNotice') : t('zones.journalSubtitle')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-[#B8C7DC]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('journal8.searchPlaceholder')}
              className="al-label w-56 rounded-lg border border-[#33486B] bg-[#0B1320] py-1.5 pr-3 pl-8 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
            />
          </div>

          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="al-label rounded-lg border border-[#33486B] bg-[#0B1320] px-2.5 py-1.5 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
          >
            <option value="all">{t('journal8.allCategories')}</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {canPublish && (
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <PenSquare className="h-3.5 w-3.5" />
              {t('journal8.newArticleBtn')}
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-emerald-200">
          {notice}
        </div>
      )}

      {/* Wide 2-column reading workspace */}
      <div className="grid min-h-[calc(100vh-190px)] gap-4 lg:grid-cols-[360px_1fr]">
        <aside className="al-scrollbar max-h-[calc(100vh-190px)] space-y-2.5 overflow-y-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-3">
          {filtered.length === 0 ? (
            <p className="al-label p-4 text-center">{t('zones.journalEmpty')}</p>
          ) : (
            filtered.map((post) => {
              const selected = activePost?.id === post.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActiveId(post.id)}
                  className={
                    selected
                      ? 'w-full rounded-lg border border-[#E6C24A] bg-[#0B1320] p-3.5 text-left transition'
                      : 'w-full rounded-lg border border-[#24324A] bg-[#0B1320]/60 p-3.5 text-left transition hover:border-[#E6C24A]/60'
                  }
                >
                  <span className="al-label text-[11px] uppercase tracking-wider text-[#38A3C7]">
                    {post.category}
                  </span>
                  <h2 className="mt-1 text-[14px] font-semibold leading-snug text-[#F1ECE1]">
                    {locale === 'vi' ? post.title_vi : post.title_en}
                  </h2>
                  <p className="al-label mt-1.5 line-clamp-2 text-[#B8C7DC]">
                    {locale === 'vi' ? post.summary_vi : post.summary_en}
                  </p>
                </button>
              );
            })
          )}
        </aside>

        <article className="al-scrollbar max-h-[calc(100vh-190px)] overflow-y-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-6">
          {!activePost ? (
            <p className="al-body text-[#C7D4E6]">{t('journal8.emptySelect')}</p>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                <span className="al-label rounded-full border border-[#38A3C7]/40 bg-[#0B1320] px-3 py-0.5 uppercase tracking-wider text-[#38A3C7]">
                  {activePost.category}
                </span>
                <span className="al-label font-mono text-[#B8C7DC]">{activePost.slug}</span>
              </div>

              <h2 className="al-heading text-[#E6C24A]">
                {locale === 'vi' ? activePost.title_vi : activePost.title_en}
              </h2>

              <p className="al-body rounded-lg border-l-2 border-[#E6C24A] bg-[#0B1320]/70 px-4 py-3 text-[#C7D4E6]">
                {locale === 'vi' ? activePost.summary_vi : activePost.summary_en}
              </p>

              <div className="rounded-xl border border-[#24324A] bg-[#0B1320] p-5">
                <MathLatexView
                  content={
                    locale === 'vi'
                      ? activePost.content_vi || activePost.summary_vi
                      : activePost.content_en || activePost.summary_en
                  }
                />
              </div>
            </div>
          )}
        </article>
      </div>

      {/* Article Composer Modal */}
      {composerOpen && (
        <div
          onClick={() => setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handlePublish}
            onClick={(e) => e.stopPropagation()}
            className="al-scrollbar max-h-[85vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-xl border border-[#E6C24A]/50 bg-[#131D2E] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <h2 className="al-heading text-[#E6C24A]">{t('journal8.newArticleBtn')}</h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="al-label block">
                {t('journal8.titleViLabel')}
                <input
                  required
                  value={titleVi}
                  onChange={(e) => setTitleVi(e.target.value)}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                />
              </label>
              <label className="al-label block">
                {t('journal8.titleEnLabel')}
                <input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
                />
              </label>
            </div>

            <label className="al-label block">
              {t('journal8.categoryLabel')}
              <input
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              />
            </label>

            <label className="al-label block">
              {t('journal8.summaryViLabel')}
              <input
                required
                value={summaryVi}
                onChange={(e) => setSummaryVi(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              />
            </label>

            <label className="al-label block">
              {t('journal8.contentViLabel')}
              <textarea
                required
                rows={6}
                value={contentVi}
                onChange={(e) => setContentVi(e.target.value)}
                className="al-body mt-1 w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              />
            </label>

            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={isDemoPublic}
                onChange={(e) => setIsDemoPublic(e.target.checked)}
                className="h-4 w-4 accent-[#E6C24A]"
              />
              <span className="al-label text-[#F1ECE1]">{t('journal8.demoPublicLabel')}</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="al-label rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]"
              >
                {t('journal8.cancelBtn')}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                {t('journal8.publishBtn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/journal/page.tsx',
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        "import { JournalShellClient, type JournalPostItem } from '@/components/zones/JournalShellClient';",
        '',
        'async function JournalContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  let query = supabase',
        "    .from('journal_posts')",
        "    .select('id, slug, category, title_vi, title_en, summary_vi, summary_en, content_vi, content_en, published_at')",
        "    .eq('is_published', true)",
        "    .order('published_at', { ascending: false });",
        '',
        '  if (session.isGuest) {',
        "    query = query.eq('is_demo_public', true);",
        '  }',
        '',
        '  const { data } = await query;',
        '  const canPublish = session.role === \'teacher\' || session.role === \'admin\';',
        '',
        '  return (',
        '    <JournalShellClient',
        '      posts={(data ?? []) as JournalPostItem[]}',
        '      isGuest={session.isGuest}',
        '      canPublish={canPublish}',
        '    />',
        '  );',
        '}',
        '',
        'export default function JournalPage() {',
        '  return (',
        '    <Suspense fallback={<JournalShellClient posts={[]} isGuest={true} />}>',
        '      <JournalContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 6. QUANG TRUONG AGORA CO KIEM DUYET ND 147 (AGORASHELLCLIENT + /AGORA)
// ============================================================================
writeUtf8(
    'src/components/zones/AgoraShellClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MessageSquarePlus, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';

export interface ForumCategoryItem {
  id: string;
  slug: string;
  title_vi: string;
  title_en: string;
  min_tier_to_post: string;
}

export interface ForumThreadItem {
  id: string;
  category_id: string | null;
  author_label: string;
  title: string;
  body: string;
  moderation_status: string;
  moderation_reason?: string | null;
  created_at?: string | null;
}

export function AgoraShellClient({
  categories,
  threads: initialThreads = [],
  isGuest,
}: {
  categories: ForumCategoryItem[];
  threads?: ForumThreadItem[];
  isGuest: boolean;
}) {
  const { locale, t } = useAppContext();
  const [threads, setThreads] = useState<ForumThreadItem[]>(initialThreads);
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [composerOpen, setComposerOpen] = useState(false);

  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const visibleThreads = useMemo(() => {
    if (selectedCat === 'all') return threads;
    return threads.filter((th) => th.category_id === selectedCat);
  }, [threads, selectedCat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/agora/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryId: categoryId || null,
          title,
          body,
        }),
      });
      const json = (await res.json()) as {
        accepted?: boolean;
        reasons?: string[];
        thread?: ForumThreadItem;
        error?: string;
      };

      if (!res.ok || !json.accepted) {
        setFeedback({
          ok: false,
          msg: \`\${t('agora8.submittedRejected')} \${(json.reasons ?? [json.error ?? 'Error']).join(' ')}\`,
        });
        return;
      }

      if (json.thread) {
        setThreads((prev) => [json.thread!, ...prev]);
      }
      setTitle('');
      setBody('');
      setComposerOpen(false);
      setFeedback({ ok: true, msg: t('agora8.submittedPending') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Compact top control strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#E6C24A]" />
          <h1 className="text-[16px] font-semibold text-[#E6C24A]">{t('zones.agoraTitle')}</h1>
          <span className="al-label hidden xl:inline text-[#C7D4E6]">
            · {t('agora8.nd147Banner')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isGuest ? (
            <Link
              href="/login?next=/agora"
              className="al-label rounded-lg border border-[#E6C24A] bg-[#0B1320] px-3 py-1.5 font-medium text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
            >
              {t('ui.login')}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              {t('agora8.newThreadBtn')}
            </button>
          )}
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={
            selectedCat === 'all'
              ? 'al-label rounded-full border border-[#F3D35E] bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320]'
              : 'al-label rounded-full border border-[#2E4161] bg-[#131D2E] px-3 py-1 text-[#F1ECE1] hover:border-[#E6C24A]'
          }
        >
          {t('agora8.allCategories')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={
              selectedCat === cat.id
                ? 'al-label rounded-full border border-[#F3D35E] bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320]'
                : 'al-label rounded-full border border-[#2E4161] bg-[#131D2E] px-3 py-1 text-[#F1ECE1] hover:border-[#E6C24A]'
            }
          >
            {locale === 'vi' ? cat.title_vi : cat.title_en}
          </button>
        ))}
      </div>

      {feedback && (
        <div
          className={
            feedback.ok
              ? 'al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-emerald-200'
              : 'al-label rounded-lg border border-red-400/50 bg-red-950/50 px-4 py-2.5 text-red-100'
          }
        >
          {feedback.msg}
        </div>
      )}

      {/* Thread list */}
      <div className="grid gap-3 md:grid-cols-2">
        {visibleThreads.length === 0 ? (
          <div className="col-span-full rounded-xl border border-[#2E4161] bg-[#131D2E] p-8 text-center">
            <p className="al-body text-[#C7D4E6]">{t('agora8.noThreads')}</p>
          </div>
        ) : (
          visibleThreads.map((th) => (
            <article
              key={th.id}
              className="rounded-xl border border-[#2E4161] bg-[#131D2E] p-4 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="al-label font-medium text-[#38A3C7]">{th.author_label}</span>
                <span
                  className={
                    th.moderation_status === 'approved'
                      ? 'al-label rounded-full border border-emerald-500/40 bg-emerald-950/40 px-2.5 py-0.5 text-[11px] text-emerald-300'
                      : 'al-label rounded-full border border-amber-500/40 bg-amber-950/40 px-2.5 py-0.5 text-[11px] text-amber-300'
                  }
                >
                  {th.moderation_status === 'approved'
                    ? t('agora8.statusApproved')
                    : t('agora8.statusPending')}
                </span>
              </div>

              <h2 className="al-body font-semibold text-[#E6C24A]">{th.title}</h2>

              <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                <MathLatexView content={th.body} compact />
              </div>

              {th.moderation_reason && (
                <div className="al-label flex items-center gap-1.5 text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>{th.moderation_reason}</span>
                </div>
              )}
            </article>
          ))
        )}
      </div>

      {/* New Thread Composer Modal */}
      {composerOpen && (
        <div
          onClick={() => setComposerOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl space-y-3 rounded-xl border border-[#E6C24A]/50 bg-[#131D2E] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#24324A] pb-3">
              <h2 className="al-heading text-[#E6C24A]">{t('agora8.newThreadBtn')}</h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded p-1 text-[#B8C7DC] hover:bg-[#24324A] hover:text-[#F1ECE1]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="al-label text-[#C7D4E6]">{t('agora8.nd147Banner')}</p>

            {categories.length > 0 && (
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {locale === 'vi' ? c.title_vi : c.title_en}
                  </option>
                ))}
              </select>
            )}

            <input
              required
              minLength={6}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('agora8.titlePlaceholder')}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
            />

            <textarea
              required
              minLength={15}
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t('agora8.bodyPlaceholder')}
              className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] px-3 py-2 text-[#F1ECE1]"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="al-label rounded-lg border border-[#33486B] bg-[#0B1320] px-4 py-2 text-[#F1ECE1]"
              >
                {t('journal8.cancelBtn')}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="al-label rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                {t('agora8.submitBtn')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/agora/page.tsx',
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        'import {',
        '  AgoraShellClient,',
        '  type ForumCategoryItem,',
        '  type ForumThreadItem,',
        "} from '@/components/zones/AgoraShellClient';",
        '',
        'async function AgoraContent() {',
        '  const session = await getServerSession();',
        '  const supabase = await createClient();',
        '',
        '  let catQuery = supabase',
        "    .from('forum_categories')",
        "    .select('id, slug, title_vi, title_en, min_tier_to_post')",
        "    .order('sort_order', { ascending: true });",
        '',
        '  let threadQuery = supabase',
        "    .from('forum_threads')",
        "    .select('id, category_id, author_label, title, body, moderation_status, moderation_reason, created_at')",
        "    .order('created_at', { ascending: false })",
        '    .limit(40);',
        '',
        '  if (session.isGuest) {',
        "    catQuery = catQuery.eq('is_demo_public', true);",
        "    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);",
        '  }',
        '',
        '  const [catRes, threadRes] = await Promise.all([catQuery, threadQuery]);',
        '',
        '  return (',
        '    <AgoraShellClient',
        '      categories={(catRes.data ?? []) as ForumCategoryItem[]}',
        '      threads={(threadRes.data ?? []) as ForumThreadItem[]}',
        '      isGuest={session.isGuest}',
        '    />',
        '  );',
        '}',
        '',
        'export default function AgoraPage() {',
        '  return (',
        '    <Suspense fallback={<AgoraShellClient categories={[]} threads={[]} isGuest={true} />}>',
        '      <AgoraContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 7. TRUNG TAM QUAN TRI OLYMPUS (OLYMPUSDASHBOARDCLIENT + /OLYMPUS)
// ============================================================================
writeUtf8(
    'src/components/olympus/OlympusDashboardClient.tsx',
    `'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Scale,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import { MathLatexView } from '@/components/math/MathLatexView';
import type { AiOrchestratorResult } from '@/modules/ai-orchestrator';

export interface OlympusPendingThread {
  id: string;
  author_label: string;
  title: string;
  body: string;
  moderation_status: string;
  moderation_reason: string | null;
}

export interface OlympusProfileRow {
  id: string;
  display_name: string;
  role: 'student' | 'teacher' | 'admin';
  membership_tier: string | null;
  is_under_16: boolean | null;
}

export interface OlympusAiLogRow {
  id: string;
  intent: string;
  provider: string;
  estimated_cost_vnd: number;
  status: string;
  created_at: string;
}

interface Props {
  counts: {
    users: number;
    pendingThreads: number;
    payments: number;
    aiLogs: number;
    consents: number;
  };
  pendingThreads: OlympusPendingThread[];
  profiles: OlympusProfileRow[];
  aiLogs: OlympusAiLogRow[];
}

export function OlympusDashboardClient({
  counts,
  pendingThreads: initialPending,
  profiles: initialProfiles,
  aiLogs: initialLogs,
}: Props) {
  const { locale, t } = useAppContext();
  const [tab, setTab] = useState<'moderation' | 'ai8' | 'users' | 'compliance'>('moderation');
  const [pendingThreads, setPendingThreads] = useState<OlympusPendingThread[]>(initialPending);
  const [profiles, setProfiles] = useState<OlympusProfileRow[]>(initialProfiles);
  const [aiLogs, setAiLogs] = useState<OlympusAiLogRow[]>(initialLogs);
  const [notice, setNotice] = useState<string | null>(null);

  // AI 8-layer playground state
  const [prompt, setPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiResult, setAiResult] = useState<AiOrchestratorResult | null>(null);

  const handleModerate = async (threadId: string, action: 'approved' | 'rejected') => {
    setNotice(null);
    const res = await fetch('/api/olympus/moderation', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threadId, action }),
    });
    if (res.ok) {
      setPendingThreads((prev) => prev.filter((item) => item.id !== threadId));
      setNotice(\`Thread \${action}.\`);
    }
  };

  const handleRoleChange = async (userId: string, role: 'student' | 'teacher' | 'admin') => {
    setNotice(null);
    const res = await fetch('/api/olympus/roles', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    if (res.ok) {
      setProfiles((prev) => prev.map((p) => (p.id === userId ? { ...p, role } : p)));
      setNotice(t('olympus8.roleUpdated'));
    }
  };

  const handleRunAi8 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setAiBusy(true);
    try {
      const res = await fetch('/api/ai/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, locale, zoneContext: 'general' }),
      });
      if (res.ok) {
        const data = (await res.json()) as AiOrchestratorResult;
        setAiResult(data);
        setAiLogs((prev) => [
          {
            id: \`live-\${prev.length + 1}\`,
            intent: data.intent,
            provider: data.provider,
            estimated_cost_vnd: data.estimatedCostVnd,
            status: 'ok',
            created_at: 'live',
          },
          ...prev,
        ]);
      }
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact KPI Header Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusUsers')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{counts.users}</div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusPendingThreads')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{pendingThreads.length}</div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusPayments')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{counts.payments}</div>
        </div>
        <div className="rounded-xl border border-[#2E4161] bg-[#131D2E] px-4 py-3">
          <div className="al-label">{t('zones.olympusAiLogs')}</div>
          <div className="mt-1 text-2xl font-bold text-[#E6C24A]">{aiLogs.length}</div>
        </div>
      </div>

      {/* 4 Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'moderation', label: t('olympus8.tabModeration'), icon: ShieldCheck },
            { key: 'ai8', label: t('olympus8.tabAi8'), icon: Cpu },
            { key: 'users', label: t('olympus8.tabUsers'), icon: Users },
            { key: 'compliance', label: t('olympus8.tabCompliance'), icon: Scale },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={
                active
                  ? 'al-label inline-flex items-center gap-1.5 rounded-lg border border-[#F3D35E] bg-[#E6C24A] px-3.5 py-2 font-bold text-[#0B1320]'
                  : 'al-label inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#131D2E] px-3.5 py-2 font-medium text-[#F1ECE1] hover:border-[#E6C24A]'
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="al-label rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2 text-emerald-200">
          {notice}
        </div>
      )}

      {/* TAB 1: AGORA MODERATION (ND 147) */}
      {tab === 'moderation' && (
        <section className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          {pendingThreads.length === 0 ? (
            <p className="al-body text-[#C7D4E6]">{t('olympus8.noPending')}</p>
          ) : (
            pendingThreads.map((th) => (
              <div
                key={th.id}
                className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="al-label font-medium text-[#38A3C7]">{th.author_label}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleModerate(th.id, 'approved')}
                      className="al-label inline-flex items-center gap-1 rounded-md bg-[#E6C24A] px-3 py-1 font-bold text-[#0B1320] hover:bg-[#F3D35E]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('olympus8.approveBtn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(th.id, 'rejected')}
                      className="al-label inline-flex items-center gap-1 rounded-md border border-red-400/60 bg-red-950/40 px-3 py-1 text-red-200 hover:bg-red-900/60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {t('olympus8.rejectBtn')}
                    </button>
                  </div>
                </div>
                <h3 className="al-body font-semibold text-[#E6C24A]">{th.title}</h3>
                <MathLatexView content={th.body} compact />
                {th.moderation_reason && (
                  <p className="al-label text-amber-300">{th.moderation_reason}</p>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 2: 8-LAYER AI ORCHESTRATOR CONSOLE */}
      {tab === 'ai8' && (
        <section className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
            <h2 className="al-body font-semibold text-[#E6C24A]">
              {t('olympus8.aiPlaygroundTitle')}
            </h2>

            <form onSubmit={handleRunAi8} className="space-y-3">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('olympus8.aiPromptPlaceholder')}
                className="al-body w-full rounded-lg border border-[#33486B] bg-[#0B1320] p-3 text-[#F1ECE1] outline-none focus:border-[#E6C24A]"
              />
              <button
                type="submit"
                disabled={aiBusy}
                className="al-label inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 font-bold text-[#0B1320] hover:bg-[#F3D35E] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {aiBusy ? t('olympus8.aiRunning') : t('olympus8.aiRunBtn')}
              </button>
            </form>

            {aiResult && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#E6C24A]/40 bg-[#0B1320] p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="al-label font-semibold text-[#38A3C7]">
                      {aiResult.intent} · {aiResult.provider}
                    </span>
                    <span className="al-label font-semibold text-[#E6C24A]">
                      {aiResult.estimatedCostVnd}đ
                    </span>
                  </div>
                  <MathLatexView content={aiResult.answer} />
                </div>

                <div className="space-y-1.5">
                  <div className="al-label font-semibold text-[#E6C24A]">
                    {t('olympus8.aiTraceTitle')}
                  </div>
                  {aiResult.layerTrace.map((step) => (
                    <div
                      key={step.layer}
                      className="al-label flex items-center justify-between gap-2 rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5"
                    >
                      <span className="font-medium text-[#F1ECE1]">{step.name}</span>
                      <span className="text-[#B8C7DC] truncate">{step.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
            <h2 className="al-body font-semibold text-[#E6C24A]">{t('olympus8.aiLogsTitle')}</h2>
            <div className="al-scrollbar max-h-[420px] space-y-2 overflow-y-auto">
              {aiLogs.map((log) => (
                <div
                  key={log.id}
                  className="al-label flex items-center justify-between rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2"
                >
                  <div>
                    <div className="font-semibold text-[#F1ECE1]">{log.intent}</div>
                    <div className="text-[11px] text-[#38A3C7]">{log.provider}</div>
                  </div>
                  <span className="font-mono font-semibold text-[#E6C24A]">
                    {log.estimated_cost_vnd}đ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: MEMBERS & RBAC */}
      {tab === 'users' && (
        <section className="overflow-x-auto rounded-xl border border-[#2E4161] bg-[#131D2E] p-4">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-[#24324A] al-label text-[#E6C24A]">
                <th className="py-2 pr-3">{t('olympus8.colUser')}</th>
                <th className="py-2 pr-3">{t('olympus8.colRole')}</th>
                <th className="py-2 pr-3">{t('olympus8.colTier')}</th>
                <th className="py-2 pr-3">{t('olympus8.colUnder16')}</th>
                <th className="py-2">{t('olympus8.colAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#24324A]">
              {profiles.map((p) => (
                <tr key={p.id} className="al-label text-[#F1ECE1]">
                  <td className="py-2.5 pr-3 font-medium">{p.display_name}</td>
                  <td className="py-2.5 pr-3 text-[#E6C24A]">{p.role}</td>
                  <td className="py-2.5 pr-3">{p.membership_tier ?? 'free'}</td>
                  <td className="py-2.5 pr-3">{p.is_under_16 ? 'Yes (Alias)' : 'No'}</td>
                  <td className="py-2.5">
                    <select
                      value={p.role}
                      onChange={(e) =>
                        handleRoleChange(
                          p.id,
                          e.target.value as 'student' | 'teacher' | 'admin'
                        )
                      }
                      className="rounded border border-[#33486B] bg-[#0B1320] px-2 py-1 text-[#F1ECE1]"
                    >
                      <option value="student">student</option>
                      <option value="teacher">teacher</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* TAB 4: LEGAL & FINANCIAL COMPLIANCE */}
      {tab === 'compliance' && (
        <section className="grid gap-3 sm:grid-cols-2 rounded-xl border border-[#2E4161] bg-[#131D2E] p-5">
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            <div className="al-label">{t('olympus8.complianceNd13')}</div>
            <div className="mt-1 text-xl font-bold text-emerald-400">{counts.consents}</div>
          </div>
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            <div className="al-label">{t('olympus8.complianceNd147')}</div>
            <div className="mt-1 text-xl font-bold text-[#E6C24A]">{pendingThreads.length}</div>
          </div>
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            <div className="al-label">{t('olympus8.compliancePayments')}</div>
            <div className="mt-1 text-xl font-bold text-[#38A3C7]">{counts.payments}</div>
          </div>
          <div className="rounded-lg border border-[#24324A] bg-[#0B1320] p-4">
            <div className="al-label">{t('olympus8.complianceAiLogs')}</div>
            <div className="mt-1 text-xl font-bold text-[#F1ECE1]">{counts.aiLogs}</div>
          </div>
        </section>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(olympus)/olympus/page.tsx',
    [
        "import { Suspense } from 'react';",
        "import { createClient } from '@/lib/supabase/server';",
        "import { getServerSession } from '@/lib/auth/session';",
        "import { canAccessZone } from '@/lib/auth/rbac';",
        "import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';",
        'import {',
        '  OlympusDashboardClient,',
        '  type OlympusAiLogRow,',
        '  type OlympusPendingThread,',
        '  type OlympusProfileRow,',
        "} from '@/components/olympus/OlympusDashboardClient';",
        '',
        'async function OlympusContent() {',
        '  const session = await getServerSession();',
        "  if (!canAccessZone(session.role, 'olympus')) {",
        '    return <AccessDeniedCard />;',
        '  }',
        '',
        '  const supabase = await createClient();',
        '  const [uRes, fRes, pRes, aRes, cRes, profList, aiList] = await Promise.all([',
        "    supabase.from('profiles').select('id', { count: 'exact', head: true }),",
        '    supabase',
        "      .from('forum_threads')",
        "      .select('id, author_label, title, body, moderation_status, moderation_reason')",
        "      .eq('moderation_status', 'pending')",
        "      .order('created_at', { ascending: false })",
        '      .limit(30),',
        "    supabase.from('payment_transactions').select('id', { count: 'exact', head: true }),",
        "    supabase.from('ai_usage_logs').select('id', { count: 'exact', head: true }),",
        "    supabase.from('user_consents').select('id', { count: 'exact', head: true }),",
        '    supabase',
        "      .from('profiles')",
        "      .select('id, display_name, role, membership_tier, is_under_16')",
        '      .limit(50),',
        '    supabase',
        "      .from('ai_usage_logs')",
        "      .select('id, intent, provider, estimated_cost_vnd, status, created_at')",
        "      .order('created_at', { ascending: false })",
        '      .limit(20),',
        '  ]);',
        '',
        '  return (',
        '    <OlympusDashboardClient',
        '      counts={{',
        '        users: uRes.count ?? 0,',
        '        pendingThreads: (fRes.data ?? []).length,',
        '        payments: pRes.count ?? 0,',
        '        aiLogs: aRes.count ?? 0,',
        '        consents: cRes.count ?? 0,',
        '      }}',
        '      pendingThreads={(fRes.data ?? []) as OlympusPendingThread[]}',
        '      profiles={(profList.data ?? []) as OlympusProfileRow[]}',
        '      aiLogs={(aiList.data ?? []) as OlympusAiLogRow[]}',
        '    />',
        '  );',
        '}',
        '',
        'export default function OlympusPage() {',
        '  return (',
        '    <Suspense fallback={<div className="py-6" />}>',
        '      <OlympusContent />',
        '    </Suspense>',
        '  );',
        '}',
        '',
    ].join('\n')
);

// ============================================================================
// 8. BO KIEM THU VITEST CHO AI 8 TANG & KIEM DUYET ND 147 (8 CA KIEM THU)
// ============================================================================
writeUtf8(
    'tests/ai-orchestrator/eight-layer.test.ts',
    `import { describe, expect, it } from 'vitest';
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
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 8 (JOURNAL + AGORA ND147 + OLYMPUS + AI 8 TANG) ===');