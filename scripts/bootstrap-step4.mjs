import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. CAU HINH VITEST HO TRO ALIAS @/*
// ============================================================================
writeUtf8(
    'vitest.config.ts',
    `import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
`
);

// ============================================================================
// 2. CAP NHAT TU DIEN SONG NGU VN/EN DONG BO 1:1 (GIU NGUYEN BUOC 3 + BUOC 4)
// ============================================================================
const viDict = {
    ui: {
        brandName: 'AURELIA LYCEUM',
        brandTagline: 'Học viện Tri thức Ánh kim',
        navRealm: 'Vương quốc 3D',
        navLyceum: 'Xưởng Khảo thí',
        navJournal: 'Nhật ký Tri thức',
        navAgora: 'Quảng trường Agora',
        navOlympus: 'Quản trị Olympus',
        navLegal: 'Pháp lý & Minh bạch',
        login: 'Đăng nhập',
        logout: 'Đăng xuất',
        guestMode: 'Chế độ Khách (Demo)',
        realDataBadge: 'Dữ liệu thật theo tài khoản',
        backToTop: 'Cuộn lên đầu trang',
        coffeeTitle: 'Mời Admin ly cà phê đá',
        coffeeSubtitle: 'Ủng hộ tinh thần tự nguyện — tách biệt hoàn toàn với gói dịch vụ trả phí.',
        coffeeBank: 'Ngân hàng',
        coffeeAccount: 'Số tài khoản',
        coffeeOwner: 'Chủ tài khoản',
        coffeeNote: 'Nội dung: Ung ho Aurelia Lyceum',
        coffeeMissing: 'Chưa cấu hình biến NEXT_PUBLIC_COFFEE_ACCOUNT_NO trong .env.local.',
        close: 'Đóng',
        prevPage: 'Trước',
        nextPage: 'Sau',
        pageOf: 'Trang',
        scrollHint: 'Bảng dữ liệu rộng — hỗ trợ thanh cuộn ngang đồng bộ trên & dưới',
        mode3d: '3D',
        mode2d: '2D',
        weatherLabel: 'Thời tiết',
        langLabel: 'Ngôn ngữ',
        demoTableTitle: 'Kiểm thử Bảng Ma trận & Chỉ số p-d (Thanh cuộn ngang kép)',
        accountRole: 'Vai trò',
        role_admin: 'Quản trị viên',
        role_teacher: 'Giáo viên',
        role_student: 'Học sinh',
        role_guest: 'Khách vãng lai',
        accessDeniedTitle: 'Khu vực giới hạn phân quyền',
        accessDeniedBody: 'Tài khoản hiện tại không đủ quyền truy cập phân khu này. Vui lòng đăng nhập bằng tài khoản được cấp quyền phù hợp.',
        backHome: 'Quay về trang chủ',
        emptyStateTitle: 'Chưa có dữ liệu trong tài khoản',
        emptyStateBody: 'Hệ thống chỉ hiển thị 100% dữ liệu thật thuộc quyền sở hữu của bạn (không chèn dữ liệu giả). Hãy bắt đầu nạp học liệu hoặc khám phá Kho chung.',
        footerCopyright: 'Aurelia Lyceum — Nền tảng Giáo dục Toán học Cổ điển & Khảo thí Chuẩn hóa.',
    },
    auth: {
        signInTitle: 'Đăng nhập Học viện Aurelia Lyceum',
        signUpTitle: 'Tạo tài khoản Học viện',
        subtitle: 'Khách vãng lai chỉ xem dữ liệu Demo. Đăng nhập để sử dụng 100% dữ liệu thật và lưu tiến độ cá nhân.',
        emailLabel: 'Địa chỉ Email',
        passwordLabel: 'Mật khẩu (tối thiểu 6 ký tự)',
        fullNameLabel: 'Họ và tên (hoặc Bí danh học tập)',
        submitSignIn: 'Đăng nhập bằng Email',
        submitSignUp: 'Đăng ký tài khoản',
        switchToSignUp: 'Chưa có tài khoản? Đăng ký ngay',
        switchToSignIn: 'Đã có tài khoản? Đăng nhập',
        orContinueWith: 'Hoặc tiếp tục nhanh bằng',
        googleButton: 'Đăng nhập với Google',
        consentLabel: 'Tôi đã đọc và đồng ý với Chính sách Bảo mật (Nghị định 13/2023/NĐ-CP), Điều khoản Dịch vụ và Quy chế Diễn đàn Agora.',
        consentRequired: 'Bạn bắt buộc phải đồng ý Chính sách Bảo mật (Nghị định 13) trước khi đăng ký.',
        under16Label: 'Học sinh dưới 16 tuổi (hệ thống tự động dùng mã bí danh/SBD khi hiển thị công khai).',
        signUpSuccess: 'Đăng ký thành công. Vui lòng kiểm tra hộp thư để xác nhận (nếu đã bật xác thực email) hoặc đăng nhập ngay.',
        errorGeneric: 'Không thể xác thực tài khoản. Vui lòng kiểm tra lại thông tin đăng nhập.',
        viewLegalLink: 'Xem trọn bộ Pháp lý & Bảo mật',
    },
    zones: {
        realmTitle: 'Vương quốc Tri thức 3D / 2D',
        realmSubtitle: 'Bản đồ các Đền đài cổ đại: Học viện Lyceum, Thư viện Alexandria và Quần đảo Atlantis.',
        realmDemoNotice: 'Bạn đang trải nghiệm chế độ Khách vãng lai (chỉ đọc dữ liệu Demo công khai, không ghi CSDL).',
        realmRealNotice: 'Đang đồng bộ 100% tiến độ học tập thật và trạng thái mở khóa Đền đài của tài khoản.',
        realmEmpty: 'Chưa có Đền đài nào được công bố.',
        lyceumTitle: 'Xưởng Khảo thí Lyceum (Giáo viên)',
        lyceumSubtitle: 'Sàn nạp câu hỏi theo lô (5–10 câu), Parser LaTeX thuần (0đ), Cây chương trình kép, Ma trận đề thi và chỉ số p-d.',
        lyceumQuestions: 'Câu hỏi thuộc quyền dùng',
        lyceumMatrices: 'Ma trận đề thi',
        lyceumCurriculum: 'Nút Cây Chương trình',
        lyceumTopics: 'Nút Cây Chuyên đề',
        olympusTitle: 'Đỉnh Olympus — Quản trị & Giám sát Hệ thống',
        olympusSubtitle: 'Phê duyệt Kho chung, kiểm duyệt Diễn đàn Agora, giám sát AI 8 tầng và đối soát doanh thu kê khai thuế.',
        olympusUsers: 'Tài khoản hệ thống',
        olympusPendingThreads: 'Chủ đề Agora chờ duyệt',
        olympusPayments: 'Giao dịch dịch vụ',
        olympusAiLogs: 'Lượt gọi AI 8 tầng',
        journalTitle: 'Nhật ký Tri thức',
        journalSubtitle: 'Các bài viết chuyên sâu về AI, Công nghệ, STEM, Nghiên cứu Khoa học, Đổi mới Sáng tạo & Thăm dò dư luận.',
        agoraTitle: 'Quảng trường Agora',
        agoraSubtitle: 'Diễn đàn tách chủ đề học thuật và Sàn Xin / Trao đổi / Đặt hàng câu hỏi chuẩn ex_test.sty.',
        agoraTierNote: 'Khách vãng lai được đọc bài ghim công khai; thành viên đăng nhập & gói Học giả được đăng bài và đặt hàng câu hỏi.',
    },
    legal: {
        pageTitle: 'Pháp lý, Bảo mật Dữ liệu & Minh bạch Tài chính',
        pageSubtitle: 'Khung tuân thủ đầy đủ quy định pháp luật Việt Nam khi vận hành công khai nền tảng Aurelia Lyceum.',
        tocPrivacy: '1. Bảo mật Dữ liệu (NĐ 13/2023)',
        tocTerms: '2. Điều khoản Dịch vụ',
        tocTax: '3. Minh bạch Thuế & Phí',
        tocAgora: '4. Quy chế Agora (NĐ 147/2024)',
        privacyTitle: '1. Chính sách Bảo vệ Dữ liệu Cá nhân (Nghị định 13/2023/NĐ-CP)',
        privacyP1: 'Hệ thống áp dụng nguyên tắc thu thập tối thiểu: chỉ lưu thông tin cần thiết để xác thực tài khoản và ghi nhận tiến độ học tập. Mọi dữ liệu tài khoản đều được bảo vệ bằng cơ chế phân quyền dòng (RLS) trên PostgreSQL.',
        privacyP2: 'Đối với học sinh dưới 16 tuổi, hệ thống cấp mã bí danh/Số báo danh tự động (AL-XXXXXXXX) và tuyệt đối không công khai họ tên thật, email hay thông tin định danh cá nhân trên bảng xếp hạng và diễn đàn.',
        privacyP3: 'Người dùng có quyền xem, trích xuất bản sao dữ liệu cá nhân hoặc yêu cầu xóa vĩnh viễn tài khoản cùng toàn bộ lịch sử học tập bất kỳ lúc nào.',
        termsTitle: '2. Điều khoản Sử dụng Dịch vụ',
        termsP1: 'Khách vãng lai chỉ được phép đọc dữ liệu Demo công khai (is_demo_public = true). Người dùng đăng nhập chịu trách nhiệm về tính chính xác và bản quyền học liệu LaTeX mình tải lên Sàn Kiểm Duyệt.',
        termsP2: 'Nghiêm cấm mọi hành vi trích xuất tự động kho câu hỏi trái phép, gian lận trong phòng thi trực tuyến hoặc chia sẻ khóa API riêng (BYOK) sai mục đích.',
        taxTitle: '3. Minh bạch Thuế, Phí & Tách bạch Dòng tiền tại Việt Nam',
        taxP1: 'Tách bạch tuyệt đối hai dòng tiền: (a) Biểu tượng Ly cà phê đá là khoản ủng hộ tinh thần tự nguyện, hoàn toàn không bắt buộc và không gắn điều kiện mở khóa tính năng; (b) Gói thành viên / Credits học thuật là phí dịch vụ số niêm yết công khai bằng VNĐ, đối soát tự động minh bạch.',
        taxP2: 'Credits học thuật là đơn vị tài nguyên sử dụng MỘT CHIỀU bên trong nền tảng để đăng phiếu đặt hàng câu hỏi hoặc dùng công cụ AI nâng cao — TUYỆT ĐỐI KHÔNG quy đổi ngược ra tiền mặt, KHÔNG chuyển khoản giữa các tài khoản người dùng và KHÔNG gắn yếu tố cá cược/may rủi.',
        taxP3: 'Hoạt động thu phí dịch vụ tuân thủ đầy đủ nghĩa vụ đăng ký kinh doanh, lưu vết lịch sử giao dịch phục vụ kê khai thuế GTGT/TNCN và xuất hóa đơn điện tử theo quy định pháp luật thuế Việt Nam hiện hành.',
        agoraTitle: '4. Quy chế Hoạt động Diễn đàn Agora (Nghị định 147/2024/NĐ-CP)',
        agoraP1: 'Mọi bài đăng thảo luận và phiếu đặt hàng câu hỏi trên Quảng trường Agora đều áp dụng cơ chế kiểm duyệt (moderation_logs), bộ lọc từ khóa vi phạm và chuẩn định dạng học thuật.',
        agoraP2: 'Cấm tuyệt đối nội dung vi phạm pháp luật Việt Nam, phát ngôn thù ghét, spam thương mại hoặc đăng tải tài liệu xâm phạm quyền sở hữu trí tuệ.',
        lastUpdated: 'Phiên bản hiệu lực: 1.0 — Cập nhật tháng 12/2026.',
    },
    mythos: {
        lyceum: 'Học viện Lyceum',
        alexandria: 'Thư viện Alexandria',
        atlantis: 'Quần đảo Atlantis',
        weather_mediterranean_dawn: 'Bình minh Địa Trung Hải',
        weather_golden_antiquity: 'Nắng vàng Cổ đại',
        weather_aegean_dusk: 'Hoàng hôn Biển Aegean',
        weather_philosopher_night: 'Đêm sao Triết gia',
        weather_temple_mist: 'Sương mù Đền đài',
    },
    math: {
        curriculumTree: 'Cây Chương trình',
        topicTree: 'Cây Chuyên đề',
        cognitiveLevel: 'Mức độ tư duy',
        difficultyP: 'Độ khó (p)',
        discriminationD: 'Độ phân cách (d)',
        variationTable: 'Bảng biến thiên',
        highOrderApp: 'Vận dụng cao',
        questionFormat: 'Định dạng câu hỏi',
        distractorAnalysis: 'Phân tích nhiễu',
    },
    stem: {
        ai8Layers: 'Kiến trúc AI 8 tầng',
        stemResearch: 'STEM & Nghiên cứu Khoa học',
        innovation: 'Đổi mới Sáng tạo',
        hybridParser: 'Parser LaTeX thuần (0đ)',
    },
};

const enDict = {
    ui: {
        brandName: 'AURELIA LYCEUM',
        brandTagline: 'Academy of Golden Knowledge',
        navRealm: '3D Realm',
        navLyceum: 'Assessment Studio',
        navJournal: 'Knowledge Journal',
        navAgora: 'Agora Forum',
        navOlympus: 'Olympus Admin',
        navLegal: 'Legal & Compliance',
        login: 'Sign In',
        logout: 'Sign Out',
        guestMode: 'Guest Mode (Demo)',
        realDataBadge: 'Live Account Data',
        backToTop: 'Back to top',
        coffeeTitle: 'Buy Admin an Iced Coffee',
        coffeeSubtitle: 'Voluntary moral support — strictly separated from paid service plans.',
        coffeeBank: 'Bank',
        coffeeAccount: 'Account No.',
        coffeeOwner: 'Account Holder',
        coffeeNote: 'Memo: Support Aurelia Lyceum',
        coffeeMissing: 'NEXT_PUBLIC_COFFEE_ACCOUNT_NO is not configured in .env.local.',
        close: 'Close',
        prevPage: 'Prev',
        nextPage: 'Next',
        pageOf: 'Page',
        scrollHint: 'Wide data table — synchronized top & bottom horizontal scrollbars',
        mode3d: '3D',
        mode2d: '2D',
        weatherLabel: 'Weather',
        langLabel: 'Language',
        demoTableTitle: 'Matrix & p-d Psychometrics Preview (Dual Horizontal Scroll)',
        accountRole: 'Role',
        role_admin: 'Administrator',
        role_teacher: 'Teacher',
        role_student: 'Student',
        role_guest: 'Guest',
        accessDeniedTitle: 'Restricted Access Zone',
        accessDeniedBody: 'Your current account role does not have permission to access this area. Please sign in with an authorized account.',
        backHome: 'Return to Home',
        emptyStateTitle: 'No records in your account yet',
        emptyStateBody: 'The platform strictly displays 100% real data owned by your account (zero fallback mock data). Start ingesting questions or exploring the shared bank.',
        footerCopyright: 'Aurelia Lyceum — Classical 3D Mathematics & Standardized Assessment Platform.',
    },
    auth: {
        signInTitle: 'Sign In to Aurelia Lyceum',
        signUpTitle: 'Create Academy Account',
        subtitle: 'Guests preview public demo records only. Sign in for 100% real account data and personal mastery tracking.',
        emailLabel: 'Email Address',
        passwordLabel: 'Password (minimum 6 characters)',
        fullNameLabel: 'Full Name (or Study Alias)',
        submitSignIn: 'Sign In with Email',
        submitSignUp: 'Create Account',
        switchToSignUp: 'Need an account? Sign up now',
        switchToSignIn: 'Already have an account? Sign in',
        orContinueWith: 'Or continue seamlessly with',
        googleButton: 'Continue with Google',
        consentLabel: 'I have read and agree to the Personal Data Protection Policy (Decree 13/2023/ND-CP), Terms of Service, and Agora Forum Rules.',
        consentRequired: 'You must accept the Personal Data Protection Policy (Decree 13) before signing up.',
        under16Label: 'Student under 16 years old (public displays will automatically use an anonymous alias code).',
        signUpSuccess: 'Registration successful. Check your email for confirmation (if enabled) or sign in directly.',
        errorGeneric: 'Authentication failed. Please verify your credentials and try again.',
        viewLegalLink: 'Read full Legal & Privacy Policies',
    },
    zones: {
        realmTitle: '3D / 2D Knowledge Realm',
        realmSubtitle: 'Ancient sanctuaries of mathematics: Lyceum Academy, Library of Alexandria, and Atlantis Archipelago.',
        realmDemoNotice: 'You are in Guest Preview mode (read-only public demo records, no database writes).',
        realmRealNotice: 'Synchronized with 100% live personal progress and sanctuary unlock status.',
        realmEmpty: 'No learning sanctuaries published yet.',
        lyceumTitle: 'Lyceum Assessment Studio (Teachers)',
        lyceumSubtitle: 'Batch ingestion (5–10 items), zero-cost LaTeX parser, dual taxonomy trees, exam matrices, and p-d analytics.',
        lyceumQuestions: 'Accessible Questions',
        lyceumMatrices: 'Exam Matrices',
        lyceumCurriculum: 'Curriculum Nodes',
        lyceumTopics: 'Topic Taxonomy Nodes',
        olympusTitle: 'Mount Olympus — System Governance',
        olympusSubtitle: 'Shared bank review, Agora moderation queue, 8-layer AI monitoring, and tax-compliant revenue reconciliation.',
        olympusUsers: 'Registered Profiles',
        olympusPendingThreads: 'Pending Agora Threads',
        olympusPayments: 'Service Transactions',
        olympusAiLogs: '8-Layer AI Calls',
        journalTitle: 'Knowledge Journal',
        journalSubtitle: 'In-depth essays on AI, Technology, STEM, Scientific Research, Innovation & community polls.',
        agoraTitle: 'Agora Square',
        agoraSubtitle: 'Topic-separated academic forum and structured ex_test.sty question request/exchange desk.',
        agoraTierNote: 'Guests may read public pinned discussions; logged-in members & Scholar plans unlock posting and structured question requests.',
    },
    legal: {
        pageTitle: 'Legal, Data Privacy & Financial Transparency',
        pageSubtitle: 'Full compliance framework under Vietnamese regulations for operating Aurelia Lyceum publicly.',
        tocPrivacy: '1. Data Privacy (Decree 13/2023)',
        tocTerms: '2. Terms of Service',
        tocTax: '3. Tax & Fee Transparency',
        tocAgora: '4. Agora Rules (Decree 147/2024)',
        privacyTitle: '1. Personal Data Protection Policy (Decree 13/2023/ND-CP)',
        privacyP1: 'We practice strict data minimization: collecting only credentials and academic progress required to operate the platform. Every account table is enforced with PostgreSQL Row-Level Security (RLS).',
        privacyP2: 'For students under 16, the platform assigns an automatic alias code (AL-XXXXXXXX) and never exposes real names, emails, or identifiers on public leaderboards or forums.',
        privacyP3: 'Users retain the right to inspect, export a copy of their personal data, or permanently delete their account and records at any time.',
        termsTitle: '2. Terms of Service',
        termsP1: 'Guests are limited to read-only public demo data (is_demo_public = true). Authenticated users are responsible for the accuracy and copyright compliance of LaTeX materials uploaded to the staging board.',
        termsP2: 'Automated scraping of the question bank, online exam cheating, or misuse of BYOK API keys is strictly prohibited.',
        taxTitle: '3. Tax, Fee & Financial Separation Policy (Vietnam)',
        taxP1: 'Strict separation of two cash flows: (a) The Iced Coffee icon represents voluntary moral support, never mandatory and never tied to unlocking paid features; (b) Membership plans / Academic Credits are transparent paid digital services priced in VND with automated webhook reconciliation.',
        taxP2: 'Academic Credits are ONE-WAY in-platform utility units for question requests or advanced AI tools — NEVER redeemable for cash, NEVER transferable between user accounts, and NEVER tied to gambling or chance.',
        taxP3: 'Paid service operations comply with Vietnamese business registration, transaction ledger auditing for VAT/PIT declarations, and e-invoicing regulations.',
        agoraTitle: '4. Agora Community Moderation Policy (Decree 147/2024/ND-CP)',
        agoraP1: 'All discussions and question requests on Agora Square undergo moderation review (moderation_logs), prohibited keyword filtering, and academic formatting standards.',
        agoraP2: 'Content violating Vietnamese law, hate speech, commercial spam, or copyright infringement is strictly forbidden.',
        lastUpdated: 'Effective Version: 1.0 — Updated December 2026.',
    },
    mythos: {
        lyceum: 'Lyceum Academy',
        alexandria: 'Library of Alexandria',
        atlantis: 'Atlantis Archipelago',
        weather_mediterranean_dawn: 'Mediterranean Dawn',
        weather_golden_antiquity: 'Golden Antiquity',
        weather_aegean_dusk: 'Aegean Dusk',
        weather_philosopher_night: 'Philosopher Night',
        weather_temple_mist: 'Temple Mist',
    },
    math: {
        curriculumTree: 'Curriculum Tree',
        topicTree: 'Topic Taxonomy',
        cognitiveLevel: 'Cognitive Level',
        difficultyP: 'Difficulty (p)',
        discriminationD: 'Discrimination Index (d)',
        variationTable: 'Variation Table',
        highOrderApp: 'High-Order Application',
        questionFormat: 'Question Format',
        distractorAnalysis: 'Distractor Analysis',
    },
    stem: {
        ai8Layers: '8-Layer AI Architecture',
        stemResearch: 'STEM & Scientific Research',
        innovation: 'Innovation',
        hybridParser: 'Zero-Cost Deterministic LaTeX Parser',
    },
};

writeUtf8('src/i18n/dictionaries/vi.json', JSON.stringify(viDict, null, 2) + '\n');
writeUtf8('src/i18n/dictionaries/en.json', JSON.stringify(enDict, null, 2) + '\n');

// ============================================================================
// 3. LOI RBAC THUAN TYPESCRIPT + SESSION SERVER HELPER
// ============================================================================
writeUtf8(
    'src/lib/auth/rbac.ts',
    `export type UserRole = 'guest' | 'student' | 'teacher' | 'admin';
export type AppZone = 'realm' | 'lyceum' | 'olympus';

export function canAccessZone(role: UserRole, zone: AppZone): boolean {
  if (zone === 'realm') return true;
  if (zone === 'lyceum') return role === 'teacher' || role === 'admin';
  if (zone === 'olympus') return role === 'admin';
  return false;
}

export function getDefaultHomeForRole(role: UserRole): string {
  if (role === 'admin') return '/olympus';
  if (role === 'teacher') return '/lyceum';
  return '/realm';
}

export function sanitizeNextPath(rawNext: string | null | undefined, fallback = '/realm'): string {
  if (!rawNext || typeof rawNext !== 'string') return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\\\')) {
    return fallback;
  }
  return trimmed;
}
`
);

writeUtf8(
    'src/lib/auth/session.ts',
    `import { createClient } from '@/lib/supabase/server';
import type { UserRole } from './rbac';

export interface UserProfileSummary {
  id: string;
  role: Exclude<UserRole, 'guest'>;
  display_name: string;
  alias_code: string | null;
  membership_tier: 'free' | 'member' | 'pro';
  is_under_16: boolean;
}

export interface ServerSessionContext {
  isGuest: boolean;
  role: UserRole;
  email: string | null;
  profile: UserProfileSummary | null;
}

export async function getServerSession(): Promise<ServerSessionContext> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { isGuest: true, role: 'guest', email: null, profile: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isGuest: true, role: 'guest', email: null, profile: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, display_name, alias_code, membership_tier, is_under_16')
    .eq('id', user.id)
    .maybeSingle();

  const resolvedRole: Exclude<UserRole, 'guest'> =
    profile?.role === 'admin' || profile?.role === 'teacher' ? profile.role : 'student';

  return {
    isGuest: false,
    role: resolvedRole,
    email: user.email ?? null,
    profile: profile
      ? {
          id: profile.id,
          role: resolvedRole,
          display_name: profile.display_name || user.email || '',
          alias_code: profile.alias_code ?? null,
          membership_tier: profile.membership_tier ?? 'free',
          is_under_16: Boolean(profile.is_under_16),
        }
      : {
          id: user.id,
          role: 'student',
          display_name: user.email || '',
          alias_code: null,
          membership_tier: 'free',
          is_under_16: false,
        },
  };
}
`
);

// ============================================================================
// 4. MIDDLEWARE SUPABASE SSR + BAO VE TUYEN LYCEUM / OLYMPUS
// ============================================================================
writeUtf8(
    'src/middleware.ts',
    `import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PROTECTED_PREFIXES = ['/lyceum', '/olympus'];

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return supabaseResponse;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const requiresAuth = PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (requiresAuth && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
`
);

// ============================================================================
// 5. AUTH ROUTES (CALLBACK + SIGNOUT) & TRANG DANG NHAP /LOGIN
// ============================================================================
writeUtf8(
    'src/app/auth/callback/route.ts',
    `import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sanitizeNextPath } from '@/lib/auth/rbac';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/realm');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        await supabase.from('user_consents').upsert(
          [
            { user_id: user.id, consent_type: 'privacy_nd13', policy_version: '1.0' },
            { user_id: user.id, consent_type: 'terms_of_service', policy_version: '1.0' },
          ],
          { onConflict: 'user_id,consent_type,policy_version' }
        );
      }
      return NextResponse.redirect(new URL(nextPath, origin));
    }
  }

  return NextResponse.redirect(new URL('/login?error=auth_callback_failed', origin));
}
`
);

writeUtf8(
    'src/app/auth/signout/route.ts',
    `import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const { origin } = new URL(request.url);
  return NextResponse.redirect(new URL('/', origin), { status: 303 });
}
`
);

writeUtf8(
    'src/components/auth/AuthForm.tsx',
    `'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  nextPath: string;
  initialError?: string;
}

export function AuthForm({ nextPath, initialError }: Props) {
  const { t } = useAppContext();
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [under16, setUnder16] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialError ? t('auth.errorGeneric') : null
  );
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (mode === 'signup' && !consentChecked) {
      setErrorMsg(t('auth.consentRequired'));
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();

      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          setErrorMsg(error.message || t('auth.errorGeneric'));
          return;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: \`\${window.location.origin}/auth/callback?next=\${encodeURIComponent(nextPath)}\`,
            data: { full_name: fullName.trim() || undefined, is_under_16: under16 },
          },
        });
        if (error) {
          setErrorMsg(error.message || t('auth.errorGeneric'));
          return;
        }

        if (data.session && data.user) {
          await supabase.from('user_consents').upsert(
            [
              { user_id: data.user.id, consent_type: 'privacy_nd13', policy_version: '1.0' },
              { user_id: data.user.id, consent_type: 'terms_of_service', policy_version: '1.0' },
              { user_id: data.user.id, consent_type: 'forum_rules', policy_version: '1.0' },
            ],
            { onConflict: 'user_id,consent_type,policy_version' }
          );
          if (under16) {
            await supabase.from('profiles').update({ is_under_16: true }).eq('id', data.user.id);
          }
          router.push(nextPath);
          router.refresh();
          return;
        }

        setSuccessMsg(t('auth.signUpSuccess'));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: \`\${window.location.origin}/auth/callback?next=\${encodeURIComponent(nextPath)}\`,
        },
      });
      if (error) setErrorMsg(error.message || t('auth.errorGeneric'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-[#24324A] bg-[#131D2E] p-6 shadow-xl">
      <div className="mb-5">
        <h1 className="al-heading text-[#D4AF37]">
          {mode === 'signin' ? t('auth.signInTitle') : t('auth.signUpTitle')}
        </h1>
        <p className="al-label mt-1.5">{t('auth.subtitle')}</p>
      </div>

      {errorMsg && (
        <div className="al-label mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2.5 text-red-200">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="al-label mb-4 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-3 py-2.5 text-emerald-200">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <div>
            <label className="al-label mb-1 block">{t('auth.fullNameLabel')}</label>
            <div className="relative">
              <User className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#9FB0C8]" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] py-2 pr-3 pl-9 outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>
        )}

        <div>
          <label className="al-label mb-1 block">{t('auth.emailLabel')}</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#9FB0C8]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] py-2 pr-3 pl-9 outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        <div>
          <label className="al-label mb-1 block">{t('auth.passwordLabel')}</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-[#9FB0C8]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] py-2 pr-3 pl-9 outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {mode === 'signup' && (
          <div className="space-y-2.5 rounded-lg border border-[#24324A] bg-[#0B1320]/70 p-3">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#D4AF37]"
              />
              <span className="al-label text-[#F1ECE1]/90">{t('auth.consentLabel')}</span>
            </label>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                checked={under16}
                onChange={(e) => setUnder16(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#1E6F8C]"
              />
              <span className="al-label">{t('auth.under16Label')}</span>
            </label>
            <Link
              href="/legal"
              className="al-label inline-flex items-center gap-1 text-[#D4AF37] hover:underline"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('auth.viewLegalLink')}
            </Link>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="al-body w-full rounded-lg bg-[#D4AF37] py-2.5 font-semibold text-[#0B1320] transition hover:bg-[#e1be4d] disabled:opacity-50"
        >
          {mode === 'signin' ? t('auth.submitSignIn') : t('auth.submitSignUp')}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#24324A]" />
        <span className="al-label">{t('auth.orContinueWith')}</span>
        <div className="h-px flex-1 bg-[#24324A]" />
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogleLogin}
        className="al-body w-full rounded-lg border border-[#24324A] bg-[#0B1320] py-2.5 text-[#F1ECE1] transition hover:border-[#D4AF37] disabled:opacity-50"
      >
        {t('auth.googleButton')}
      </button>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() => {
            setMode((prev) => (prev === 'signin' ? 'signup' : 'signin'));
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className="al-label text-[#D4AF37] hover:underline"
        >
          {mode === 'signin' ? t('auth.switchToSignUp') : t('auth.switchToSignIn')}
        </button>
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(auth)/login/page.tsx',
    `import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { getDefaultHomeForRole, sanitizeNextPath } from '@/lib/auth/rbac';
import { AuthForm } from '@/components/auth/AuthForm';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const session = await getServerSession();

  if (!session.isGuest) {
    redirect(sanitizeNextPath(params.next, getDefaultHomeForRole(session.role)));
  }

  const nextPath = sanitizeNextPath(params.next, '/realm');
  return (
    <div className="py-6">
      <AuthForm nextPath={nextPath} initialError={params.error} />
    </div>
  );
}
`
);

// ============================================================================
// 6. COMPONENT ACCESS DENIED + KHUNG 3 PHAN KHU (REALM / LYCEUM / OLYMPUS)
// ============================================================================
writeUtf8(
    'src/components/auth/AccessDeniedCard.tsx',
    `'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function AccessDeniedCard() {
  const { t } = useAppContext();
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-[#D4AF37]/40 bg-[#131D2E] p-6 text-center">
      <ShieldAlert className="mx-auto h-10 w-10 text-[#D4AF37]" />
      <h1 className="al-heading mt-3 text-[#D4AF37]">{t('ui.accessDeniedTitle')}</h1>
      <p className="al-body mt-2 text-[#9FB0C8]">{t('ui.accessDeniedBody')}</p>
      <div className="mt-5 flex justify-center gap-3">
        <Link
          href="/"
          className="al-label rounded-lg border border-[#24324A] bg-[#0B1320] px-4 py-2 text-[#F1ECE1] hover:border-[#D4AF37]"
        >
          {t('ui.backHome')}
        </Link>
        <Link
          href="/login"
          className="al-label rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320]"
        >
          {t('ui.login')}
        </Link>
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/components/zones/RealmShellClient.tsx',
    `'use client';

import { Compass } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export interface RealmItem {
  id: string;
  slug: string;
  mythos_title_vi: string;
  mythos_title_en: string;
  architecture_zone: string;
  is_demo_public: boolean;
}

export function RealmShellClient({
  realms,
  isGuest,
}: {
  realms: RealmItem[];
  isGuest: boolean;
}) {
  const { locale, renderMode, weather, t } = useAppContext();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="al-heading text-[#D4AF37]">{t('zones.realmTitle')}</h1>
            <p className="al-label mt-1">{t('zones.realmSubtitle')}</p>
          </div>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {isGuest ? t('ui.guestMode') : t('ui.realDataBadge')} · {renderMode.toUpperCase()} · {t('mythos.weather_' + weather)}
          </span>
        </div>
        <p className="al-label mt-3 text-[#D4AF37]/90">
          {isGuest ? t('zones.realmDemoNotice') : t('zones.realmRealNotice')}
        </p>
      </section>

      {realms.length === 0 ? (
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6 text-center">
          <p className="al-body text-[#9FB0C8]">{t('zones.realmEmpty')}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {realms.map((realm) => (
            <article
              key={realm.id}
              className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5 transition hover:border-[#D4AF37]"
            >
              <div className="flex items-center justify-between">
                <span className="al-label uppercase tracking-wider text-[#1E6F8C]">
                  {realm.architecture_zone}
                </span>
                <Compass className="h-4 w-4 text-[#D4AF37]" />
              </div>
              <h2 className="al-body mt-2 font-semibold text-[#F1ECE1]">
                {locale === 'vi' ? realm.mythos_title_vi : realm.mythos_title_en}
              </h2>
              <p className="al-label mt-2">{realm.slug}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(realm)/realm/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { RealmShellClient, type RealmItem } from '@/components/zones/RealmShellClient';

export default async function RealmPage() {
  const session = await getServerSession();
  const supabase = await createClient();

  let query = supabase
    .from('learning_realms')
    .select('id, slug, mythos_title_vi, mythos_title_en, architecture_zone, is_demo_public')
    .order('sort_order', { ascending: true });

  if (session.isGuest) {
    query = query.eq('is_demo_public', true);
  }

  const { data } = await query;
  const realms: RealmItem[] = (data ?? []) as RealmItem[];

  return <RealmShellClient realms={realms} isGuest={session.isGuest} />;
}
`
);

writeUtf8(
    'src/components/zones/MetricsShellClient.tsx',
    `'use client';

import { useAppContext } from '@/i18n/AppProviders';

interface MetricCard {
  labelKey: string;
  value: number;
}

export function MetricsShellClient({
  titleKey,
  subtitleKey,
  metrics,
}: {
  titleKey: string;
  subtitleKey: string;
  metrics: MetricCard[];
}) {
  const { t } = useAppContext();
  const isAllEmpty = metrics.every((m) => m.value === 0);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#D4AF37]">{t(titleKey)}</h1>
          <span className="al-label rounded-full border border-[#D4AF37]/50 bg-[#0B1320] px-3 py-1 text-[#D4AF37]">
            {t('ui.realDataBadge')}
          </span>
        </div>
        <p className="al-label mt-1.5">{t(subtitleKey)}</p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.labelKey} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <div className="al-label">{t(m.labelKey)}</div>
            <div className="mt-2 text-2xl font-semibold text-[#D4AF37]">{m.value}</div>
          </div>
        ))}
      </div>

      {isAllEmpty && (
        <div className="rounded-xl border border-dashed border-[#24324A] bg-[#131D2E]/60 p-6">
          <h2 className="al-body font-semibold text-[#F1ECE1]">{t('ui.emptyStateTitle')}</h2>
          <p className="al-label mt-1">{t('ui.emptyStateBody')}</p>
        </div>
      )}
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(lyceum)/lyceum/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MetricsShellClient } from '@/components/zones/MetricsShellClient';

export default async function LyceumPage() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [qRes, mRes, cRes, tRes] = await Promise.all([
    supabase.from('question_bank').select('id', { count: 'exact', head: true }),
    supabase.from('exam_matrices').select('id', { count: 'exact', head: true }),
    supabase.from('curriculum_nodes').select('id', { count: 'exact', head: true }),
    supabase.from('topic_nodes').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <MetricsShellClient
      titleKey="zones.lyceumTitle"
      subtitleKey="zones.lyceumSubtitle"
      metrics={[
        { labelKey: 'zones.lyceumQuestions', value: qRes.count ?? 0 },
        { labelKey: 'zones.lyceumMatrices', value: mRes.count ?? 0 },
        { labelKey: 'zones.lyceumCurriculum', value: cRes.count ?? 0 },
        { labelKey: 'zones.lyceumTopics', value: tRes.count ?? 0 },
      ]}
    />
  );
}
`
);

writeUtf8(
    'src/app/(olympus)/olympus/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MetricsShellClient } from '@/components/zones/MetricsShellClient';

export default async function OlympusPage() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'olympus')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [uRes, fRes, pRes, aRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('forum_threads')
      .select('id', { count: 'exact', head: true })
      .eq('moderation_status', 'pending'),
    supabase.from('payment_transactions').select('id', { count: 'exact', head: true }),
    supabase.from('ai_usage_logs').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <MetricsShellClient
      titleKey="zones.olympusTitle"
      subtitleKey="zones.olympusSubtitle"
      metrics={[
        { labelKey: 'zones.olympusUsers', value: uRes.count ?? 0 },
        { labelKey: 'zones.olympusPendingThreads', value: fRes.count ?? 0 },
        { labelKey: 'zones.olympusPayments', value: pRes.count ?? 0 },
        { labelKey: 'zones.olympusAiLogs', value: aRes.count ?? 0 },
      ]}
    />
  );
}
`
);

// ============================================================================
// 7. KHUNG NHAT KY TRI THUC (/JOURNAL) & DIEN DAN AGORA (/AGORA)
// ============================================================================
writeUtf8(
    'src/components/zones/JournalShellClient.tsx',
    `'use client';

import { useAppContext } from '@/i18n/AppProviders';

export interface JournalPostItem {
  id: string;
  slug: string;
  category: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
}

export function JournalShellClient({
  posts,
  isGuest,
}: {
  posts: JournalPostItem[];
  isGuest: boolean;
}) {
  const { locale, t } = useAppContext();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#D4AF37]">{t('zones.journalTitle')}</h1>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1">
            {isGuest ? t('ui.guestMode') : t('ui.realDataBadge')}
          </span>
        </div>
        <p className="al-label mt-1.5">{t('zones.journalSubtitle')}</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.id} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <span className="al-label uppercase tracking-wider text-[#1E6F8C]">{post.category}</span>
            <h2 className="al-body mt-2 font-semibold text-[#F1ECE1]">
              {locale === 'vi' ? post.title_vi : post.title_en}
            </h2>
            <p className="al-label mt-2">{locale === 'vi' ? post.summary_vi : post.summary_en}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/journal/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { JournalShellClient, type JournalPostItem } from '@/components/zones/JournalShellClient';

export default async function JournalPage() {
  const session = await getServerSession();
  const supabase = await createClient();

  let query = supabase
    .from('journal_posts')
    .select('id, slug, category, title_vi, title_en, summary_vi, summary_en')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (session.isGuest) {
    query = query.eq('is_demo_public', true);
  }

  const { data } = await query;
  return <JournalShellClient posts={(data ?? []) as JournalPostItem[]} isGuest={session.isGuest} />;
}
`
);

writeUtf8(
    'src/components/zones/AgoraShellClient.tsx',
    `'use client';

import { useAppContext } from '@/i18n/AppProviders';

export interface ForumCategoryItem {
  id: string;
  slug: string;
  title_vi: string;
  title_en: string;
  min_tier_to_post: string;
}

export function AgoraShellClient({
  categories,
  isGuest,
}: {
  categories: ForumCategoryItem[];
  isGuest: boolean;
}) {
  const { locale, t } = useAppContext();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="al-heading text-[#D4AF37]">{t('zones.agoraTitle')}</h1>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1">
            {isGuest ? t('ui.guestMode') : t('ui.realDataBadge')}
          </span>
        </div>
        <p className="al-label mt-1.5">{t('zones.agoraSubtitle')}</p>
        <p className="al-label mt-2 text-[#D4AF37]/90">{t('zones.agoraTierNote')}</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <article key={cat.id} className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
            <div className="flex items-center justify-between">
              <h2 className="al-body font-semibold text-[#F1ECE1]">
                {locale === 'vi' ? cat.title_vi : cat.title_en}
              </h2>
              <span className="al-label rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 uppercase">
                {cat.min_tier_to_post}
              </span>
            </div>
            <p className="al-label mt-2">{cat.slug}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/agora/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { AgoraShellClient, type ForumCategoryItem } from '@/components/zones/AgoraShellClient';

export default async function AgoraPage() {
  const session = await getServerSession();
  const supabase = await createClient();

  let query = supabase
    .from('forum_categories')
    .select('id, slug, title_vi, title_en, min_tier_to_post')
    .order('sort_order', { ascending: true });

  if (session.isGuest) {
    query = query.eq('is_demo_public', true);
  }

  const { data } = await query;
  return (
    <AgoraShellClient
      categories={(data ?? []) as ForumCategoryItem[]}
      isGuest={session.isGuest}
    />
  );
}
`
);

// ============================================================================
// 8. TRANG PHAP LY CONG KHAI (/LEGAL — 4 MUC TUAN THU PHAP LUAT VN)
// ============================================================================
writeUtf8(
    'src/app/legal/page.tsx',
    `'use client';

import { ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export default function LegalPage() {
  const { t } = useAppContext();

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex items-center gap-2.5 text-[#D4AF37]">
          <ShieldCheck className="h-5 w-5" />
          <h1 className="al-heading text-[#D4AF37]">{t('legal.pageTitle')}</h1>
        </div>
        <p className="al-label mt-2">{t('legal.pageSubtitle')}</p>

        <nav className="mt-4 flex flex-wrap gap-2">
          <a href="#privacy" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]">
            {t('legal.tocPrivacy')}
          </a>
          <a href="#terms" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]">
            {t('legal.tocTerms')}
          </a>
          <a href="#tax" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]">
            {t('legal.tocTax')}
          </a>
          <a href="#agora" className="al-label rounded-md border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]">
            {t('legal.tocAgora')}
          </a>
        </nav>
      </section>

      <section id="privacy" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#D4AF37]">{t('legal.privacyTitle')}</h2>
        <p className="al-body">{t('legal.privacyP1')}</p>
        <p className="al-body">{t('legal.privacyP2')}</p>
        <p className="al-body">{t('legal.privacyP3')}</p>
      </section>

      <section id="terms" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#D4AF37]">{t('legal.termsTitle')}</h2>
        <p className="al-body">{t('legal.termsP1')}</p>
        <p className="al-body">{t('legal.termsP2')}</p>
      </section>

      <section id="tax" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#D4AF37]">{t('legal.taxTitle')}</h2>
        <p className="al-body">{t('legal.taxP1')}</p>
        <p className="al-body">{t('legal.taxP2')}</p>
        <p className="al-body">{t('legal.taxP3')}</p>
      </section>

      <section id="agora" className="scroll-mt-24 rounded-xl border border-[#24324A] bg-[#131D2E] p-6 space-y-2.5">
        <h2 className="al-heading text-[#D4AF37]">{t('legal.agoraTitle')}</h2>
        <p className="al-body">{t('legal.agoraP1')}</p>
        <p className="al-body">{t('legal.agoraP2')}</p>
        <p className="al-label pt-2 text-[#D4AF37]">{t('legal.lastUpdated')}</p>
      </section>
    </div>
  );
}
`
);

// ============================================================================
// 9. CAP NHAT MYTHOSTOPBAR (DIEU HUONG 3 PHAN KHU + AUTH), FOOTER & LAYOUT
// ============================================================================
writeUtf8(
    'src/components/ui/MythosTopBar.tsx',
    `'use client';

import Link from 'next/link';
import { Box, CloudSun, Globe, Layers, LogIn, LogOut } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import type { UserRole } from '@/lib/auth/rbac';

interface Props {
  role: UserRole;
  displayName: string | null;
}

export function MythosTopBar({ role, displayName }: Props) {
  const { locale, toggleLocale, renderMode, toggleRenderMode, weather, cycleWeather, t } =
    useAppContext();

  const isGuest = role === 'guest';

  return (
    <header className="sticky top-0 z-30 border-b border-[#24324A] bg-[#0B1320]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#D4AF37] bg-[#131D2E] text-sm font-bold text-[#D4AF37]">
            AL
          </span>
          <div>
            <div className="text-[15px] font-semibold tracking-wider text-[#D4AF37]">
              {t('ui.brandName')}
            </div>
            <div className="al-label text-[12px]">{t('ui.brandTagline')}</div>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-4">
          <Link href="/realm" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navRealm')}
          </Link>
          {(role === 'teacher' || role === 'admin') && (
            <Link href="/lyceum" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
              {t('ui.navLyceum')}
            </Link>
          )}
          <Link href="/journal" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navJournal')}
          </Link>
          <Link href="/agora" className="al-label text-[#F1ECE1] hover:text-[#D4AF37]">
            {t('ui.navAgora')}
          </Link>
          {role === 'admin' && (
            <Link href="/olympus" className="al-label text-[#D4AF37] hover:underline">
              {t('ui.navOlympus')}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleWeather}
            title={t('ui.weatherLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
          >
            <CloudSun className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden lg:inline">{t('mythos.weather_' + weather)}</span>
          </button>

          <button
            type="button"
            onClick={toggleRenderMode}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#1E6F8C]"
          >
            {renderMode === '3d' ? (
              <Box className="h-3.5 w-3.5 text-[#1E6F8C]" />
            ) : (
              <Layers className="h-3.5 w-3.5 text-[#D4AF37]" />
            )}
            <span>{renderMode === '3d' ? t('ui.mode3d') : t('ui.mode2d')}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label={t('ui.langLabel')}
            className="al-label flex items-center gap-1.5 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 font-medium text-[#D4AF37] hover:border-[#D4AF37]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{locale.toUpperCase()}</span>
          </button>

          {isGuest ? (
            <Link
              href="/login"
              className="al-label flex items-center gap-1.5 rounded-md bg-[#D4AF37] px-3 py-1.5 font-semibold text-[#0B1320] hover:bg-[#e1be4d]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t('ui.login')}</span>
            </Link>
          ) : (
            <form action="/auth/signout" method="post" className="flex items-center gap-2">
              <span className="al-label hidden sm:inline text-[#F1ECE1]">
                {displayName} ({t('ui.role_' + role)})
              </span>
              <button
                type="submit"
                title={t('ui.logout')}
                className="al-label flex items-center gap-1 rounded-md border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-[#F1ECE1] hover:border-[#D4AF37]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span className="hidden md:inline">{t('ui.logout')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </header>
  );
}
`
);

writeUtf8(
    'src/components/ui/MythosFooter.tsx',
    `'use client';

import Link from 'next/link';
import { useAppContext } from '@/i18n/AppProviders';

export function MythosFooter() {
  const { t } = useAppContext();

  return (
    <footer className="mt-12 border-t border-[#24324A] bg-[#0B1320]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6">
        <p className="al-label">{t('ui.footerCopyright')}</p>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/legal#privacy" className="al-label hover:text-[#D4AF37]">
            {t('legal.tocPrivacy')}
          </Link>
          <Link href="/legal#terms" className="al-label hover:text-[#D4AF37]">
            {t('legal.tocTerms')}
          </Link>
          <Link href="/legal#tax" className="al-label hover:text-[#D4AF37]">
            {t('legal.tocTax')}
          </Link>
          <Link href="/legal#agora" className="al-label hover:text-[#D4AF37]">
            {t('legal.tocAgora')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
`
);

writeUtf8(
    'src/app/layout.tsx',
    `import type { Metadata } from 'next';
import './globals.css';
import { AppProviders } from '@/i18n/AppProviders';
import { MythosTopBar } from '@/components/ui/MythosTopBar';
import { MythosFooter } from '@/components/ui/MythosFooter';
import { BackToTopButton } from '@/components/ui/BackToTopButton';
import { IcedCoffeeSupportWidget } from '@/components/ui/IcedCoffeeSupportWidget';
import { getServerSession } from '@/lib/auth/session';

export const metadata: Metadata = {
  title: 'Aurelia Lyceum — Học viện Tri thức Ánh kim',
  description: 'Nền tảng Giáo dục Toán học 3D Thần thoại Hy Lạp, Khảo thí Ma trận & AI 8 tầng.',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  const displayLabel = session.profile
    ? session.profile.is_under_16 && session.profile.alias_code
      ? session.profile.alias_code
      : session.profile.display_name
    : null;

  return (
    <html lang="vi">
      <body className="antialiased">
        <AppProviders>
          <div className="flex min-h-screen flex-col">
            <MythosTopBar role={session.role} displayName={displayLabel} />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
            <MythosFooter />
          </div>
          <BackToTopButton />
          <IcedCoffeeSupportWidget />
        </AppProviders>
      </body>
    </html>
  );
}
`
);

// ============================================================================
// 10. UNIT TEST VITEST CHO RBAC & CHONG OPEN REDIRECT
// ============================================================================
writeUtf8(
    'tests/auth-rbac.test.ts',
    `import { describe, expect, it } from 'vitest';
import { canAccessZone, getDefaultHomeForRole, sanitizeNextPath } from '@/lib/auth/rbac';

describe('Aurelia Lyceum RBAC Matrix', () => {
  it('allows all roles to view /realm (guest in demo mode, users in real mode)', () => {
    expect(canAccessZone('guest', 'realm')).toBe(true);
    expect(canAccessZone('student', 'realm')).toBe(true);
    expect(canAccessZone('teacher', 'realm')).toBe(true);
    expect(canAccessZone('admin', 'realm')).toBe(true);
  });

  it('restricts /lyceum strictly to teacher and admin', () => {
    expect(canAccessZone('guest', 'lyceum')).toBe(false);
    expect(canAccessZone('student', 'lyceum')).toBe(false);
    expect(canAccessZone('teacher', 'lyceum')).toBe(true);
    expect(canAccessZone('admin', 'lyceum')).toBe(true);
  });

  it('restricts /olympus strictly to admin', () => {
    expect(canAccessZone('guest', 'olympus')).toBe(false);
    expect(canAccessZone('student', 'olympus')).toBe(false);
    expect(canAccessZone('teacher', 'olympus')).toBe(false);
    expect(canAccessZone('admin', 'olympus')).toBe(true);
  });

  it('sanitizes next redirect path against open-redirect attacks', () => {
    expect(sanitizeNextPath('/lyceum')).toBe('/lyceum');
    expect(sanitizeNextPath('https://evil.example')).toBe('/realm');
    expect(sanitizeNextPath('//evil.example/phish')).toBe('/realm');
    expect(sanitizeNextPath('/\\\\evil')).toBe('/realm');
    expect(sanitizeNextPath(undefined)).toBe('/realm');
  });

  it('routes roles to their expected default home', () => {
    expect(getDefaultHomeForRole('admin')).toBe('/olympus');
    expect(getDefaultHomeForRole('teacher')).toBe('/lyceum');
    expect(getDefaultHomeForRole('student')).toBe('/realm');
  });
});
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 4 ===');