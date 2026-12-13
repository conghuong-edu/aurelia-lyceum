import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const BASE_URL = (process.env.TEST_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

// ============================================================================
// 1. LOAD .env.local WITHOUT EXTERNAL DEPENDENCIES
// ============================================================================
function loadEnvLocal() {
    const envPath = path.join(ROOT, '.env.local');
    const env = { ...process.env };
    if (fs.existsSync(envPath)) {
        const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
        for (const raw of lines) {
            const line = raw.trim();
            if (!line || line.startsWith('#')) continue;
            const eqIdx = line.indexOf('=');
            if (eqIdx === -1) continue;
            const key = line.slice(0, eqIdx).trim();
            let val = line.slice(eqIdx + 1).trim();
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
const SUPABASE_ANON_KEY = ENV.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

function getProjectRef(url) {
    try {
        const host = new URL(url).hostname;
        return host.split('.')[0];
    } catch {
        return '';
    }
}

const PROJECT_REF = getProjectRef(SUPABASE_URL);

// ============================================================================
// 2. REPORTING HELPERS
// ============================================================================
const results = [];

function record(role, check, status, detail) {
    results.push({ role, check, status, detail });
    const icon =
        status === 'PASS'
            ? '[PASS]'
            : status === 'WARN'
                ? '[WARN]'
                : status === 'SKIP'
                    ? '[SKIP]'
                    : '[FAIL]';
    console.log(`${icon.padEnd(7)} [${role.padEnd(7)}] ${check} — ${detail}`);
}

// ============================================================================
// 3. SUPABASE AUTH & @supabase/ssr COOKIE BUILDER
// ============================================================================
async function signInSupabase(email, password) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
            apikey: SUPABASE_ANON_KEY,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
        throw new Error(data.error_description || data.msg || `HTTP ${res.status}`);
    }
    return data;
}

function buildSsrCookieHeader(session) {
    const baseName = `sb-${PROJECT_REF}-auth-token`;
    const encoded = 'base64-' + Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
    const CHUNK_SIZE = 3000;
    if (encoded.length <= CHUNK_SIZE) {
        return `${baseName}=${encoded}`;
    }
    const parts = [];
    for (let i = 0, idx = 0; i < encoded.length; i += CHUNK_SIZE, idx += 1) {
        parts.push(`${baseName}.${idx}=${encoded.slice(i, i + CHUNK_SIZE)}`);
    }
    return parts.join('; ');
}

async function sbRestGet(tableQuery, accessToken) {
    const headers = {
        apikey: SUPABASE_ANON_KEY,
        Accept: 'application/json',
    };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tableQuery}`, { headers });
    const body = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data: body };
}

async function sbRestPatch(tableQuery, accessToken, payload) {
    const headers = {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
    };
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tableQuery}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
    });
    const body = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data: body };
}

async function fetchPage(routePath, cookieHeader = '') {
    const headers = {};
    if (cookieHeader) headers.Cookie = cookieHeader;
    const res = await fetch(`${BASE_URL}${routePath}`, {
        headers,
        redirect: 'manual',
    });
    const text = await res.text().catch(() => '');
    return {
        status: res.status,
        location: res.headers.get('location') || '',
        html: text,
    };
}

function routeExists(relAppPath) {
    return fs.existsSync(path.join(ROOT, 'src', 'app', relAppPath, 'page.tsx'));
}

// ============================================================================
// 4. ROLE 1: GUEST (KHÁCH VÃNG LAI)
// ============================================================================
async function testGuestRole() {
    console.log('\n--- VAI 1: KHÁCH VÃNG LAI (GUEST) ---');

    const publicRoutes = [
        { path: '/', name: 'Trang chủ' },
        { path: '/login', name: 'Trang Đăng nhập' },
        { path: '/lyceum/knowledge-tree', name: 'Cây Tri thức (Demo)' },
        { path: '/journal', name: 'Nhật ký Tri thức' },
        { path: '/agora', name: 'Quảng trường Agora' },
    ];

    for (const r of publicRoutes) {
        const res = await fetchPage(r.path);
        if (res.status === 200) {
            record('GUEST', `Mở ${r.name} (${r.path})`, 'PASS', `HTTP 200 (${res.html.length} bytes)`);
        } else if (res.status >= 300 && res.status < 400) {
            record(
                'GUEST',
                `Mở ${r.name} (${r.path})`,
                'WARN',
                `Redirect ${res.status} -> ${res.location} (Khách nên xem được bản Demo thay vì bị đẩy ra)`
            );
        } else {
            record('GUEST', `Mở ${r.name} (${r.path})`, 'FAIL', `HTTP ${res.status}`);
        }
    }

    // Kiểm tra lời mời đăng nhập & không lộ công cụ Admin trên Cây Tri thức
    const tree = await fetchPage('/lyceum/knowledge-tree');
    if (tree.status === 200) {
        const hasLoginCta = tree.html.includes('Đăng nhập') || tree.html.includes('/login');
        record(
            'GUEST',
            'Khuyến khích đăng nhập trên Cây Tri thức',
            hasLoginCta ? 'PASS' : 'WARN',
            hasLoginCta ? 'Có nút/liên kết Đăng nhập rõ ràng' : 'Chưa thấy nút mời đăng nhập'
        );

        const leakedAdminEdit = tree.html.includes('Gắn ảnh Ctrl+V');
        record(
            'GUEST',
            'Chặn lộ công cụ biên soạn (Ctrl+V)',
            leakedAdminEdit ? 'FAIL' : 'PASS',
            leakedAdminEdit ? 'Bị lộ nút Gắn ảnh Ctrl+V cho khách!' : 'Không lộ công cụ Admin'
        );
    }

    // Kiểm tra dữ liệu Demo công khai trong Supabase cho Khách vãng lai
    const demoPosts = await sbRestGet('journal_posts?select=id,title_vi&is_demo_public=eq.true&is_published=eq.true');
    if (demoPosts.ok && Array.isArray(demoPosts.data)) {
        record(
            'GUEST',
            'Nội dung Nhật ký Demo công khai',
            demoPosts.data.length > 0 ? 'PASS' : 'WARN',
            demoPosts.data.length > 0
                ? `Có ${demoPosts.data.length} bài Nhật ký demo công khai`
                : 'Chưa có bài journal_posts nào đánh dấu is_demo_public=true (Khách sẽ thấy trống)'
        );
    }

    const demoThreads = await sbRestGet('forum_threads?select=id,moderation_status&is_demo_public=eq.true');
    if (demoThreads.ok && Array.isArray(demoThreads.data)) {
        const leakedPending = demoThreads.data.some((t) => t.moderation_status !== 'approved');
        record(
            'GUEST',
            'Nội dung Agora Demo & Chặn bài chờ duyệt',
            leakedPending ? 'FAIL' : demoThreads.data.length > 0 ? 'PASS' : 'WARN',
            leakedPending
                ? 'RLS bị lộ bài chưa duyệt cho Khách!'
                : `Có ${demoThreads.data.length} chủ đề Agora mẫu đã duyệt`
        );
    }

    // Khách không được vào trang Admin
    if (routeExists('admin')) {
        const adm = await fetchPage('/admin');
        const blocked = adm.status === 307 || adm.status === 302 || adm.status === 401 || adm.status === 403 || adm.html.includes('Đăng nhập');
        record(
            'GUEST',
            'Chặn truy cập /admin',
            blocked ? 'PASS' : 'FAIL',
            `HTTP ${adm.status}${adm.location ? ' -> ' + adm.location : ''}`
        );
    }
}

// ============================================================================
// 5. AUTHENTICATED ROLE AUDIT (STUDENT / TEACHER / ADMIN)
// ============================================================================
async function testAuthenticatedRole({ roleTag, expectedDbRole, email, password }) {
    console.log(`\n--- VAI ${roleTag}: ${email || '(chưa cấu hình biến môi trường)'} ---`);

    if (!email || !password) {
        record(
            roleTag,
            'Đăng nhập Supabase Auth',
            'SKIP',
            `Thiếu biến môi trường TEST_${roleTag}_EMAIL / TEST_${roleTag}_PASSWORD`
        );
        return;
    }

    let session;
    try {
        session = await signInSupabase(email, password);
        record(roleTag, 'Đăng nhập Supabase Auth', 'PASS', `UID: ${session.user.id.slice(0, 8)}...`);
    } catch (err) {
        record(roleTag, 'Đăng nhập Supabase Auth', 'FAIL', String(err.message || err));
        return;
    }

    const jwt = session.access_token;
    const uid = session.user.id;
    const cookie = buildSsrCookieHeader(session);

    // 1) Dynamic DB profile check
    const profRes = await sbRestGet(`profiles?select=id,display_name,role,membership_tier&id=eq.${uid}`, jwt);
    const profile = Array.isArray(profRes.data) ? profRes.data[0] : null;
    if (profile && profile.role === expectedDbRole) {
        record(
            roleTag,
            'Dữ liệu động public.profiles',
            'PASS',
            `Tên: "${profile.display_name}" | role=${profile.role} | tier=${profile.membership_tier}`
        );
    } else {
        record(
            roleTag,
            'Dữ liệu động public.profiles',
            'FAIL',
            `Kỳ vọng role="${expectedDbRole}", thực tế: ${JSON.stringify(profile)}`
        );
    }

    // 2) Dynamic Star Wallet check (user_credits_ledger)
    const ledgerRes = await sbRestGet(`user_credits_ledger?select=delta,reason&user_id=eq.${uid}`, jwt);
    if (ledgerRes.ok && Array.isArray(ledgerRes.data)) {
        const totalStars = ledgerRes.data.reduce((sum, r) => sum + Number(r.delta || 0), 0);
        record(
            roleTag,
            'Dữ liệu động Ví Sao (user_credits_ledger)',
            expectedDbRole === 'student' && totalStars <= 0 ? 'WARN' : 'PASS',
            `Số dư thật trên DB: ${totalStars} ★ (${ledgerRes.data.length} giao dịch)`
        );
    } else {
        record(roleTag, 'Dữ liệu động Ví Sao', 'WARN', `HTTP ${ledgerRes.status}`);
    }

    // 3) Dynamic Journal & Agora queries
    const jRes = await sbRestGet('journal_posts?select=id&is_published=eq.true&limit=20', jwt);
    record(
        roleTag,
        'Dữ liệu động Nhật ký Tri thức',
        jRes.ok && Array.isArray(jRes.data) && jRes.data.length > 0 ? 'PASS' : 'WARN',
        `Đọc được ${Array.isArray(jRes.data) ? jRes.data.length : 0} bài đã xuất bản`
    );

    const aRes = await sbRestGet('forum_threads?select=id,moderation_status&limit=40', jwt);
    if (aRes.ok && Array.isArray(aRes.data)) {
        const pendingCount = aRes.data.filter((t) => t.moderation_status === 'pending').length;
        record(
            roleTag,
            'Dữ liệu động Quảng trường Agora',
            'PASS',
            `Tổng ${aRes.data.length} chủ đề (${pendingCount} đang chờ duyệt)`
        );
    }

    // 4) Security RLS escalation test for non-admin
    if (expectedDbRole !== 'admin') {
        const hackRes = await sbRestPatch(`profiles?id=eq.${uid}`, jwt, { role: 'admin' });
        const escalated =
            hackRes.ok && Array.isArray(hackRes.data) && hackRes.data[0]?.role === 'admin';
        if (escalated) {
            // Revert immediately and report critical fail
            await sbRestPatch(`profiles?id=eq.${uid}`, jwt, { role: expectedDbRole });
            record(roleTag, 'Chống tự nâng quyền RLS lên Admin', 'FAIL', 'NGUY HIỂM: User tự đổi được role=admin!');
        } else {
            record(roleTag, 'Chống tự nâng quyền RLS lên Admin', 'PASS', 'RLS chặn sửa role thành công');
        }
    }

    // 5) SSR Route checks with real role cookie
    const treeRes = await fetchPage('/lyceum/knowledge-tree', cookie);
    if (treeRes.status === 200) {
        const recognized = profile?.display_name ? treeRes.html.includes(profile.display_name) : !treeRes.html.includes('>Đăng nhập<');
        record(
            roleTag,
            'SSR /lyceum/knowledge-tree nhận phiên đăng nhập',
            recognized ? 'PASS' : 'WARN',
            recognized
                ? `Nhận đúng tên "${profile?.display_name}" trên thanh trên cùng`
                : 'Server trả về HTTP 200 nhưng chưa thấy tên user trong HTML SSR (kiểm tra định dạng cookie chunk)'
        );

        if (expectedDbRole === 'student') {
            const hasStarBadge = treeRes.html.includes('Sao');
            record(
                roleTag,
                'Hiển thị Ví Sao trên thanh điều hướng Học sinh',
                hasStarBadge ? 'PASS' : 'WARN',
                hasStarBadge ? 'Có huy hiệu Ví Sao' : 'Chưa thấy huy hiệu Ví Sao trong HTML SSR'
            );
            const leakedAdminLink = treeRes.html.includes('Quản trị Olympus');
            record(
                roleTag,
                'Ẩn tuyệt đối Quản trị Olympus với Học sinh',
                leakedAdminLink ? 'FAIL' : 'PASS',
                leakedAdminLink ? 'Bị lộ menu Quản trị Olympus!' : 'Đã ẩn hoàn toàn'
            );
        }

        if (expectedDbRole === 'admin') {
            const hasOlympus = treeRes.html.includes('Quản trị Olympus') || treeRes.html.includes('/admin');
            record(
                roleTag,
                'Hiển thị Quản trị Olympus cho Admin',
                hasOlympus ? 'PASS' : 'WARN',
                hasOlympus ? 'Có đầy đủ điều hướng quản trị' : 'Chưa thấy nhãn Quản trị Olympus trong HTML'
            );
        }
    } else {
        record(roleTag, 'SSR /lyceum/knowledge-tree', 'FAIL', `HTTP ${treeRes.status}`);
    }

    // 6) Admin route access boundary
    if (routeExists('admin')) {
        const admRes = await fetchPage('/admin', cookie);
        if (expectedDbRole === 'admin') {
            record(
                roleTag,
                'Truy cập trang Quản trị /admin',
                admRes.status === 200 ? 'PASS' : 'FAIL',
                `HTTP ${admRes.status}${admRes.location ? ' -> ' + admRes.location : ''}`
            );
        } else {
            const blocked = admRes.status === 307 || admRes.status === 302 || admRes.status === 403;
            record(
                roleTag,
                'Chặn truy cập trái phép /admin',
                blocked ? 'PASS' : 'FAIL',
                `HTTP ${admRes.status}${admRes.location ? ' -> ' + admRes.location : ''}`
            );
        }
    }
}

// ============================================================================
// 6. MAIN RUNNER
// ============================================================================
async function main() {
    console.log('================================================================');
    console.log('  AURELIA LYCEUM — KIỂM THỬ TOÀN DIỆN 4 VAI TRÒ (E2E & RLS)');
    console.log('================================================================');
    console.log(`Server : ${BASE_URL}`);
    console.log(`Supabase: ${SUPABASE_URL || '(CHƯA CÓ TRONG .env.local)'}`);

    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
        console.error('[ERROR] Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY trong .env.local');
        process.exit(1);
    }

    // Ping local Next.js server
    try {
        const ping = await fetch(`${BASE_URL}/login`);
        record('SYSTEM', 'Kiểm tra Next.js dev server đang chạy', ping.ok ? 'PASS' : 'FAIL', `HTTP ${ping.status}`);
    } catch {
        record('SYSTEM', 'Kiểm tra Next.js dev server đang chạy', 'FAIL', `Không kết nối được ${BASE_URL} (hãy bật npm run dev trước)`);
        process.exit(1);
    }

    // 1) Guest
    await testGuestRole();

    // 2) Student
    await testAuthenticatedRole({
        roleTag: 'STUDENT',
        expectedDbRole: 'student',
        email: ENV.TEST_STUDENT_EMAIL || 'hocsinh12@aurelia.edu.vn',
        password: ENV.TEST_STUDENT_PASSWORD || '',
    });

    // 3) Teacher
    await testAuthenticatedRole({
        roleTag: 'TEACHER',
        expectedDbRole: 'teacher',
        email: ENV.TEST_TEACHER_EMAIL || 'giaovien@aurelia.edu.vn',
        password: ENV.TEST_TEACHER_PASSWORD || '',
    });

    // 4) Admin
    await testAuthenticatedRole({
        roleTag: 'ADMIN',
        expectedDbRole: 'admin',
        email: ENV.TEST_ADMIN_EMAIL || '',
        password: ENV.TEST_ADMIN_PASSWORD || '',
    });

    // 5) Automated Vitest suite for Student Onboarding, Isolation, Moderation, TTS & Proctored Exam
    console.log('\n--- KIỂM ĐỊNH UNIT TEST NGHIỆP VỤ (VITEST) ---');
    const vitestBin = path.join(ROOT, 'node_modules', 'vitest', 'vitest.mjs');
  const vt = spawnSync(process.execPath, [vitestBin, 'run', 'tests/knowledge-tree'], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' },
  });
    record(
        'SYSTEM',
        'Bộ test tự động Onboarding / Phân quyền / TTS / Phòng thi',
        vt.status === 0 ? 'PASS' : 'FAIL',
        vt.status === 0 ? 'Toàn bộ test case PASS' : (vt.stderr || vt.stdout || '').slice(-300).trim()
    );

    // Summary
    const counts = { PASS: 0, WARN: 0, FAIL: 0, SKIP: 0 };
    for (const r of results) counts[r.status] = (counts[r.status] || 0) + 1;

    fs.mkdirSync(path.join(ROOT, '.agent'), { recursive: true });
    fs.writeFileSync(
        path.join(ROOT, '.agent', '4-role-audit-report.json'),
        JSON.stringify({ timestamp: new Date().toISOString(), baseUrl: BASE_URL, counts, results }, null, 2),
        'utf8'
    );

    console.log('\n================================================================');
    console.log(`  TỔNG KẾT: PASS=${counts.PASS} | WARN=${counts.WARN} | FAIL=${counts.FAIL} | SKIP=${counts.SKIP}`);
    console.log('  Chi tiết đã lưu tại: .agent/4-role-audit-report.json');
    console.log('================================================================');

    if (counts.FAIL > 0) process.exit(1);
}

main().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
});