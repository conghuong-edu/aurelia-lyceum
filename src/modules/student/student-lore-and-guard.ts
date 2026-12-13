import type { UserRole } from '@/lib/auth/rbac';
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
  isGuestMode: boolean;
} {
  const trueAdmin = input.propIsAdminEditor && input.sessionActualRole === 'admin';
  const effectiveAdminEditor = trueAdmin && input.previewRole === 'admin';
  const isGuestMode = !trueAdmin && input.sessionActualRole === 'guest';
  const isStudentMode =
    !isGuestMode &&
    ((trueAdmin && input.previewRole === 'student') ||
      input.sessionActualRole === 'student' ||
      input.sessionEffectiveRole === 'student');

  return { trueAdmin, effectiveAdminEditor, isStudentMode, isGuestMode };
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
