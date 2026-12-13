import type { UserRole } from '@/lib/auth/rbac';

export type EffectivePreviewRole = 'student' | 'teacher' | 'admin';

export const ROLE_PREVIEW_STORAGE_KEY = 'aurelia_admin_role_preview_v1';
export const ROLE_PREVIEW_EVENT = 'aurelia:role-preview';

export interface RoleNavItem {
  id: 'knowledge_tree' | 'realm' | 'lyceum' | 'journal' | 'agora' | 'billing' | 'olympus';
  href: string;
  labelVi: string;
  labelEn: string;
  accent?: boolean;
}

export interface StarEconomyRule {
  id: string;
  actionVi: string;
  actionEn: string;
  delta: number;
  noteVi: string;
}

export const STAR_WELCOME_BONUS = 30;
export const STAR_DAILY_EARN_CAP = 30;

export const STAR_EARN_RULES: StarEconomyRule[] = [
  {
    id: 'earn-unit',
    actionVi: 'Hoàn thành 1 Dạng toán (Thử sức)',
    actionEn: 'Complete 1 Problem Type',
    delta: 3,
    noteVi: 'Tự động cộng khi đạt 100% câu thử sức của dạng',
  },
  {
    id: 'earn-lesson',
    actionVi: 'Hoàn thành Luyện tập cuối Bài (≥ 80%)',
    actionEn: 'Complete End-of-Lesson Practice (≥ 80%)',
    delta: 10,
    noteVi: 'Gồm Trắc nghiệm, Đúng/Sai và Trả lời ngắn',
  },
  {
    id: 'earn-chapter',
    actionVi: 'Chinh phục Bài tập cuối Chương (≥ 80%)',
    actionEn: 'Master End-of-Chapter Review (≥ 80%)',
    delta: 25,
    noteVi: 'Thưởng mốc hoàn thành trọn vẹn một chương',
  },
  {
    id: 'earn-streak',
    actionVi: 'Chuỗi học đều đặn 7 ngày liên tiếp',
    actionEn: '7-Day Study Streak',
    delta: 15,
    noteVi: 'Khích lệ duy trì thói quen tự học mỗi ngày',
  },
];

export const STAR_SPEND_RULES: StarEconomyRule[] = [
  {
    id: 'spend-hint',
    actionVi: 'Hỏi Gia sư AI gợi ý từng bước giải',
    actionEn: 'AI Tutor Step-by-Step Hint',
    delta: -2,
    noteVi: 'Chỉ dùng khi bị kẹt sau khi đã xem gợi ý miễn phí',
  },
  {
    id: 'spend-grade-essay',
    actionVi: 'Chụp vở tự luận nhờ AI soi lỗi & chấm điểm',
    actionEn: 'AI Essay Photo Grading & Feedback',
    delta: -5,
    noteVi: 'Chỉ rõ bước sai dấu, sai điều kiện và cách trình bày',
  },
  {
    id: 'spend-similar',
    actionVi: 'Tạo đề luyện tương tự theo lỗ hổng p–d',
    actionEn: 'Generate Adaptive p–d Drill',
    delta: -5,
    noteVi: 'Cá nhân hóa câu hỏi theo đúng dạng toán còn yếu',
  },
];

export function resolveEffectiveRole(
  actualRole: UserRole,
  previewRole: EffectivePreviewRole | null
): UserRole {
  if (actualRole !== 'admin' || !previewRole) return actualRole;
  return previewRole;
}

export function getVisibleNavItemsForRole(effectiveRole: UserRole): RoleNavItem[] {
  const treeItem: RoleNavItem = {
    id: 'knowledge_tree',
    href: '/lyceum/knowledge-tree',
    labelVi: 'Cây Tri thức',
    labelEn: 'Knowledge Tree',
  };
  const realmItem: RoleNavItem = {
    id: 'realm',
    href: '/realm',
    labelVi: 'Vương quốc 3D',
    labelEn: '3D Realm',
  };
  const lyceumItem: RoleNavItem = {
    id: 'lyceum',
    href: '/lyceum',
    labelVi: 'Xưởng Khảo thí',
    labelEn: 'Exam Forge',
  };
  const journalItem: RoleNavItem = {
    id: 'journal',
    href: '/journal',
    labelVi: 'Nhật ký Tri thức',
    labelEn: 'Journal',
  };
  const agoraItem: RoleNavItem = {
    id: 'agora',
    href: '/agora',
    labelVi: 'Quảng trường Agora',
    labelEn: 'Agora Forum',
  };

  // Student & Guest: Clean, zero-commerce learning bar (no Exam Forge, no Billing, no Olympus)
  if (effectiveRole === 'student' || effectiveRole === 'guest') {
    return [treeItem, realmItem, journalItem, agoraItem];
  }

  // Teacher: Learning tree + Exam Forge + Teacher Tool Plans (no Olympus)
  if (effectiveRole === 'teacher') {
    return [
      treeItem,
      lyceumItem,
      realmItem,
      journalItem,
      agoraItem,
      {
        id: 'billing',
        href: '/billing',
        labelVi: 'Gói công cụ GV',
        labelEn: 'Teacher Plans',
      },
    ];
  }

  // Admin: Full system visibility
  return [
    treeItem,
    realmItem,
    lyceumItem,
    journalItem,
    agoraItem,
    {
      id: 'billing',
      href: '/billing',
      labelVi: 'Gói & Biên lai',
      labelEn: 'Plans & Billing',
    },
    {
      id: 'olympus',
      href: '/olympus',
      labelVi: 'Quản trị Olympus',
      labelEn: 'Olympus Admin',
      accent: true,
    },
  ];
}
