import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. SUPABASE SQL MIGRATION FOR LESSON LEARNING PATHS & MILESTONE CHALLENGES
// ============================================================================
writeFile(
    'supabase/migrations/20261213_step18_lesson_learning_paths.sql',
    `-- Step 18: Curriculum Learning Paths (Grades 1-12 + University) & Challenges
create table if not exists public.lesson_learning_units (
  id text primary key,
  grade_code text not null,         -- '1'..'12' | 'uni'
  chapter_id text not null,
  lesson_id text not null,
  unit_order int not null default 1,
  problem_type_title text not null,
  theory_markdown text not null default '',
  worked_example_markdown text not null default '',
  video_url text,
  practice_question jsonb not null default '{}'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.curriculum_challenges (
  id text primary key,
  grade_code text not null,
  scope_type text not null,         -- 'lesson' | 'chapter' | 'week' | 'month' | 'ghk1' | 'chk1' | 'ghk2' | 'chk2' | 'cn'
  scope_ref_id text not null,       -- lesson_id, chapter_id, or period code
  title text not null,
  duration_minutes int not null default 15,
  questions_json jsonb not null default '[]'::jsonb,
  exam_room_code text,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_learning_units_lesson
  on public.lesson_learning_units(grade_code, chapter_id, lesson_id, unit_order);

create index if not exists idx_challenges_scope
  on public.curriculum_challenges(grade_code, scope_type, scope_ref_id);

alter table public.lesson_learning_units enable row level security;
alter table public.curriculum_challenges enable row level security;

drop policy if exists "learning_units_read_all" on public.lesson_learning_units;
create policy "learning_units_read_all" on public.lesson_learning_units
  for select using (true);

drop policy if exists "learning_units_write_auth" on public.lesson_learning_units;
create policy "learning_units_write_auth" on public.lesson_learning_units
  for all to authenticated using (true) with check (true);

drop policy if exists "challenges_read_all" on public.curriculum_challenges;
create policy "challenges_read_all" on public.curriculum_challenges
  for select using (true);

drop policy if exists "challenges_write_auth" on public.curriculum_challenges;
create policy "challenges_write_auth" on public.curriculum_challenges
  for all to authenticated using (true) with check (true);
`
);

// ============================================================================
// 2. CURRICULUM ENGINE (GRADES 1-12 + UNIVERSITY + CHALLENGES + YOUTUBE EMBED)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/learning-path-engine.ts',
    `import {
  buildDefaultGrade11TocTree,
  buildDefaultGrade12TocTree,
  type GradeTaxonomyTree,
  type MultiGradeTaxonomyMap,
} from '@/modules/taxonomy-engine/grade12-toc-seed';

export type EducationStageId = 'primary' | 'middle' | 'high' | 'university';

export type ChallengePeriodCode =
  | 'week'
  | 'month'
  | 'ghk1'
  | 'chk1'
  | 'ghk2'
  | 'chk2'
  | 'cn';

export interface PracticeItem {
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface LearningPathUnit {
  id: string;
  problemTypeTitle: string;
  theoryContent: string;
  workedExample: string;
  videoUrl: string;
  practice: PracticeItem;
}

export interface ChallengeSpec {
  id: string;
  title: string;
  durationMinutes: number;
  questions: PracticeItem[];
}

export interface CurriculumLessonNode {
  id: string;
  code: string;
  title: string;
  units: LearningPathUnit[];
  lessonChallenge: ChallengeSpec;
}

export interface CurriculumChapterNode {
  id: string;
  code: string;
  title: string;
  lessons: CurriculumLessonNode[];
  chapterChallenge: ChallengeSpec;
}

export interface CurriculumGradeNode {
  gradeCode: string; // '1'..'12' | 'uni'
  label: string;
  stage: EducationStageId;
  chapters: CurriculumChapterNode[];
}

export interface PeriodicMilestone {
  code: ChallengePeriodCode;
  shortLabel: string;
  fullLabel: string;
  durationMinutes: number;
  description: string;
}

export const EDUCATION_STAGES: { id: EducationStageId; label: string; grades: string[] }[] = [
  { id: 'primary', label: 'Tiểu học (Lớp 1–5)', grades: ['1', '2', '3', '4', '5'] },
  { id: 'middle', label: 'THCS (Lớp 6–9)', grades: ['6', '7', '8', '9'] },
  { id: 'high', label: 'THPT (Lớp 10–12)', grades: ['10', '11', '12'] },
  { id: 'university', label: 'Đại học (Toán Cao cấp)', grades: ['uni'] },
];

export const PERIODIC_MILESTONES: PeriodicMilestone[] = [
  { code: 'week', shortLabel: 'Tuần', fullLabel: 'Thử thách Tuần', durationMinutes: 15, description: 'Tổng ôn kiến thức trọng tâm trong tuần học.' },
  { code: 'month', shortLabel: 'Tháng', fullLabel: 'Thử thách Tháng', durationMinutes: 30, description: 'Hệ thống hóa các bài và dạng toán trong tháng.' },
  { code: 'ghk1', shortLabel: 'GHK1', fullLabel: 'Kiểm tra Giữa HK1', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 1.' },
  { code: 'chk1', shortLabel: 'CHK1', fullLabel: 'Kiểm tra Cuối HK1', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 1.' },
  { code: 'ghk2', shortLabel: 'GHK2', fullLabel: 'Kiểm tra Giữa HK2', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 2.' },
  { code: 'chk2', shortLabel: 'CHK2', fullLabel: 'Kiểm tra Cuối HK2', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 2.' },
  { code: 'cn', shortLabel: 'CN', fullLabel: 'Thử thách Cuối năm', durationMinutes: 90, description: 'Tổng ôn toàn niên học trước khi chuyển cấp/khối.' },
];

export function buildDefaultPractice(topicTitle: string): PracticeItem {
  if (topicTitle.toLowerCase().includes('đơn điệu')) {
    return {
      prompt: 'Cho hàm số $y = x^3 - 3x + 2$. Hàm số nghịch biến trên khoảng nào sau đây?',
      options: ['$(-1; 1)$', '$(-\\\\infty; -1)$', '$(1; +\\\\infty)$', '$(0; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = 3x^2 - 3 < 0 \\\\Leftrightarrow -1 < x < 1$, nên hàm số nghịch biến trên $(-1; 1)$.",
    };
  }
  if (topicTitle.toLowerCase().includes('nguyên hàm')) {
    return {
      prompt: 'Họ nguyên hàm của hàm số $f(x) = 3x^2 + 2x$ là:',
      options: ['$x^3 + x^2 + C$', '$6x + 2 + C$', '$x^3 + 2x^2 + C$', '$3x^3 + x^2 + C$'],
      correctIndex: 0,
      explanation: 'Áp dụng bảng nguyên hàm cơ bản: $\\\\int (3x^2 + 2x)\\\\,dx = x^3 + x^2 + C$.',
    };
  }
  return {
    prompt: 'Bước đầu tiên quan trọng nhất khi ôn tập dạng "' + topicTitle + '" là gì?',
    options: [
      'Xác định điều kiện xác định và nhận diện đúng cấu trúc bài toán',
      'Thay ngẫu nhiên một giá trị vào biểu thức',
      'Bỏ qua giả thiết và chọn đáp án dài nhất',
      'Không cần kiểm tra lại điều kiện nghiệm',
    ],
    correctIndex: 0,
    explanation: 'Luôn kiểm tra điều kiện xác định và nhận diện đúng dạng trước khi biến đổi.',
  };
}

export function buildDefaultUnit(id: string, problemTypeTitle: string, lessonTitle: string): LearningPathUnit {
  const lower = problemTypeTitle.toLowerCase();
  if (lower.includes('đơn điệu')) {
    return {
      id,
      problemTypeTitle,
      theoryContent:
        '**Phương pháp 3 bước:**\\n1. Tìm tập xác định $D$ và tính đạo hàm $y\'$.\\n2. Giải $y\' = 0$ (hoặc tìm điểm không xác định của $y\'$) để lập bảng biến thiên.\\n3. Kết luận khoảng đồng biến ($y\' > 0$) và nghịch biến ($y\' < 0$).',
      workedExample:
        '**Ví dụ:** Xét tính đơn điệu của $y = x^3 - 3x^2 + 1$.\\n- $y\' = 3x^2 - 6x = 0 \\\\Leftrightarrow x = 0$ hoặc $x = 2$.\\n- Hàm số đồng biến trên $(-\\\\infty; 0)$ và $(2; +\\\\infty)$, nghịch biến trên $(0; 2)$.',
      videoUrl: '',
      practice: buildDefaultPractice(problemTypeTitle),
    };
  }

  return {
    id,
    problemTypeTitle,
    theoryContent:
      '**Kiến thức trọng tâm (' +
      lessonTitle +
      '):** Tóm tắt định nghĩa, công thức nền tảng và sơ đồ nhận diện nhanh cho dạng *' +
      problemTypeTitle +
      '*. (Admin có thể bấm "Biên soạn nội dung" để cập nhật chi tiết bằng LaTeX).',
    workedExample:
      '**Ví dụ minh họa:** Trình bày lời giải từng bước chuẩn mực để học sinh tự đối chiếu khi ôn lại kiến thức cũ.',
    videoUrl: '',
    practice: buildDefaultPractice(problemTypeTitle),
  };
}

function convertTocTreeToCurriculumGrade(
  toc: GradeTaxonomyTree,
  stage: EducationStageId
): CurriculumGradeNode {
  return {
    gradeCode: String(toc.grade),
    label: 'Lớp ' + toc.grade,
    stage,
    chapters: toc.chapters.map((ch) => ({
      id: ch.id,
      code: ch.code,
      title: ch.title,
      chapterChallenge: {
        id: 'ch-test-' + ch.id,
        title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
        durationMinutes: 25,
        questions: [buildDefaultPractice(ch.title)],
      },
      lessons: ch.lessons.map((ls) => ({
        id: ls.id,
        code: ls.code,
        title: ls.title,
        lessonChallenge: {
          id: 'ls-test-' + ls.id,
          title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
          durationMinutes: 10,
          questions: [buildDefaultPractice(ls.title)],
        },
        units: ls.problemTypes.map((pt) => buildDefaultUnit(pt.id, pt.title, ls.title)),
      })),
    })),
  };
}

function makeSeedGrade(
  gradeCode: string,
  label: string,
  stage: EducationStageId,
  chapters: Array<{ code: string; title: string; lessons: Array<{ code: string; title: string; types: string[] }> }>
): CurriculumGradeNode {
  return {
    gradeCode,
    label,
    stage,
    chapters: chapters.map((ch, cIdx) => {
      const chId = 'g' + gradeCode + '-ch' + (cIdx + 1);
      return {
        id: chId,
        code: ch.code,
        title: ch.title,
        chapterChallenge: {
          id: 'ch-test-' + chId,
          title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
          durationMinutes: 20,
          questions: [buildDefaultPractice(ch.title)],
        },
        lessons: ch.lessons.map((ls, lIdx) => {
          const lsId = chId + '-b' + (lIdx + 1);
          return {
            id: lsId,
            code: ls.code,
            title: ls.title,
            lessonChallenge: {
              id: 'ls-test-' + lsId,
              title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
              durationMinutes: 10,
              questions: [buildDefaultPractice(ls.title)],
            },
            units: ls.types.map((t, tIdx) => buildDefaultUnit(lsId + '-u' + (tIdx + 1), t, ls.title)),
          };
        }),
      };
    }),
  };
}

export function buildFullCurriculumCatalog(
  overrideMap?: MultiGradeTaxonomyMap
): CurriculumGradeNode[] {
  const grade11Toc = overrideMap?.[11] ?? buildDefaultGrade11TocTree();
  const grade12Toc = overrideMap?.[12] ?? buildDefaultGrade12TocTree();

  const catalog: CurriculumGradeNode[] = [
    makeSeedGrade('1', 'Lớp 1', 'primary', [
      { code: 'Chương I', title: 'Các số từ 0 đến 10 & Phép cộng trừ', lessons: [{ code: 'Bài 1', title: 'Nhận biết số và so sánh', types: ['Đếm và so sánh trong phạm vi 10', 'Phép cộng trừ không nhớ'] }] },
    ]),
    makeSeedGrade('2', 'Lớp 2', 'primary', [
      { code: 'Chương I', title: 'Phép cộng, trừ có nhớ trong phạm vi 100', lessons: [{ code: 'Bài 1', title: 'Ôn tập cộng trừ và giải toán có lời văn', types: ['Cộng trừ có nhớ qua 10', 'Bài toán nhiều hơn, ít hơn'] }] },
    ]),
    makeSeedGrade('3', 'Lớp 3', 'primary', [
      { code: 'Chương I', title: 'Bảng nhân, bảng chia & Hình học phẳng', lessons: [{ code: 'Bài 1', title: 'Nhân chia trong phạm vi 1000', types: ['Tính giá trị biểu thức', 'Chu vi và diện tích hình chữ nhật'] }] },
    ]),
    makeSeedGrade('4', 'Lớp 4', 'primary', [
      { code: 'Chương I', title: 'Số tự nhiên lớn & Phân số', lessons: [{ code: 'Bài 1', title: 'Phân số và tính chất cơ bản', types: ['Rút gọn và quy đồng phân số', 'Tìm hai số khi biết tổng và hiệu'] }] },
    ]),
    makeSeedGrade('5', 'Lớp 5', 'primary', [
      { code: 'Chương I', title: 'Số thập phân & Chuyển động đều', lessons: [{ code: 'Bài 1', title: 'Tỉ số phần trăm và chuyển động', types: ['Tính vận tốc, quãng đường, thời gian', 'Diện tích hình thang, hình tròn'] }] },
    ]),
    makeSeedGrade('6', 'Lớp 6', 'middle', [
      { code: 'Chương I', title: 'Tập hợp số tự nhiên & Chia hết', lessons: [{ code: 'Bài 1', title: 'Số nguyên tố, ƯCLN và BCNN', types: ['Phân tích ra thừa số nguyên tố', 'Ứng dụng ƯCLN và BCNN vào thực tế'] }] },
    ]),
    makeSeedGrade('7', 'Lớp 7', 'middle', [
      { code: 'Chương I', title: 'Số hữu tỉ & Tam giác bằng nhau', lessons: [{ code: 'Bài 1', title: 'Tỉ lệ thức và đại lượng tỉ lệ', types: ['Tính chất dãy tỉ số bằng nhau', 'Chứng minh hai tam giác bằng nhau'] }] },
    ]),
    makeSeedGrade('8', 'Lớp 8', 'middle', [
      { code: 'Chương I', title: 'Đa thức, Hằng đẳng thức & Định lí Thalès', lessons: [{ code: 'Bài 1', title: 'Phân tích đa thức thành nhân tử', types: ['Dùng 7 hằng đẳng thức đáng nhớ', 'Ứng dụng định lí Thalès trong tam giác'] }] },
    ]),
    makeSeedGrade('9', 'Lớp 9', 'middle', [
      { code: 'Chương I', title: 'Phương trình bậc hai & Đường tròn', lessons: [{ code: 'Bài 1', title: 'Hệ thức Viète và hàm số y = ax^2', types: ['Giải phương trình bậc hai và ứng dụng Viète', 'Góc nội tiếp và tứ giác nội tiếp'] }] },
    ]),
    overrideMap?.[10]
      ? convertTocTreeToCurriculumGrade(overrideMap[10], 'high')
      : makeSeedGrade('10', 'Lớp 10', 'high', [
          {
            code: 'Chương I',
            title: 'Mệnh đề và Tập hợp',
            lessons: [
              { code: 'Bài 1', title: 'Mệnh đề', types: ['Xét tính đúng sai và phủ định mệnh đề', 'Mệnh đề kéo theo, tương đương'] },
              { code: 'Bài 2', title: 'Tập hợp và các phép toán trên tập hợp', types: ['Giao, hợp, hiệu của các khoảng số thực', 'Bài toán thực tế dùng biểu đồ Ven'] },
            ],
          },
          {
            code: 'Chương II',
            title: 'Bất phương trình và hệ BPT bậc nhất hai ẩn',
            lessons: [
              { code: 'Bài 3', title: 'Miền nghiệm và bài toán tối ưu tuyến tính', types: ['Biểu diễn miền nghiệm trên mặt phẳng tọa độ', 'Tìm GTLN - GTNN hàm mục tiêu'] },
            ],
          },
        ]),
    convertTocTreeToCurriculumGrade(grade11Toc, 'high'),
    convertTocTreeToCurriculumGrade(grade12Toc, 'high'),
    makeSeedGrade('uni', 'Đại học', 'university', [
      {
        code: 'Học phần I',
        title: 'Giải tích 1 & 2 (Vi tích phân hàm một biến & nhiều biến)',
        lessons: [
          { code: 'Chủ đề 1', title: 'Giới hạn, Khai triển Taylor và Chuỗi số', types: ['Khai triển Taylor - Maclaurin tính giới hạn', 'Tiêu chuẩn hội tụ của chuỗi số dương'] },
          { code: 'Chủ đề 2', title: 'Tích phân bội và Phương trình vi phân', types: ['Tính tích phân kép trong tọa độ cực', 'Giải phương trình vi phân tuyến tính cấp 1, cấp 2'] },
        ],
      },
      {
        code: 'Học phần II',
        title: 'Đại số tuyến tính & Xác suất Thống kê',
        lessons: [
          { code: 'Chủ đề 3', title: 'Ma trận, Định thức và Không gian Vectơ', types: ['Chéo hóa ma trận và trị riêng, vectơ riêng', 'Giải hệ phương trình tuyến tính bằng Gauss'] },
        ],
      },
    ]),
  ];

  // Apply overrides for Grades 1-9 if present
  if (overrideMap) {
    for (let g = 1; g <= 9; g++) {
      const custom = overrideMap[g];
      if (custom && custom.chapters.length > 0) {
        const idx = catalog.findIndex((item) => item.gradeCode === String(g));
        if (idx !== -1) {
          catalog[idx] = convertTocTreeToCurriculumGrade(custom, g <= 5 ? 'primary' : 'middle');
        }
      }
    }
  }

  return catalog;
}

/**
 * Converts a YouTube share/watch/shorts URL into a safe embed URL.
 * Returns null if URL is not YouTube (caller can render direct video/link).
 */
export function toYouTubeEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return 'https://www.youtube.com/embed/' + videoId;
  } catch {
    return null;
  }
}
`
);

// ============================================================================
// 3. INTERACTIVE 2-COLUMN KNOWLEDGE TREE & LEARNING PATH CLIENT
// ============================================================================
writeFile(
    'src/components/lyceum/KnowledgeTreeHubClient.tsx',
    `'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  GraduationCap,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  Video,
} from 'lucide-react';
import {
  EDUCATION_STAGES,
  PERIODIC_MILESTONES,
  buildDefaultUnit,
  buildFullCurriculumCatalog,
  toYouTubeEmbedUrl,
  type ChallengePeriodCode,
  type CurriculumChapterNode,
  type CurriculumGradeNode,
  type CurriculumLessonNode,
  type LearningPathUnit,
} from '@/modules/knowledge-tree/learning-path-engine';
import type { MultiGradeTaxonomyMap } from '@/modules/taxonomy-engine/grade12-toc-seed';
import { MathLatexView } from '@/components/math/MathLatexView';

const TAXONOMY_STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v1';

interface Props {
  isAdminEditor: boolean;
  viewerName: string;
}

export function KnowledgeTreeHubClient({ isAdminEditor, viewerName }: Props) {
  const [catalog, setCatalog] = useState<CurriculumGradeNode[]>(() => buildFullCurriculumCatalog());
  const [selectedGradeCode, setSelectedGradeCode] = useState<string>('12');
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    'c12-ch1': true,
    'c11-ch1': true,
  });
  const [selectedChapterId, setSelectedChapterId] = useState<string>('c12-ch1');
  const [selectedLessonId, setSelectedLessonId] = useState<string>('c12-b1');

  const [editMode, setEditMode] = useState<boolean>(false);
  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);
  const [activeChallengeScope, setActiveChallengeScope] = useState<'none' | 'lesson' | 'chapter'>('none');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedAnswers, setCheckedAnswers] = useState<Record<string, boolean>>({});
  const [newUnitTitle, setNewUnitTitle] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedPathsRaw = window.localStorage.getItem(LEARNING_PATH_STORAGE_KEY);
        if (savedPathsRaw) {
          const parsed = JSON.parse(savedPathsRaw) as CurriculumGradeNode[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCatalog(parsed);
            return;
          }
        }
        const savedTaxRaw = window.localStorage.getItem(TAXONOMY_STORAGE_KEY);
        if (savedTaxRaw) {
          const taxMap = JSON.parse(savedTaxRaw) as MultiGradeTaxonomyMap;
          setCatalog(buildFullCurriculumCatalog(taxMap));
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistCatalog = (next: CurriculumGradeNode[], msg?: string) => {
    setCatalog(next);
    try {
      window.localStorage.setItem(LEARNING_PATH_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    if (msg) setStatusNotice(msg);
  };

  const activeGrade: CurriculumGradeNode = useMemo(
    () => catalog.find((g) => g.gradeCode === selectedGradeCode) ?? catalog[0],
    [catalog, selectedGradeCode]
  );

  const activeChapter: CurriculumChapterNode | undefined = useMemo(
    () => activeGrade.chapters.find((c) => c.id === selectedChapterId) ?? activeGrade.chapters[0],
    [activeGrade, selectedChapterId]
  );

  const activeLesson: CurriculumLessonNode | undefined = useMemo(
    () => activeChapter?.lessons.find((l) => l.id === selectedLessonId) ?? activeChapter?.lessons[0],
    [activeChapter, selectedLessonId]
  );

  const handleSelectGrade = (gradeCode: string) => {
    setSelectedGradeCode(gradeCode);
    setActivePeriod(null);
    setActiveChallengeScope('none');
    const found = catalog.find((g) => g.gradeCode === gradeCode);
    const firstCh = found?.chapters[0];
    const firstLs = firstCh?.lessons[0];
    if (firstCh) {
      setSelectedChapterId(firstCh.id);
      setExpandedChapters((prev) => ({ ...prev, [firstCh.id]: true }));
    }
    if (firstLs) {
      setSelectedLessonId(firstLs.id);
    }
  };

  const handleSelectLesson = (chapterId: string, lessonId: string) => {
    setSelectedChapterId(chapterId);
    setSelectedLessonId(lessonId);
    setActivePeriod(null);
    setActiveChallengeScope('none');
  };

  const updateActiveLessonUnits = (
    updater: (units: LearningPathUnit[]) => LearningPathUnit[],
    notice?: string
  ) => {
    if (!activeChapter || !activeLesson) return;
    const next = catalog.map((g) =>
      g.gradeCode !== activeGrade.gradeCode
        ? g
        : {
            ...g,
            chapters: g.chapters.map((ch) =>
              ch.id !== activeChapter.id
                ? ch
                : {
                    ...ch,
                    lessons: ch.lessons.map((ls) =>
                      ls.id !== activeLesson.id ? ls : { ...ls, units: updater(ls.units) }
                    ),
                  }
            ),
          }
    );
    persistCatalog(next, notice);
  };

  const handleAddUnit = () => {
    const title = newUnitTitle.trim();
    if (!title || !activeLesson) return;
    const unit = buildDefaultUnit('unit-' + Date.now().toString(36), title, activeLesson.title);
    updateActiveLessonUnits((units) => [...units, unit], 'Đã thêm dạng toán: ' + title);
    setNewUnitTitle('');
  };

  const handleUpdateUnitField = <K extends keyof LearningPathUnit>(
    unitId: string,
    field: K,
    value: LearningPathUnit[K]
  ) => {
    updateActiveLessonUnits((units) =>
      units.map((u) => (u.id !== unitId ? u : { ...u, [field]: value }))
    );
  };

  const handleDeleteUnit = (unitId: string) => {
    updateActiveLessonUnits(
      (units) => units.filter((u) => u.id !== unitId),
      'Đã xóa dạng toán khỏi lộ trình bài học.'
    );
  };

  const activeMilestone = useMemo(
    () => PERIODIC_MILESTONES.find((m) => m.code === activePeriod) ?? null,
    [activePeriod]
  );

  return (
    <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-5 text-[#F1ECE1]">
      {/* Compact Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] px-5 py-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E6C24A]">
            <GraduationCap className="h-4 w-4" />
            <span>Cây Tri thức & Lộ trình Ôn tập (Lớp 1 → Đại học)</span>
          </div>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Tra cứu nhanh kiến thức cũ theo Chương · Bài · Dạng toán · Ví dụ · Video · Thử thách định kỳ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isAdminEditor && (
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ' +
                (editMode
                  ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                  : 'border-[#E6C24A]/60 bg-[#E6C24A] text-[#0B1320]')
              }
            >
              {editMode ? <Save className="h-3.5 w-3.5" /> : <Edit3 className="h-3.5 w-3.5" />}
              <span>{editMode ? 'Đang bật Biên soạn (Admin)' : 'Biên soạn nội dung (Admin)'}</span>
            </button>
          )}
          <span className="rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-[11px] text-[#94A3B8]">
            {viewerName}
          </span>
        </div>
      </div>

      {/* Periodic Challenges Strip (Tuần / Tháng / GHK1 / CHK1 / GHK2 / CHK2 / CN) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#0B1320]/90 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
          <Calendar className="h-3.5 w-3.5" />
          <span>Thử thách định kỳ ({activeGrade.label}):</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PERIODIC_MILESTONES.map((m) => {
            const active = activePeriod === m.code;
            return (
              <button
                key={m.code}
                type="button"
                onClick={() => {
                  setActivePeriod(active ? null : m.code);
                  setActiveChallengeScope('none');
                }}
                className={
                  'rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ' +
                  (active
                    ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                    : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1] hover:border-[#E6C24A]/60')
                }
              >
                {m.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {statusNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Curriculum Tree (Grades 1..12 + University) */}
        <aside className="al-scrollbar max-h-[76vh] space-y-3 overflow-y-auto rounded-2xl border border-[#24324A] bg-[#0B1320]/95 p-3.5 lg:col-span-4">
          <div className="space-y-2 border-b border-[#24324A] pb-3">
            {EDUCATION_STAGES.map((stage) => (
              <div key={stage.id} className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {stage.label}
                </div>
                <div className="flex flex-wrap gap-1">
                  {stage.grades.map((gCode) => {
                    const active = selectedGradeCode === gCode;
                    return (
                      <button
                        key={gCode}
                        type="button"
                        onClick={() => handleSelectGrade(gCode)}
                        className={
                          'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ' +
                          (active
                            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                            : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/85 hover:border-[#E6C24A]/50')
                        }
                      >
                        {gCode === 'uni' ? 'Đại học' : 'L' + gCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Chapters & Lessons Accordion */}
          <div className="space-y-2">
            {activeGrade.chapters.map((ch) => {
              const isOpen = Boolean(expandedChapters[ch.id] || ch.id === activeChapter?.id);
              return (
                <div
                  key={ch.id}
                  className="overflow-hidden rounded-xl border border-[#24324A] bg-[#131D2E]/80"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                    }
                    className="flex w-full items-start justify-between gap-2 px-3 py-2 text-left hover:bg-[#1A2740]"
                  >
                    <div className="text-xs">
                      <span className="font-bold text-[#E6C24A]">{ch.code}. </span>
                      <span className="font-semibold text-white">{ch.title}</span>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C24A]" />
                    ) : (
                      <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="space-y-1 border-t border-[#24324A] bg-[#0B1320]/70 p-2">
                      {ch.lessons.map((ls) => {
                        const isSelected = activeLesson?.id === ls.id && !activePeriod;
                        return (
                          <button
                            key={ls.id}
                            type="button"
                            onClick={() => handleSelectLesson(ch.id, ls.id)}
                            className={
                              'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ' +
                              (isSelected
                                ? 'bg-[#E6C24A]/18 font-semibold text-[#E6C24A] ring-1 ring-[#E6C24A]/50'
                                : 'text-[#F1ECE1]/85 hover:bg-[#131D2E]')
                            }
                          >
                            <span className="truncate">
                              {ls.code}. {ls.title}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-[#94A3B8]">
                              {ls.units.length} dạng
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedChapterId(ch.id);
                          setActivePeriod(null);
                          setActiveChallengeScope('chapter');
                        }}
                        className="mt-1 flex w-full items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-950/25 px-2.5 py-1.5 text-left text-[11px] font-semibold text-amber-300 hover:bg-amber-950/45"
                      >
                        <Trophy className="h-3.5 w-3.5 shrink-0" />
                        <span>Thử thách cuối {ch.code}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* RIGHT COLUMN: Learning Path by Lesson / Milestone Challenge */}
        <section className="space-y-4 lg:col-span-8">
          {activeMilestone ? (
            <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                <div>
                  <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                    {activeGrade.label} · {activeMilestone.shortLabel}
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-white">{activeMilestone.fullLabel}</h2>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">{activeMilestone.description}</p>
                </div>
                <span className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 font-mono text-xs text-[#E6C24A]">
                  Thời lượng: {activeMilestone.durationMinutes} phút
                </span>
              </div>

              <div className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-4 text-xs leading-relaxed text-[#F1ECE1]">
                Khu vực thử thách định kỳ này liên kết trực tiếp với **Xưởng Ma trận & Ngân hàng câu hỏi** của {activeGrade.label}. Học sinh làm đề tổng hợp theo mốc thời điểm **{activeMilestone.fullLabel}** để rà soát lỗ hổng kiến thức và cập nhật chỉ số $p\\text{--}d$.
              </div>

              <button
                type="button"
                onClick={() => setActivePeriod(null)}
                className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#E6C24A] hover:border-[#E6C24A]"
              >
                Quay lại Lộ trình bài học
              </button>
            </div>
          ) : activeChallengeScope !== 'none' && activeChapter && activeLesson ? (
            <div className="space-y-4 rounded-2xl border border-amber-400/45 bg-[#131D2E] p-5">
              {(() => {
                const spec =
                  activeChallengeScope === 'chapter'
                    ? activeChapter.chapterChallenge
                    : activeLesson.lessonChallenge;
                const q = spec.questions[0];
                const qKey = 'challenge-' + spec.id;
                const picked = selectedAnswers[qKey];
                const checked = checkedAnswers[qKey];
                return (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-3">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                          <Trophy className="h-3 w-3" />
                          <span>
                            {activeChallengeScope === 'chapter' ? 'Thử thách Chương' : 'Thử thách cuối Bài'}
                          </span>
                        </span>
                        <h2 className="mt-1 text-base font-bold text-white">{spec.title}</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveChallengeScope('none')}
                        className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1 text-xs text-[#94A3B8] hover:text-white"
                      >
                        Quay lại Bài học
                      </button>
                    </div>

                    {q && (
                      <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-4 text-xs">
                        <div className="font-medium text-white">
                          <MathLatexView content={q.prompt} compact />
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {q.options.map((opt, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [qKey]: idx }))
                              }
                              className={
                                'rounded-lg border px-3 py-2 text-left transition ' +
                                (picked === idx
                                  ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                              }
                            >
                              <span className="mr-1.5 font-bold text-[#E6C24A]">
                                {String.fromCharCode(65 + idx)}.
                              </span>
                              <span className="inline-block align-middle">
                                <MathLatexView content={opt} compact richMode={false} />
                              </span>
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={picked === undefined}
                          onClick={() =>
                            setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                          }
                          className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                        >
                          Chấm thử thách
                        </button>
                        {checked && (
                          <div
                            className={
                              'rounded-lg border px-3 py-2 text-xs ' +
                              (picked === q.correctIndex
                                ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                                : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                            }
                          >
                            <div className="font-bold">
                              {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — xem lại hướng dẫn:'}
                            </div>
                            <MathLatexView content={q.explanation} compact richMode={false} />
                          </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          ) : activeChapter && activeLesson ? (
            <>
              {/* Lesson Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4">
                <div>
                  <div className="text-[11px] font-semibold text-[#E6C24A]">
                    {activeGrade.label} · {activeChapter.code}: {activeChapter.title}
                  </div>
                  <h2 className="mt-0.5 text-lg font-bold text-white">
                    {activeLesson.code}. {activeLesson.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveChallengeScope('lesson')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
                >
                  <Trophy className="h-3.5 w-3.5" />
                  <span>Thử thách cuối Bài</span>
                </button>
              </div>

              {/* Learning Path Units (Each Unit = 1 Dạng toán) */}
              <div className="space-y-4">
                {activeLesson.units.map((unit, idx) => {
                  const embedUrl = toYouTubeEmbedUrl(unit.videoUrl);
                  const qKey = 'unit-' + unit.id;
                  const picked = selectedAnswers[qKey];
                  const checked = checkedAnswers[qKey];

                  return (
                    <article
                      key={unit.id}
                      className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#E6C24A]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                            Chặng {idx + 1}
                          </span>
                          <h3 className="text-sm font-bold text-white">{unit.problemTypeTitle}</h3>
                        </div>
                        {editMode && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUnit(unit.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Xóa dạng</span>
                          </button>
                        )}
                      </div>

                      {editMode ? (
                        <div className="space-y-2.5 text-xs">
                          <label className="block space-y-1">
                            <span className="text-[#94A3B8]">Tên Dạng toán</span>
                            <input
                              type="text"
                              value={unit.problemTypeTitle}
                              onChange={(e) =>
                                handleUpdateUnitField(unit.id, 'problemTypeTitle', e.target.value)
                              }
                              className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[#94A3B8]">1. Nội dung bài học & Phương pháp (hỗ trợ LaTeX $...$)</span>
                            <textarea
                              rows={3}
                              value={unit.theoryContent}
                              onChange={(e) =>
                                handleUpdateUnitField(unit.id, 'theoryContent', e.target.value)
                              }
                              className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[#94A3B8]">2. Ví dụ minh họa (hỗ trợ LaTeX $...$)</span>
                            <textarea
                              rows={3}
                              value={unit.workedExample}
                              onChange={(e) =>
                                handleUpdateUnitField(unit.id, 'workedExample', e.target.value)
                              }
                              className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-2.5 text-[#F1ECE1]"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[#94A3B8]">3. Link Video bài giảng (YouTube / MP4 — để trống nếu chưa có)</span>
                            <input
                              type="url"
                              value={unit.videoUrl}
                              onChange={(e) =>
                                handleUpdateUnitField(unit.id, 'videoUrl', e.target.value)
                              }
                              placeholder="https://www.youtube.com/watch?v=..."
                              className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1]"
                            />
                          </label>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {/* 1. Nội dung bài học */}
                          <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-[#E6C24A]">
                              <BookOpen className="h-3.5 w-3.5" />
                              <span>1. Nội dung bài học</span>
                            </div>
                            <div className="leading-relaxed text-[#F1ECE1]/95">
                              <MathLatexView content={unit.theoryContent} compact />
                            </div>
                          </div>

                          {/* 2. Ví dụ minh họa */}
                          <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-sky-300">
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>2. Ví dụ minh họa</span>
                            </div>
                            <div className="leading-relaxed text-[#F1ECE1]/95">
                              <MathLatexView content={unit.workedExample} compact />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 3. Video bài giảng (nếu có) */}
                      {!editMode && unit.videoUrl.trim() && (
                        <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-purple-300">
                            <Video className="h-3.5 w-3.5" />
                            <span>3. Video bài giảng & mô phỏng</span>
                          </div>
                          {embedUrl ? (
                            <div className="aspect-video w-full overflow-hidden rounded-lg border border-[#24324A]">
                              <iframe
                                src={embedUrl}
                                title={unit.problemTypeTitle}
                                className="h-full w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <a
                              href={unit.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-sky-300 underline"
                            >
                              Mở video bài giảng: {unit.videoUrl}
                            </a>
                          )}
                        </div>
                      )}

                      {/* 4. Bài tập thử sức */}
                      <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-3 text-xs">
                        <div className="font-semibold text-emerald-300">4. Bài tập thử sức</div>
                        <div className="text-[#F1ECE1]">
                          <MathLatexView content={unit.practice.prompt} compact />
                        </div>
                        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                          {unit.practice.options.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [qKey]: oIdx }))
                              }
                              className={
                                'rounded-lg border px-2.5 py-1.5 text-left transition ' +
                                (picked === oIdx
                                  ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                                  : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                              }
                            >
                              <span className="mr-1.5 font-bold text-[#E6C24A]">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              <span className="inline-block align-middle">
                                <MathLatexView content={opt} compact richMode={false} />
                              </span>
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={picked === undefined}
                            onClick={() =>
                              setCheckedAnswers((prev) => ({ ...prev, [qKey]: true }))
                            }
                            className="rounded-lg bg-[#E6C24A] px-3 py-1 text-[11px] font-bold text-[#0B1320] disabled:opacity-50"
                          >
                            Kiểm tra đáp án
                          </button>
                          {checked && (
                            <span
                              className={
                                'text-[11px] font-semibold ' +
                                (picked === unit.practice.correctIndex
                                  ? 'text-emerald-300'
                                  : 'text-rose-300')
                              }
                            >
                              {picked === unit.practice.correctIndex
                                ? 'Đúng rồi!'
                                : 'Chưa chính xác — xem gợi ý bên dưới'}
                            </span>
                          )}
                        </div>
                        {checked && (
                          <div className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-2 text-[11px] text-[#F1ECE1]/90">
                            <MathLatexView content={unit.practice.explanation} compact richMode={false} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Admin Add New Problem Type Bar */}
              {editMode && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-[#E6C24A]/50 bg-[#0B1320]/80 p-3.5">
                  <input
                    type="text"
                    value={newUnitTitle}
                    onChange={(e) => setNewUnitTitle(e.target.value)}
                    placeholder="Nhập tên Dạng toán mới muốn bổ sung vào bài học này..."
                    className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1]"
                  />
                  <button
                    type="button"
                    onClick={handleAddUnit}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Thêm Dạng toán</span>
                  </button>
                </div>
              )}

              {/* End-of-Lesson & End-of-Chapter Challenge Cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setActiveChallengeScope('lesson')}
                  className="flex items-center justify-between rounded-2xl border border-[#E6C24A]/40 bg-[#131D2E] p-4 text-left transition hover:border-[#E6C24A]"
                >
                  <div>
                    <div className="text-xs font-bold text-[#E6C24A]">Thử thách cuối Bài</div>
                    <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                      Tổng hợp nhanh kiến thức của {activeLesson.code}
                    </div>
                  </div>
                  <Trophy className="h-5 w-5 text-[#E6C24A]" />
                </button>

                <button
                  type="button"
                  onClick={() => setActiveChallengeScope('chapter')}
                  className="flex items-center justify-between rounded-2xl border border-amber-400/40 bg-[#131D2E] p-4 text-left transition hover:border-amber-300"
                >
                  <div>
                    <div className="text-xs font-bold text-amber-300">Thử thách cuối {activeChapter.code}</div>
                    <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                      Đánh giá tổng thể toàn chương trước khi sang chương mới
                    </div>
                  </div>
                  <Trophy className="h-5 w-5 text-amber-300" />
                </button>
              </div>
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 4. ROUTE /lyceum/knowledge-tree (WRAPPED IN SUSPENSE FOR NEXT 16)
// ============================================================================
writeFile(
    'src/app/(lyceum)/lyceum/knowledge-tree/page.tsx',
    `import React, { Suspense } from 'react';
import { getServerSession } from '@/lib/auth/session';
import { KnowledgeTreeHubClient } from '@/components/lyceum/KnowledgeTreeHubClient';

async function KnowledgeTreeGate() {
  const session = await getServerSession();
  const isAdminEditor =
    session.role === 'admin' ||
    session.role === 'teacher' ||
    process.env.NODE_ENV !== 'production';
  const viewerName =
    session.profile?.display_name ||
    session.email ||
    'Chế độ Ôn tập Khách';

  return <KnowledgeTreeHubClient isAdminEditor={isAdminEditor} viewerName={viewerName} />;
}

export default function LyceumKnowledgeTreePage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[#94A3B8]">Đang tải Cây Tri thức...</div>}>
      <KnowledgeTreeGate />
    </Suspense>
  );
}
`
);

// ============================================================================
// 5. ADD BUTTON IN /lyceum PAGE TO OPEN /lyceum/knowledge-tree
// ============================================================================
function patchLyceumHomeButton() {
    const rel = 'src/app/(lyceum)/lyceum/page.tsx';
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return;
    let src = readClean(rel);
    if (src.includes('/lyceum/knowledge-tree')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    const matrixLinkPattern = /(<Link[^>]*href=["']\/lyceum\/matrix["'][\s\S]*?<\/Link>)/;
    if (!matrixLinkPattern.test(src)) {
        console.log('[WARN] Khong tim thay Link /lyceum/matrix trong', rel);
        return;
    }

    const newButton = `
        <Link
          href="/lyceum/knowledge-tree"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E6C24A]/60 bg-[#0B1320] px-4 py-2 text-xs font-bold text-[#E6C24A] transition hover:bg-[#131D2E]"
        >
          <span>Cây Tri thức & Lộ trình (Lớp 1 → ĐH)</span>
        </Link>`;

    src = src.replace(matrixLinkPattern, '$1' + newButton);
    fs.writeFileSync(full, src, 'utf8');
    console.log('[PATCH]', rel);
}

// ============================================================================
// 6. VITEST UNIT TESTS FOR STEP 18
// ============================================================================
writeFile(
    'tests/knowledge-tree/step18-knowledge-tree.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  PERIODIC_MILESTONES,
  buildFullCurriculumCatalog,
  toYouTubeEmbedUrl,
} from '@/modules/knowledge-tree/learning-path-engine';

describe('Step 18 — Knowledge Tree (Grades 1..12 + University) & Learning Paths', () => {
  it('builds complete catalog spanning Grades 1 to 12 plus University', () => {
    const catalog = buildFullCurriculumCatalog();
    expect(catalog.length).toBe(13);
    expect(catalog[0].gradeCode).toBe('1');
    expect(catalog[11].gradeCode).toBe('12');
    expect(catalog[12].gradeCode).toBe('uni');
    expect(catalog[11].chapters.length).toBe(6);
    expect(catalog[10].chapters.length).toBe(9);
  });

  it('includes all periodic challenge milestones (week, month, GHK1..CN)', () => {
    const codes = PERIODIC_MILESTONES.map((m) => m.code);
    expect(codes).toEqual(['week', 'month', 'ghk1', 'chk1', 'ghk2', 'chk2', 'cn']);
  });

  it('converts YouTube watch, short, and share URLs into safe embed URLs', () => {
    expect(toYouTubeEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(
      'https://www.youtube.com/embed/dQw4w9WgXcQ'
    );
    expect(toYouTubeEmbedUrl('https://example.com/video.mp4')).toBeNull();
  });
});
`
);

patchLyceumHomeButton();

console.log('\n=== HOAN TAT BOOTSTRAP STEP 18 (CAY TRI THUC LOP 1 -> DAI HOC & LO TRINH ON TAP) ===');