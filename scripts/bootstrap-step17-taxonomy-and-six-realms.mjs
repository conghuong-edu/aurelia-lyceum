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
    const fullPath = path.join(ROOT, relPath);
    return fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. SUPABASE SQL MIGRATION FOR MULTI-TREE KNOWLEDGE TAXONOMY (GRADES 1-12)
// ============================================================================
writeFile(
    'supabase/migrations/20261213_step17_knowledge_trees.sql',
    `-- Step 17: Multi-Tree Math Knowledge Taxonomy (Grades 1-12) & Problem Types
create table if not exists public.knowledge_trees (
  id text primary key,
  slug text not null unique,
  title_vi text not null,
  title_en text not null,
  tree_kind text not null default 'curriculum', -- curriculum | topic | exam_prep
  grade_min int not null default 1,
  grade_max int not null default 12,
  updated_at timestamptz not null default now()
);

create table if not exists public.knowledge_nodes (
  id text primary key,
  tree_id text not null references public.knowledge_trees(id) on delete cascade,
  parent_id text references public.knowledge_nodes(id) on delete cascade,
  level_type text not null, -- grade | chapter | lesson | problem_type | difficulty
  math_branch text not null default 'calculus', -- arithmetic | algebra | geometry | calculus | combinatorics
  grade_level int not null default 12,
  code text not null,
  title_vi text not null,
  title_en text not null,
  page_ref text,
  difficulty_levels jsonb not null default '["NB","TH","VD","VDC"]'::jsonb,
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_knowledge_nodes_tree_parent
  on public.knowledge_nodes(tree_id, parent_id, sort_order);

alter table public.knowledge_trees enable row level security;
alter table public.knowledge_nodes enable row level security;

drop policy if exists "knowledge_trees_read_all" on public.knowledge_trees;
create policy "knowledge_trees_read_all" on public.knowledge_trees
  for select using (true);

drop policy if exists "knowledge_trees_write_auth" on public.knowledge_trees;
create policy "knowledge_trees_write_auth" on public.knowledge_trees
  for all to authenticated using (true) with check (true);

drop policy if exists "knowledge_nodes_read_all" on public.knowledge_nodes;
create policy "knowledge_nodes_read_all" on public.knowledge_nodes
  for select using (true);

drop policy if exists "knowledge_nodes_write_auth" on public.knowledge_nodes;
create policy "knowledge_nodes_write_auth" on public.knowledge_nodes
  for all to authenticated using (true) with check (true);
`
);

// ============================================================================
// 2. GRADE 12 TOC SEED PARSER + AUTO PROBLEM-TYPE GENERATOR
// ============================================================================
writeFile(
    'src/modules/taxonomy-engine/grade12-toc-seed.ts',
    `export type DifficultyCode = 'NB' | 'TH' | 'VD' | 'VDC';

export type MathBranchKey =
  | 'arithmetic'
  | 'algebra'
  | 'geometry'
  | 'calculus'
  | 'combinatorics';

export interface ProblemTypeNode {
  id: string;
  title: string;
  aiSuggested: boolean;
  levels: DifficultyCode[];
}

export interface LessonTocNode {
  id: string;
  code: string;
  title: string;
  pageRef?: string;
  branch: MathBranchKey;
  problemTypes: ProblemTypeNode[];
}

export interface ChapterTocNode {
  id: string;
  code: string;
  title: string;
  volume: 'Tập 1' | 'Tập 2';
  branch: MathBranchKey;
  lessons: LessonTocNode[];
}

export interface GradeTaxonomyTree {
  id: string;
  treeName: string;
  grade: number;
  chapters: ChapterTocNode[];
}

const ALL_LEVELS: DifficultyCode[] = ['NB', 'TH', 'VD', 'VDC'];

function makeProblemTypes(titles: string[], aiSuggested = true): ProblemTypeNode[] {
  return titles.map((title, idx) => ({
    id: 'pt-' + idx + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24),
    title,
    aiSuggested,
    levels: [...ALL_LEVELS],
  }));
}

export function inferProblemTypesForLesson(lessonTitle: string, branch: MathBranchKey): ProblemTypeNode[] {
  const lower = lessonTitle.toLowerCase();
  if (lower.includes('đơn điệu') || lower.includes('cực trị')) {
    return makeProblemTypes([
      'Xét tính đơn điệu qua bảng biến thiên & đạo hàm',
      'Tìm điểm cực trị, giá trị cực trị hàm đa thức & phân thức',
      'Bài toán chứa tham số m về đơn điệu và cực trị',
    ]);
  }
  if (lower.includes('lớn nhất') || lower.includes('nhỏ nhất')) {
    return makeProblemTypes([
      'Tìm GTLN - GTNN trên đoạn [a; b] và khoảng',
      'Bài toán tối ưu thực tế bằng GTLN - GTNN',
    ]);
  }
  if (lower.includes('tiệm cận')) {
    return makeProblemTypes([
      'Tìm tiệm cận đứng, ngang, xiên của đồ thị hàm số',
      'Khảo sát tiệm cận gắn tham số và tương giao đồ thị',
    ]);
  }
  if (lower.includes('khảo sát') || lower.includes('đồ thị')) {
    return makeProblemTypes([
      'Nhận dạng đồ thị hàm bậc ba, bậc nhất/bậc nhất, bậc nhất/bậc hai',
      'Sự tương giao hai đồ thị và tiếp tuyến',
    ]);
  }
  if (lower.includes('vectơ') || lower.includes('toạ độ') || lower.includes('tọa độ')) {
    return makeProblemTypes([
      'Biểu thức toạ độ, tích vô hướng và tích có hướng trong Oxyz',
      'Ứng dụng vectơ 3D giải bài toán hình học & vật lý',
    ]);
  }
  if (lower.includes('phân tán') || lower.includes('khoảng biến thiên') || lower.includes('phương sai')) {
    return makeProblemTypes([
      'Tính khoảng biến thiên, khoảng tứ phân vị mẫu ghép nhóm',
      'Tính phương sai, độ lệch chuẩn và so sánh mức độ phân tán',
    ]);
  }
  if (lower.includes('nguyên hàm')) {
    return makeProblemTypes([
      'Bảng nguyên hàm cơ bản và tính chất nguyên hàm',
      'Nguyên hàm từng phần, đổi biến và nguyên hàm có điều kiện',
    ]);
  }
  if (lower.includes('tích phân')) {
    return makeProblemTypes([
      'Tính tích phân xác định bằng định nghĩa & công thức Newton-Leibniz',
      'Tích phân hàm trị tuyệt đối, hàm phân mảnh và đổi biến',
    ]);
  }
  if (lower.includes('ứng dụng hình học của tích phân')) {
    return makeProblemTypes([
      'Tính diện tích hình phẳng giới hạn bởi các đường cong',
      'Tính thể tích vật thể tròn xoay quanh trục Ox, Oy',
    ]);
  }
  if (lower.includes('mặt phẳng') || lower.includes('đường thẳng') || lower.includes('góc') || lower.includes('mặt cầu')) {
    return makeProblemTypes([
      'Lập phương trình mặt phẳng, đường thẳng, mặt cầu trong Oxyz',
      'Vị trí tương đối, khoảng cách và góc trong không gian 3D',
    ]);
  }
  if (lower.includes('xác suất') || lower.includes('bayes')) {
    return makeProblemTypes([
      'Tính xác suất có điều kiện bằng định nghĩa & sơ đồ cây',
      'Công thức xác suất toàn phần và công thức Bayes',
    ]);
  }
  if (branch === 'geometry') {
    return makeProblemTypes([
      'Nhận diện hình khối & thiết lập hệ toạ độ không gian',
      'Tính độ dài, góc và thể tích từ dữ liệu thực tế',
    ]);
  }
  return makeProblemTypes([
    'Dạng nhận biết & thông hiểu khái niệm cốt lõi',
    'Dạng vận dụng & vận dụng cao gắn bối cảnh thực tế',
  ]);
}

export function buildDefaultGrade12TocTree(): GradeTaxonomyTree {
  return {
    id: 'tree-gdpt-12',
    treeName: 'Chương trình Toán 12 — Kết nối tri thức với cuộc sống',
    grade: 12,
    chapters: [
      {
        id: 'c12-ch1',
        code: 'Chương I',
        title: 'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
        volume: 'Tập 1',
        branch: 'calculus',
        lessons: [
          { id: 'c12-b1', code: 'Bài 1', title: 'Tính đơn điệu và cực trị của hàm số', pageRef: 'Tr. 5', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Tính đơn điệu và cực trị của hàm số', 'calculus') },
          { id: 'c12-b2', code: 'Bài 2', title: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số', pageRef: 'Tr. 15', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Giá trị lớn nhất và giá trị nhỏ nhất của hàm số', 'calculus') },
          { id: 'c12-b3', code: 'Bài 3', title: 'Đường tiệm cận của đồ thị hàm số', pageRef: 'Tr. 20', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Đường tiệm cận của đồ thị hàm số', 'calculus') },
          { id: 'c12-b4', code: 'Bài 4', title: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số', pageRef: 'Tr. 26', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Khảo sát sự biến thiên và vẽ đồ thị của hàm số', 'calculus') },
          { id: 'c12-b5', code: 'Bài 5', title: 'Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn', pageRef: 'Tr. 33', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Ứng dụng đạo hàm thực tiễn', 'calculus') },
        ],
      },
      {
        id: 'c12-ch2',
        code: 'Chương II',
        title: 'Vectơ và hệ trục toạ độ trong không gian',
        volume: 'Tập 1',
        branch: 'geometry',
        lessons: [
          { id: 'c12-b6', code: 'Bài 6', title: 'Vectơ trong không gian', pageRef: 'Tr. 45', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Vectơ trong không gian', 'geometry') },
          { id: 'c12-b7', code: 'Bài 7', title: 'Hệ trục toạ độ trong không gian', pageRef: 'Tr. 60', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Hệ trục toạ độ trong không gian', 'geometry') },
          { id: 'c12-b8', code: 'Bài 8', title: 'Biểu thức toạ độ của các phép toán vectơ', pageRef: 'Tr. 67', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Biểu thức toạ độ của các phép toán vectơ', 'geometry') },
        ],
      },
      {
        id: 'c12-ch3',
        code: 'Chương III',
        title: 'Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm',
        volume: 'Tập 1',
        branch: 'combinatorics',
        lessons: [
          { id: 'c12-b9', code: 'Bài 9', title: 'Khoảng biến thiên và khoảng tứ phân vị', pageRef: 'Tr. 75', branch: 'combinatorics', problemTypes: inferProblemTypesForLesson('Khoảng biến thiên và khoảng tứ phân vị', 'combinatorics') },
          { id: 'c12-b10', code: 'Bài 10', title: 'Phương sai và độ lệch chuẩn', pageRef: 'Tr. 80', branch: 'combinatorics', problemTypes: inferProblemTypesForLesson('Phương sai và độ lệch chuẩn', 'combinatorics') },
        ],
      },
      {
        id: 'c12-ch4',
        code: 'Chương IV',
        title: 'Nguyên hàm và tích phân',
        volume: 'Tập 2',
        branch: 'calculus',
        lessons: [
          { id: 'c12-b11', code: 'Bài 11', title: 'Nguyên hàm', pageRef: 'Tr. 4', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Nguyên hàm', 'calculus') },
          { id: 'c12-b12', code: 'Bài 12', title: 'Tích phân', pageRef: 'Tr. 12', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Tích phân', 'calculus') },
          { id: 'c12-b13', code: 'Bài 13', title: 'Ứng dụng hình học của tích phân', pageRef: 'Tr. 19', branch: 'calculus', problemTypes: inferProblemTypesForLesson('Ứng dụng hình học của tích phân', 'calculus') },
        ],
      },
      {
        id: 'c12-ch5',
        code: 'Chương V',
        title: 'Phương pháp toạ độ trong không gian',
        volume: 'Tập 2',
        branch: 'geometry',
        lessons: [
          { id: 'c12-b14', code: 'Bài 14', title: 'Phương trình mặt phẳng', pageRef: 'Tr. 29', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Phương trình mặt phẳng', 'geometry') },
          { id: 'c12-b15', code: 'Bài 15', title: 'Phương trình đường thẳng trong không gian', pageRef: 'Tr. 41', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Phương trình đường thẳng trong không gian', 'geometry') },
          { id: 'c12-b16', code: 'Bài 16', title: 'Công thức tính góc trong không gian', pageRef: 'Tr. 50', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Công thức tính góc trong không gian', 'geometry') },
          { id: 'c12-b17', code: 'Bài 17', title: 'Phương trình mặt cầu', pageRef: 'Tr. 54', branch: 'geometry', problemTypes: inferProblemTypesForLesson('Phương trình mặt cầu', 'geometry') },
        ],
      },
      {
        id: 'c12-ch6',
        code: 'Chương VI',
        title: 'Xác suất có điều kiện',
        volume: 'Tập 2',
        branch: 'combinatorics',
        lessons: [
          { id: 'c12-b18', code: 'Bài 18', title: 'Xác suất có điều kiện', pageRef: 'Tr. 64', branch: 'combinatorics', problemTypes: inferProblemTypesForLesson('Xác suất có điều kiện', 'combinatorics') },
          { id: 'c12-b19', code: 'Bài 19', title: 'Công thức xác suất toàn phần và công thức Bayes', pageRef: 'Tr. 72', branch: 'combinatorics', problemTypes: inferProblemTypesForLesson('Công thức xác suất toàn phần và công thức Bayes', 'combinatorics') },
        ],
      },
    ],
  };
}

/**
 * Parses pasted TOC / OCR text (e.g. from Grade 12 TOC images) into chapters & lessons
 * and automatically seeds problem types per lesson for teacher review/editing.
 */
export function parseTocTextToGradeTree(
  rawText: string,
  grade = 12,
  defaultVolume: 'Tập 1' | 'Tập 2' = 'Tập 1'
): GradeTaxonomyTree {
  const lines = rawText
    .split(/\\r?\\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^mục lục$/i.test(l) && !/^tập [12]$/i.test(l) && !/^\\d+$/.test(l));

  const chapters: ChapterTocNode[] = [];
  let currentChapter: ChapterTocNode | null = null;

  const ensureChapter = (code: string, title: string, branch: MathBranchKey): ChapterTocNode => {
    const ch: ChapterTocNode = {
      id: 'ch-' + grade + '-' + (chapters.length + 1) + '-' + Date.now().toString(36).slice(-4),
      code,
      title,
      volume: defaultVolume,
      branch,
      lessons: [],
    };
    chapters.push(ch);
    currentChapter = ch;
    return ch;
  };

  for (const line of lines) {
    const chMatch = line.match(/^(CHƯƠNG\s+[IVXLC0-9]+)[.:]?\s*(.+)$/i);
    if (chMatch) {
      const chTitle = chMatch[2].trim();
      const branch: MathBranchKey =
        /toạ độ|tọa độ|vectơ|mặt phẳng|đường thẳng|mặt cầu|góc/i.test(chTitle)
          ? 'geometry'
          : /xác suất|phân tán|phương sai|tứ phân vị/i.test(chTitle)
            ? 'combinatorics'
            : /phương trình|bất phương trình|đại số|mũ|logarit/i.test(chTitle)
              ? 'algebra'
              : 'calculus';
      ensureChapter(chMatch[1].replace(/^CHƯƠNG/i, 'Chương'), chTitle, branch);
      continue;
    }

    const lessonMatch = line.match(/^(Bài\s+\d+)[.:]?\s*(.+?)(?:\s+\d{1,3})?$/i);
    if (lessonMatch) {
      if (!currentChapter) {
        ensureChapter('Chương I', 'Kiến thức trọng tâm Khối ' + grade, 'calculus');
      }
      const lessonTitle = lessonMatch[2].trim();
      const branch = currentChapter!.branch;
      currentChapter!.lessons.push({
        id: 'ls-' + grade + '-' + currentChapter!.lessons.length + '-' + Math.random().toString(36).slice(2, 6),
        code: lessonMatch[1].replace(/^bài/i, 'Bài'),
        title: lessonTitle,
        branch,
        problemTypes: inferProblemTypesForLesson(lessonTitle, branch),
      });
    }
  }

  if (chapters.length === 0) {
    return buildDefaultGrade12TocTree();
  }

  return {
    id: 'tree-grade-' + grade + '-' + Date.now().toString(36),
    treeName: 'Cây chương trình Toán ' + grade + ' (' + defaultVolume + ')',
    grade,
    chapters,
  };
}
`
);

// ============================================================================
// 3. TAXONOMY STUDIO CLIENT COMPONENT (/olympus/taxonomy-studio)
// ============================================================================
writeFile(
    'src/components/olympus/TaxonomyStudioClient.tsx',
    `'use client';

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileImage,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  buildDefaultGrade12TocTree,
  inferProblemTypesForLesson,
  parseTocTextToGradeTree,
  type DifficultyCode,
  type GradeTaxonomyTree,
} from '@/modules/taxonomy-engine/grade12-toc-seed';
import { SIX_REALM_ZONES } from '@/modules/realm-engine/six-realms-plan';

const STORAGE_KEY = 'aurelia_taxonomy_trees_v1';
const LEVELS: DifficultyCode[] = ['NB', 'TH', 'VD', 'VDC'];

export function TaxonomyStudioClient() {
  const [tree, setTree] = useState<GradeTaxonomyTree>(() => buildDefaultGrade12TocTree());
  const [selectedGrade, setSelectedGrade] = useState<number>(12);
  const [volume, setVolume] = useState<'Tập 1' | 'Tập 2'>('Tập 1');
  const [tocInput, setTocInput] = useState<string>(
    'CHƯƠNG I. ỨNG DỤNG ĐẠO HÀM ĐỂ KHẢO SÁT VÀ VẼ ĐỒ THỊ HÀM SỐ\\nBài 1. Tính đơn điệu và cực trị của hàm số 5\\nBài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số 15'
  );
  const [newTypeTitle, setNewTypeTitle] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string>('');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GradeTaxonomyTree;
        if (parsed && Array.isArray(parsed.chapters) && parsed.chapters.length > 0) {
          setTree(parsed);
          setSelectedGrade(parsed.grade || 12);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistTree = (next: GradeTaxonomyTree, note?: string) => {
    setTree(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    if (note) setStatusMsg(note);
  };

  const handleLoadGrade12Preset = () => {
    const preset = buildDefaultGrade12TocTree();
    persistTree(preset, 'Đã nạp trọn vẹn Mục lục Toán 12 (Tập 1 & Tập 2 — 6 Chương, 19 Bài) + tự sinh Dạng toán.');
  };

  const handleParseTocInput = () => {
    const parsed = parseTocTextToGradeTree(tocInput, selectedGrade, volume);
    persistTree(parsed, 'Đã bóc tách Mục lục Khối ' + selectedGrade + ' và tự động điền Dạng toán gợi ý cho từng bài.');
  };

  const handlePasteImage = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        setStatusMsg(
          'Đã nhận ảnh Mục lục (' +
            item.type +
            '). Hãy dán/chỉnh văn bản Mục lục bên dưới hoặc bấm "Bóc tách Mục lục" để cập nhật ngay vào cây.'
        );
        break;
      }
    }
  };

  const handleAddProblemType = (chapterId: string, lessonId: string) => {
    const key = chapterId + ':' + lessonId;
    const title = (newTypeTitle[key] || '').trim();
    if (!title) return;

    const next: GradeTaxonomyTree = {
      ...tree,
      chapters: tree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: [
                        ...ls.problemTypes,
                        {
                          id: 'custom-' + Date.now().toString(36),
                          title,
                          aiSuggested: false,
                          levels: [...LEVELS],
                        },
                      ],
                    }
              ),
            }
      ),
    };
    setNewTypeTitle((prev) => ({ ...prev, [key]: '' }));
    persistTree(next, 'Đã thêm dạng toán mới: ' + title);
  };

  const handleRemoveProblemType = (chapterId: string, lessonId: string, ptId: string) => {
    const next: GradeTaxonomyTree = {
      ...tree,
      chapters: tree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: ls.problemTypes.filter((pt) => pt.id !== ptId),
                    }
              ),
            }
      ),
    };
    persistTree(next, 'Đã xóa dạng toán khỏi bài học.');
  };

  const handleReSuggestLessonTypes = (chapterId: string, lessonId: string, lessonTitle: string, branch: GradeTaxonomyTree['chapters'][number]['branch']) => {
    const next: GradeTaxonomyTree = {
      ...tree,
      chapters: tree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: inferProblemTypesForLesson(lessonTitle, branch),
                    }
              ),
            }
      ),
    };
    persistTree(next, 'AI đã gợi ý lại bộ dạng toán cho ' + lessonTitle);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(tree, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurelia-taxonomy-grade-' + tree.grade + '.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã xuất tệp JSON đồng bộ cây tri thức.');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 text-[#F1ECE1]">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C24A]">
            Bước 17 · Đa Cây Tri thức Lớp 1–12 & Dạng toán
          </p>
          <h1 className="mt-1 text-xl font-bold text-white">{tree.treeName}</h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Cấu trúc: Khối lớp (1–12) → Chương → Bài → Dạng toán (AI tự gợi ý bước đầu, bạn thêm/sửa/xóa tự do) → Mức độ (NB, TH, VD, VDC).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1.5 text-xs">
            <span>Khối:</span>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(Number(e.target.value))}
              className="bg-transparent font-semibold text-[#E6C24A] focus:outline-none"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                <option key={g} value={g} className="bg-[#0B1320]">
                  Lớp {g}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleLoadGrade12Preset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 text-xs font-bold text-[#0B1320] hover:brightness-105"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Nạp chuẩn Mục lục Lớp 12</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            <Download className="h-3.5 w-3.5 text-[#E6C24A]" />
            <span>Xuất JSON</span>
          </button>
        </div>
      </div>

      {/* TOC / Image Ingestion Box */}
      <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#0B1320]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
            <FileImage className="h-4 w-4" />
            <span>Bóc tách Mục lục / Ảnh trang sách → Tự điền Dạng toán theo từng Bài</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select
              value={volume}
              onChange={(e) => setVolume(e.target.value as 'Tập 1' | 'Tập 2')}
              className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]"
            >
              <option value="Tập 1">Tập 1</option>
              <option value="Tập 2">Tập 2</option>
            </select>
            <button
              type="button"
              onClick={handleParseTocInput}
              className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-[#0B1320] hover:bg-sky-400"
            >
              Bóc tách vào cây
            </button>
          </div>
        </div>

        <textarea
          rows={4}
          value={tocInput}
          onChange={(e) => setTocInput(e.target.value)}
          onPaste={handlePasteImage}
          placeholder="Dán ảnh Mục lục (Ctrl+V) hoặc dán nội dung Mục lục / Chương / Bài tại đây..."
          className="w-full rounded-xl border border-[#24324A] bg-[#131D2E] p-3 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
        />

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      {/* 6 Realm Zones Overview */}
      <div className="rounded-2xl border border-[#24324A] bg-[#131D2E]/70 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
          <Database className="h-4 w-4" />
          <span>6 Vùng đất 3D liên kết phân môn & buổi tối ngắm sao</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SIX_REALM_ZONES.map((z) => (
            <div
              key={z.id}
              className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{z.branchVi}</span>
                <span className="rounded bg-[#131D2E] px-1.5 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                  Vùng {z.order}/6
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#E6C24A]">{z.nameVi}</div>
              <div className="mt-0.5 text-[11px] text-[#94A3B8]">{z.landmarkVi}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chapters & Lessons Tree */}
      <div className="space-y-4">
        {tree.chapters.map((ch) => (
          <div
            key={ch.id}
            className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2">
              <div>
                <span className="mr-2 rounded bg-[#E6C24A]/15 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                  {ch.code} · {ch.volume}
                </span>
                <span className="text-sm font-bold text-white">{ch.title}</span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">{ch.lessons.length} bài</span>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {ch.lessons.map((ls) => {
                const key = ch.id + ':' + ls.id;
                return (
                  <div
                    key={ls.id}
                    className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-semibold text-[#E6C24A]">{ls.code}: </span>
                        <span className="font-semibold text-white">{ls.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleReSuggestLessonTypes(ch.id, ls.id, ls.title, ls.branch)}
                        className="shrink-0 rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 text-[10px] text-sky-300 hover:border-sky-400"
                      >
                        AI gợi ý lại
                      </button>
                    </div>

                    <ul className="space-y-1.5">
                      {ls.problemTypes.map((pt) => (
                        <li
                          key={pt.id}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#1E293B] bg-[#131D2E]/80 px-2.5 py-1.5"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[11px] text-[#F1ECE1]">{pt.title}</div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#94A3B8]">
                              <span>{pt.aiSuggested ? 'AI điền sẵn' : 'Tự thêm'}</span>
                              <span>·</span>
                              <span className="font-mono text-[#E6C24A]">{pt.levels.join(' / ')}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProblemType(ch.id, ls.id, pt.id)}
                            aria-label="Xóa dạng toán"
                            className="rounded p-1 text-[#94A3B8] hover:bg-rose-950/50 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newTypeTitle[key] || ''}
                        onChange={(e) => setNewTypeTitle((prev) => ({ ...prev, [key]: e.target.value }))}
                        placeholder="Thêm dạng toán mới cho bài này..."
                        className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1 text-[11px] text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddProblemType(ch.id, ls.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Thêm</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 4. DEDICATED ROUTE /olympus/taxonomy-studio
// ============================================================================
writeFile(
    'src/app/(olympus)/olympus/taxonomy-studio/page.tsx',
    `import React from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { canAccessOlympus } from '@/lib/auth/rbac';
import { TaxonomyStudioClient } from '@/components/olympus/TaxonomyStudioClient';

export default async function TaxonomyStudioPage() {
  const session = await getServerSession();
  if (!canAccessOlympus(session.role)) {
    redirect('/login?next=%2Folympus%2Ftaxonomy-studio');
  }

  return <TaxonomyStudioClient />;
}
`
);

// ============================================================================
// 5. CONNECT SIX REALM ZONES & EVENING STAR-GAZING MODE INTO REALMSHELLCLIENT
// ============================================================================
function patchRealmSixZonesAndEvening() {
    const rel = 'src/components/zones/RealmShellClient.tsx';
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) return;
    let src = readClean(rel);
    if (src.includes('isEveningGatheringMode')) {
        console.log('[OK] Already patched:', rel);
        return;
    }

    src = src.replace(
        '  type HeroId,',
        '  MYTHOS_HEROES,\n  type ArchitectureZone,\n  type HeroId,'
    );

    src = src.replace(
        "import { HeroSimulationCard } from '@/components/realm/HeroSimulationCard';",
        "import { HeroSimulationCard } from '@/components/realm/HeroSimulationCard';\nimport { SIX_REALM_ZONES, isEveningGatheringMode } from '@/modules/realm-engine/six-realms-plan';"
    );

    src = src.replace(
        '  const [heroZones, setHeroZones] = useState<Record<HeroId, ArchitectureZone>>(() =>',
        [
            '  const eveningGathering = isEveningGatheringMode(weatherMode);',
            '  const [heroZones, setHeroZones] = useState<Record<HeroId, ArchitectureZone>>(() =>',
        ].join('\n')
    );

    src = src.replace(
        '              heroZones={heroZones}',
        [
            '              heroZones={',
            '                eveningGathering',
            '                  ? (Object.fromEntries(',
            '                      MYTHOS_HEROES.map((h, idx) => [',
            '                        h.id,',
            "                        h.id === selectedHeroId ? (heroZones[h.id] ?? h.zone) : (idx % 2 === 0 ? 'atlantis' : 'lyceum'),",
            '                      ])',
            '                    ) as Record<HeroId, ArchitectureZone>)',
            '                  : heroZones',
            '              }',
        ].join('\n')
    );

    src = src.replace(
        '          <div className="pointer-events-auto absolute top-14 left-3 z-30">',
        [
            '          {eveningGathering && (',
            '            <div className="pointer-events-none absolute top-14 right-4 z-20 rounded-full border border-purple-400/45 bg-[#1E1035]/90 px-3 py-1 text-[11px] font-medium text-purple-200 shadow-lg backdrop-blur-md">',
            '              Buổi tối ngắm sao · Các Agent tụ họp giao lưu Toán Vui (6 vùng đất)',
            '            </div>',
            '          )}',
            '          <div className="pointer-events-auto absolute top-14 left-3 z-30 flex flex-wrap items-center gap-1.5">',
            '            <span className="rounded-lg border border-[#24324A] bg-[#0B1320]/90 px-2.5 py-1.5 text-[11px] font-medium text-[#E6C24A] backdrop-blur-md">',
            '              {SIX_REALM_ZONES.length} vùng đất (5 phân môn + Toán Vui)',
            '            </span>',
        ].join('\n')
    );

    src = src.replace(
        `              onResetCamera={handleResetHeroCamera}
            />
          </div>`,
        `              onResetCamera={handleResetHeroCamera}
            />
          </div>`
    );

    fs.writeFileSync(full, src, 'utf8');
    console.log('[PATCH]', rel);
}

patchRealmSixZonesAndEvening();

console.log('\n=== HOAN TAT BOOTSTRAP STEP 17 (GRADE 12 TOC + TAXONOMY STUDIO + SIX ZONES & EVENING STAR GATHERING) ===');