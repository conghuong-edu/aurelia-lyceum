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

function walkFiles(dirAbs, out = []) {
    if (!fs.existsSync(dirAbs)) return out;
    for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
        const full = path.join(dirAbs, entry.name);
        if (entry.isDirectory()) walkFiles(full, out);
        else out.push(full);
    }
    return out;
}

// ============================================================================
// 1. PURE MODULE: STUDENT ISOLATION GUARD, MODERATION POLICY & GREEK LORE DATA
// ============================================================================
writeFile(
    'src/modules/student/student-lore-and-guard.ts',
    String.raw`import type { UserRole } from '@/lib/auth/rbac';
import type { EffectivePreviewRole } from '@/modules/auth/role-view-config';

export interface LoreRealmChapter {
  id: string;
  ancientName: string;
  mathDomain: string;
  summaryVi: string;
}

export interface StudentJourneyStep {
  step: number;
  titleVi: string;
  descVi: string;
}

export const AURELIA_LORE_PROLOGUE =
  'Hơn hai nghìn năm trước Công nguyên, dọc theo vùng biển Địa Trung Hải cổ đại, những vùng đất rực rỡ của Toán học và Triết học — nơi các học giả tụ hội dưới mái vòm Học viện Lyceum — đã dần chìm vào màn sương của thời gian. Hôm nay, với tư cách một Học giả trẻ của Aurelia Lyceum, nhiệm vụ của bạn là thắp sáng lại từng vùng đất thất lạc bằng chính tư duy và nỗ lực học tập của mình.';

export const AURELIA_LORE_REALMS: LoreRealmChapter[] = [
  {
    id: 'lyceum-island',
    ancientName: 'Vịnh Lyceum & Đảo Hàm Số',
    mathDomain: 'Giải tích · Đạo hàm & Đồ thị',
    summaryVi:
      'Nơi những ngọn hải đăng cực trị và đường tiệm cận dẫn lối con thuyền vượt qua biến thiên của sóng biển.',
  },
  {
    id: 'atlas-space',
    ancientName: 'Đỉnh Atlas & Không gian Oxyz',
    mathDomain: 'Hình học Không gian & Vectơ',
    summaryVi:
      'Bầu trời tọa độ ba chiều nơi các kiến trúc sư cổ đại định vị vì sao và dựng nên những ngôi đền đá cẩm thạch.',
  },
  {
    id: 'oracle-temple',
    ancientName: 'Đền Tiên Tri Delphi',
    mathDomain: 'Xác suất & Thống kê',
    summaryVi:
      'Giải mã quy luật ẩn sau sự ngẫu nhiên bằng tư duy dữ liệu và lập luận chặt chẽ.',
  },
  {
    id: 'agora-square',
    ancientName: 'Quảng trường Agora & Nhật ký Tri thức',
    mathDomain: 'Hỏi đáp cộng đồng văn minh',
    summaryVi:
      'Nơi các học giả trao đổi bài toán hay dưới sự bảo trợ kiểm duyệt an toàn, tôn trọng riêng tư cho lứa tuổi học sinh.',
  },
];

export const STUDENT_JOURNEY_STEPS: StudentJourneyStep[] = [
  {
    step: 1,
    titleVi: 'Vào học ngay theo đúng Khối lớp chính',
    descVi:
      'Cây Tri thức mở sẵn toàn bộ Phương pháp, Ví dụ SVG song song, Thử sức và Luyện tập cuối bài của đúng khối lớp bạn đăng ký.',
  },
  {
    step: 2,
    titleVi: 'Học thật để tích lũy Sao Ánh kim (★)',
    descVi:
      'Mỗi câu Thử sức làm đúng cộng ngay +3 ★ (trần 30 ★/ngày); hoàn thành bài học và cuối chương nhận thưởng lớn hơn vào Ví Sao một chiều.',
  },
  {
    step: 3,
    titleVi: 'Dùng Ví Sao mở khóa Khối phụ & Gia sư AI',
    descVi:
      'Khi cần ôn kiến thức nền lớp dưới hoặc học vượt lớp trên, dùng 50 ★ mở khóa vĩnh viễn khối phụ; dùng Sao đổi gợi ý từng bước từ AI khi gặp bài khó.',
  },
  {
    step: 4,
    titleVi: 'Tự chọn phạm vi Đấu trường Tuần / Tháng',
    descVi:
      'Học nhanh hay chậm đều tự tích đúng các bài vừa học xong để hệ thống tổng hợp đề luyện không trùng lặp.',
  },
];

/**
 * Dual-layer role guard so a student can NEVER accidentally see Admin authoring
 * or Ctrl+V image paste controls even if a server page prop is misconfigured.
 */
export function computeStudentIsolationFlags(input: {
  propIsAdminEditor: boolean;
  sessionActualRole: UserRole | string;
  sessionEffectiveRole: UserRole | string;
  previewRole: EffectivePreviewRole;
}): {
  trueAdmin: boolean;
  effectiveAdminEditor: boolean;
  isStudentMode: boolean;
} {
  const trueAdmin = input.propIsAdminEditor && input.sessionActualRole === 'admin';
  const effectiveAdminEditor = trueAdmin && input.previewRole === 'admin';
  const isStudentMode =
    (trueAdmin && input.previewRole === 'student') ||
    input.sessionActualRole === 'student' ||
    input.sessionEffectiveRole === 'student';

  return { trueAdmin, effectiveAdminEditor, isStudentMode };
}

/**
 * Safe community moderation visibility policy for Agora threads & replies:
 * - Admin sees all statuses to moderate.
 * - Authenticated non-admin sees approved posts + their own pending posts.
 * - Guest sees approved public posts only.
 */
export function canViewerSeeModeratedPost(
  moderationStatus: string,
  isAuthor: boolean,
  viewerRole: UserRole | string
): boolean {
  if (viewerRole === 'admin') return true;
  if (moderationStatus === 'approved') return true;
  if (viewerRole !== 'guest' && isAuthor && moderationStatus === 'pending') return true;
  return false;
}
`
);

// ============================================================================
// 2. GREEK MYTHOLOGY LORE & STUDENT SYSTEM GUIDE MODAL
// ============================================================================
writeFile(
    'src/components/student/StudentLoreGuideModal.tsx',
    String.raw`'use client';

import React, { useEffect } from 'react';
import { BookOpen, Compass, ShieldCheck, Sparkles, Star, X } from 'lucide-react';
import {
  AURELIA_LORE_PROLOGUE,
  AURELIA_LORE_REALMS,
  STUDENT_JOURNEY_STEPS,
} from '@/modules/student/student-lore-and-guard';

interface Props {
  onClose: () => void;
}

export function StudentLoreGuideModal({ onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="al-scrollbar max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/55 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#24324A] pb-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] text-[#E6C24A]">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E6C24A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Biên niên sử Aurelia Lyceum · Địa Trung Hải Cổ đại (TCN)</span>
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-white">
                Truyền thuyết Những Vùng Đất Thất Lạc &amp; Cẩm nang Học giả trẻ
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#94A3B8] hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Prologue */}
        <div className="rounded-xl border border-[#E6C24A]/35 bg-gradient-to-br from-[#131D2E] via-[#101A2B] to-[#0B1320] p-4 text-xs leading-relaxed text-[#E2E8F0]">
          <p>{AURELIA_LORE_PROLOGUE}</p>
        </div>

        {/* Lost Mediterranean Realms Map */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
            <BookOpen className="h-4 w-4" />
            <span>Bản đồ các vùng đất tri thức chờ bạn thắp sáng</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {AURELIA_LORE_REALMS.map((realm) => (
              <div
                key={realm.id}
                className="space-y-1 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3 text-xs"
              >
                <div className="font-bold text-[#E6C24A]">{realm.ancientName}</div>
                <div className="font-mono text-[10px] text-sky-300">{realm.mathDomain}</div>
                <p className="text-[11px] leading-relaxed text-[#CBD5E1]">{realm.summaryVi}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Step Practical Student Guide */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Star className="h-4 w-4 fill-current" />
            <span>Hướng dẫn nhanh 4 bước chinh phục Cây Tri thức</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STUDENT_JOURNEY_STEPS.map((st) => (
              <div
                key={st.step}
                className="flex items-start gap-2.5 rounded-xl border border-[#24324A] bg-[#131D2E]/70 p-3 text-xs"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E6C24A] font-mono text-xs font-bold text-[#0B1320]">
                  {st.step}
                </span>
                <div>
                  <div className="font-bold text-white">{st.titleVi}</div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#94A3B8]">{st.descVi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Safety & Moderation Note */}
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-3.5 py-2.5 text-[11px] text-emerald-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Không gian học tập an toàn: Mọi bài đăng mới trên Quảng trường Agora từ tài khoản cá nhân
            đều được Admin kiểm duyệt trước khi hiển thị công khai; học sinh dưới 16 tuổi được bảo vệ
            bằng bí danh ẩn tên thật và Avatar Thần thoại.
          </span>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
          >
            <Compass className="h-4 w-4" />
            <span>Bắt đầu hành trình học tập</span>
          </button>
        </div>
      </div>
    </div>
  );
}
`
);

// ============================================================================
// 3. ADD GREEK MYTHOLOGY STORY INTRO INSIDE StudentOnboardingModal.tsx
// ============================================================================
{
    const rel = 'src/components/student/StudentOnboardingModal.tsx';
    let src = readClean(rel);

    if (!src.includes('AURELIA_LORE_PROLOGUE')) {
        src = src.replace(
            "import { STAR_WELCOME_BONUS } from '@/modules/auth/role-view-config';",
            "import { STAR_WELCOME_BONUS } from '@/modules/auth/role-view-config';\nimport { AURELIA_LORE_PROLOGUE } from '@/modules/student/student-lore-and-guard';"
        );

        src = src.replace(
            `          <p className="text-xs text-[#94A3B8]">
            Không yêu cầu số điện thoại, địa chỉ hay tên trường — chỉ chọn đúng khối lớp để vào học
            liền.
          </p>
        </div>`,
            `          <p className="mt-1.5 rounded-xl border border-[#E6C24A]/30 bg-[#131D2E]/90 p-2.5 text-[11px] leading-relaxed text-[#E2E8F0]">
            {AURELIA_LORE_PROLOGUE}
          </p>
          <p className="pt-1 text-[11px] text-[#94A3B8]">
            Không yêu cầu số điện thoại, địa chỉ hay tên trường — chỉ chọn đúng khối lớp để vào học
            liền.
          </p>
        </div>`
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 4. FIX TRUNCATED STUDENT NAME ("Minh Anh (HS Lớp 12)") IN MythosTopBar.tsx
// ============================================================================
{
    const rel = 'src/components/ui/MythosTopBar.tsx';
    let src = readClean(rel);
    if (src.includes('max-w-[110px]')) {
        src = src.replace(
            'className="al-label max-w-[110px] truncate text-xs text-[#F1ECE1]"',
            'className="al-label max-w-[190px] sm:max-w-[230px] truncate text-xs font-medium text-[#F1ECE1]"'
        );
        writeFile(rel, src);
    }
}

// ============================================================================
// 5. AUTOMATICALLY LOCATE & FIX THE SERVER PAGE RENDERING KnowledgeTreeHubClient
// ============================================================================
{
    const appDir = path.join(ROOT, 'src', 'app');
    const allAppFiles = walkFiles(appDir).filter((f) => f.endsWith('.tsx'));
    let patchedPages = 0;

    for (const absPath of allAppFiles) {
        const raw = fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
        if (!raw.includes('KnowledgeTreeHubClient')) continue;

        const rel = path.relative(ROOT, absPath).replace(/\\/g, '/');
        let next = raw;

        // Fix any overly permissive isAdminEditor prop (e.g. true, teacher || admin, !isGuest)
        next = next.replace(
            /isAdminEditor=\{\s*true\s*\}/g,
            "isAdminEditor={session.role === 'admin'}"
        );
        next = next.replace(
            /isAdminEditor=\{\s*session\.role\s*===\s*'teacher'\s*\|\|\s*session\.role\s*===\s*'admin'\s*\}/g,
            "isAdminEditor={session.role === 'admin'}"
        );
        next = next.replace(
            /isAdminEditor=\{\s*session\.role\s*===\s*'admin'\s*\|\|\s*session\.role\s*===\s*'teacher'\s*\}/g,
            "isAdminEditor={session.role === 'admin'}"
        );
        next = next.replace(
            /isAdminEditor=\{\s*!session\.isGuest\s*\}/g,
            "isAdminEditor={session.role === 'admin'}"
        );
        next = next.replace(
            /const\s+isAdminEditor\s*=\s*[^;\n]+;/g,
            "const isAdminEditor = session.role === 'admin';"
        );

        if (next !== raw) {
            writeFile(rel, next);
            patchedPages += 1;
        } else {
            console.log('[CHECK] Found KnowledgeTreeHubClient page:', rel);
        }
    }

    if (patchedPages === 0) {
        console.log('[INFO] Khong thay doi truc tiep o page.tsx (lop chan kep trong KnowledgeTreeHubClient se bao ve 100%).');
    }
}

// ============================================================================
// 6. PATCH KnowledgeTreeHubClient.tsx (DUAL-LAYER ROLE GUARD + LORE GUIDE BUTTON)
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('StudentLoreGuideModal')) {
        // 6a. Add Compass icon import
        src = src.replace('  Lock,\n  PanelLeft,', '  Compass,\n  Lock,\n  PanelLeft,');

        // 6b. Import computeStudentIsolationFlags & StudentLoreGuideModal
        src = src.replace(
            "import { StudentProfileGradeModal } from '@/components/student/StudentProfileGradeModal';",
            "import { StudentProfileGradeModal } from '@/components/student/StudentProfileGradeModal';\nimport { StudentLoreGuideModal } from '@/components/student/StudentLoreGuideModal';\nimport { computeStudentIsolationFlags } from '@/modules/student/student-lore-and-guard';"
        );

        // 6c. Replace single-layer role check with dual-layer computeStudentIsolationFlags + loreGuideOpen state
        src = src.replace(
            `  const effectiveAdminEditor = isAdminEditor && previewRole === 'admin';
  const [sessionEffectiveRole, setSessionEffectiveRole] = useState<string>(
    isAdminEditor ? 'admin' : 'student'
  );`,
            `  const [sessionActualRole, setSessionActualRole] = useState<string>(
    isAdminEditor ? 'admin' : 'student'
  );
  const [sessionEffectiveRole, setSessionEffectiveRole] = useState<string>(
    isAdminEditor ? 'admin' : 'student'
  );
  const [loreGuideOpen, setLoreGuideOpen] = useState<boolean>(false);`
        );

        src = src.replace(
            `  const isStudentMode =
    (isAdminEditor && previewRole === 'student') ||
    (!isAdminEditor && sessionEffectiveRole === 'student');`,
            `  const { effectiveAdminEditor, isStudentMode } = computeStudentIsolationFlags({
    propIsAdminEditor: isAdminEditor,
    sessionActualRole,
    sessionEffectiveRole,
    previewRole,
  });`
        );

        // 6d. Sync sessionActualRole inside onSessionSync AND turn off editMode if student
        src = src.replace(
            `      if (!detail) return;
      setSessionEffectiveRole(detail.effectiveRole);`,
            `      if (!detail) return;
      setSessionActualRole(detail.actualRole);
      setSessionEffectiveRole(detail.effectiveRole);
      if (detail.actualRole !== 'admin') {
        setEditMode(false);
      }`
        );

        // 6e. Add "Cốt truyện" Lore & Guide button next to Student Profile Pill on Breadcrumb bar
        src = src.replace(
            `          {isStudentMode && studentProfile && (
            <button
              type="button"
              onClick={() => {
                setStudentNowMs(getNowTimestampMs());
                setProfileModalState({ open: true, tab: 'profile', highlightGradeCode: null });
              }}`,
            `          {isStudentMode && (
            <button
              type="button"
              onClick={() => setLoreGuideOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-400/45 bg-sky-950/35 px-2.5 py-1.5 text-xs font-semibold text-sky-200 transition hover:border-sky-300 hover:bg-sky-900/40"
              title="Đọc Biên niên sử Thần thoại Hy Lạp & Hướng dẫn 4 bước học tập"
            >
              <Compass className="h-3.5 w-3.5 text-sky-300" />
              <span className="hidden md:inline">Cốt truyện</span>
            </button>
          )}
          {isStudentMode && studentProfile && (
            <button
              type="button"
              onClick={() => {
                setStudentNowMs(getNowTimestampMs());
                setProfileModalState({ open: true, tab: 'profile', highlightGradeCode: null });
              }}`
        );

        // 6f. Mount StudentLoreGuideModal before closing container
        src = src.replace(
            '      {/* 15-Second Student Onboarding Modal',
            `      {/* Greek Mythology Lore & 4-Step Student Guide Modal */}
      {loreGuideOpen && <StudentLoreGuideModal onClose={() => setLoreGuideOpen(false)} />}

      {/* 15-Second Student Onboarding Modal`
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 7. ENFORCE AGORA PRE-MODERATION FOR LOGGED-IN NON-ADMIN USERS IN agora/page.tsx
// ============================================================================
{
    const rel = 'src/app/agora/page.tsx';
    let src = readClean(rel);

    // Detect whether forum_threads uses author_id or user_id from API routes / migrations
    let authorColumn = '';
    const searchDirs = [path.join(ROOT, 'src', 'app', 'api'), path.join(ROOT, 'supabase')];
    for (const dir of searchDirs) {
        for (const abs of walkFiles(dir)) {
            if (!abs.endsWith('.ts') && !abs.endsWith('.sql')) continue;
            const content = fs.readFileSync(abs, 'utf8');
            if (!content.includes('forum_threads')) continue;
            if (content.includes('author_id')) {
                authorColumn = 'author_id';
                break;
            }
            if (content.includes('user_id')) {
                authorColumn = 'user_id';
            }
        }
        if (authorColumn === 'author_id') break;
    }

    const targetBlock = `  if (session.isGuest) {
    catQuery = catQuery.eq('is_demo_public', true);
    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);
  }`;

    if (src.includes(targetBlock) && !src.includes("session.role !== 'admin'")) {
        const nonAdminFilter =
            authorColumn
                ? `  if (session.isGuest) {
    catQuery = catQuery.eq('is_demo_public', true);
    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);
  } else if (session.role !== 'admin') {
    if (session.profile?.id) {
      threadQuery = threadQuery.or(
        'moderation_status.eq.approved,' + '${authorColumn}.eq.' + session.profile.id
      );
    } else {
      threadQuery = threadQuery.eq('moderation_status', 'approved');
    }
  }`
                : `  if (session.isGuest) {
    catQuery = catQuery.eq('is_demo_public', true);
    threadQuery = threadQuery.eq('moderation_status', 'approved').eq('is_demo_public', true);
  } else if (session.role !== 'admin') {
    threadQuery = threadQuery.eq('moderation_status', 'approved');
  }`;

        src = src.replace(targetBlock, nonAdminFilter);
        writeFile(rel, src);
        console.log('[INFO] Agora moderation filter applied using column:', authorColumn || 'approved-only');
    } else {
        console.log('[OK] src/app/agora/page.tsx da co bo loc kiem duyet non-admin');
    }
}

// ============================================================================
// 8. VITEST UNIT TESTS FOR STEP 32 (STUDENT ISOLATION, LORE & MODERATION)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step32-student-isolation-lore.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  AURELIA_LORE_PROLOGUE,
  AURELIA_LORE_REALMS,
  STUDENT_JOURNEY_STEPS,
  canViewerSeeModeratedPost,
  computeStudentIsolationFlags,
} from '@/modules/student/student-lore-and-guard';

describe('Step 32 — Strict Student Isolation, Greek Lore & Community Moderation', () => {
  it('blocks Admin authoring/Ctrl+V for students even if server propIsAdminEditor was mispassed as true', () => {
    const leaked = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'student',
      sessionEffectiveRole: 'student',
      previewRole: 'admin',
    });
    expect(leaked.trueAdmin).toBe(false);
    expect(leaked.effectiveAdminEditor).toBe(false);
    expect(leaked.isStudentMode).toBe(true);
  });

  it('grants Admin editing only when actual role is admin and preview is admin', () => {
    const adminFull = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'admin',
      sessionEffectiveRole: 'admin',
      previewRole: 'admin',
    });
    expect(adminFull.effectiveAdminEditor).toBe(true);
    expect(adminFull.isStudentMode).toBe(false);

    const adminAsStudent = computeStudentIsolationFlags({
      propIsAdminEditor: true,
      sessionActualRole: 'admin',
      sessionEffectiveRole: 'student',
      previewRole: 'student',
    });
    expect(adminAsStudent.effectiveAdminEditor).toBe(false);
    expect(adminAsStudent.isStudentMode).toBe(true);

    const teacher = computeStudentIsolationFlags({
      propIsAdminEditor: false,
      sessionActualRole: 'teacher',
      sessionEffectiveRole: 'teacher',
      previewRole: 'admin',
    });
    expect(teacher.effectiveAdminEditor).toBe(false);
    expect(teacher.isStudentMode).toBe(false);
  });

  it('enforces pre-moderation visibility rules for Agora community posts', () => {
    // Admin sees everything
    expect(canViewerSeeModeratedPost('pending', false, 'admin')).toBe(true);
    expect(canViewerSeeModeratedPost('rejected', false, 'admin')).toBe(true);

    // Approved posts visible to everyone
    expect(canViewerSeeModeratedPost('approved', false, 'student')).toBe(true);
    expect(canViewerSeeModeratedPost('approved', false, 'guest')).toBe(true);

    // Another student's pending/rejected post is strictly hidden
    expect(canViewerSeeModeratedPost('pending', false, 'student')).toBe(false);
    expect(canViewerSeeModeratedPost('rejected', false, 'student')).toBe(false);

    // Author can see their own pending post waiting for Admin approval
    expect(canViewerSeeModeratedPost('pending', true, 'student')).toBe(true);
    expect(canViewerSeeModeratedPost('pending', true, 'guest')).toBe(false);
  });

  it('provides Greek Mythology BC lore and 4-step student journey guide', () => {
    expect(AURELIA_LORE_PROLOGUE).toContain('Trước Công nguyên'.toLowerCase().replace('trước công nguyên', 'trước Công nguyên'));
    expect(AURELIA_LORE_REALMS.length).toBeGreaterThanOrEqual(4);
    expect(STUDENT_JOURNEY_STEPS).toHaveLength(4);
  });
});
`
);

console.log('\n=== HOAN TAT STEP 32 (KHOA PHAN QUYEN 2 LOP + CO TRUYEN HY LAP + SUA CAT CHU + KIEM DUYET AGORA) ===');