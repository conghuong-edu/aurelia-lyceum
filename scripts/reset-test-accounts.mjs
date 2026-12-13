import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function loadEnvLocal() {
    const envPath = path.join(ROOT, '.env.local');
    const env = { ...process.env };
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
    console.error(
        '[ERROR] Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY.\n' +
        'Hãy thêm SUPABASE_SERVICE_ROLE_KEY vào .env.local (lấy tại Supabase -> Project Settings -> API -> service_role)\n' +
        'hoặc chạy tạm trong PowerShell: $env:SUPABASE_SERVICE_ROLE_KEY = "eyJ..."'
    );
    process.exit(1);
}

const ADMIN_HEADERS = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
};

const TARGET_ACCOUNTS = [
    {
        email: 'admin@aurelia.edu.vn',
        password: '123456',
        displayName: 'Admin Aurelia',
        role: 'admin',
        tier: 'pro',
        initialStars: null,
    },
    {
        email: 'gv@aurelia.edu.vn',
        password: '123456',
        displayName: 'Giáo viên Toán',
        role: 'teacher',
        tier: 'pro',
        initialStars: null,
    },
    {
        email: 'hocsinh12@aurelia.edu.vn',
        password: '123456',
        displayName: 'Minh Anh (HS Lớp 12)',
        role: 'student',
        tier: 'free',
        initialStars: 30,
    },
];

async function apiJson(url, options = {}) {
    const res = await fetch(url, {
        ...options,
        headers: { ...ADMIN_HEADERS, ...(options.headers || {}) },
    });
    const text = await res.text();
    let json = null;
    try {
        json = text ? JSON.parse(text) : null;
    } catch {
        json = text;
    }
    return { ok: res.ok, status: res.status, data: json };
}

async function listAllUsers() {
    const all = [];
    for (let page = 1; page <= 10; page += 1) {
        const res = await apiJson(`${SUPABASE_URL}/auth/v1/admin/users?page=${page}&per_page=200`);
        if (!res.ok) throw new Error(`Không đọc được danh sách user: HTTP ${res.status} ${JSON.stringify(res.data)}`);
        const batch = Array.isArray(res.data?.users) ? res.data.users : [];
        all.push(...batch);
        if (batch.length < 200) break;
    }
    return all;
}

async function ensureUser(existingMap, spec) {
    const existing = existingMap.get(spec.email.toLowerCase());
    if (existing) {
        const upd = await apiJson(`${SUPABASE_URL}/auth/v1/admin/users/${existing.id}`, {
            method: 'PUT',
            body: JSON.stringify({
                password: spec.password,
                email_confirm: true,
                user_metadata: { display_name: spec.displayName },
            }),
        });
        if (!upd.ok) throw new Error(`Lỗi cập nhật ${spec.email}: ${JSON.stringify(upd.data)}`);
        console.log(`[RESET] Đặt lại mật khẩu 123456 cho ${spec.email} (${existing.id.slice(0, 8)}...)`);
        return existing.id;
    }

    const crt = await apiJson(`${SUPABASE_URL}/auth/v1/admin/users`, {
        method: 'POST',
        body: JSON.stringify({
            email: spec.email,
            password: spec.password,
            email_confirm: true,
            user_metadata: { display_name: spec.displayName },
        }),
    });
    if (!crt.ok || !crt.data?.id) {
        throw new Error(`Lỗi tạo mới ${spec.email}: ${JSON.stringify(crt.data)}`);
    }
    console.log(`[CREATE] Tạo mới ${spec.email} / 123456 (${crt.data.id.slice(0, 8)}...)`);
    return crt.data.id;
}

async function upsertProfile(userId, spec) {
    const res = await apiJson(`${SUPABASE_URL}/rest/v1/profiles?on_conflict=id`, {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify({
            id: userId,
            display_name: spec.displayName,
            role: spec.role,
            membership_tier: spec.tier,
        }),
    });
    if (!res.ok) {
        throw new Error(`Lỗi cập nhật profiles cho ${spec.email}: ${JSON.stringify(res.data)}`);
    }
    console.log(`[PROFILE] ${spec.email} -> role=${spec.role}, tier=${spec.tier}, name="${spec.displayName}"`);
}

async function ensureStudentStars(userId, targetStars) {
    const cur = await apiJson(
        `${SUPABASE_URL}/rest/v1/user_credits_ledger?select=delta&user_id=eq.${userId}`
    );
    if (!cur.ok || !Array.isArray(cur.data)) return;

    const balance = cur.data.reduce((sum, r) => sum + Number(r.delta || 0), 0);
    if (balance === targetStars) {
        console.log(`[STARS] Ví Sao của hocsinh12 đã đủ ${balance} ★`);
        return;
    }

    const diff = targetStars - balance;
    const ins = await apiJson(`${SUPABASE_URL}/rest/v1/user_credits_ledger`, {
        method: 'POST',
        body: JSON.stringify({
            user_id: userId,
            delta: diff,
            reason: 'welcome_bonus',
        }),
    });
    if (ins.ok) {
        console.log(`[STARS] Đã điều chỉnh Ví Sao hocsinh12 (${diff >= 0 ? '+' : ''}${diff} ★ -> tổng ${targetStars} ★)`);
    } else {
        console.warn(`[WARN] Không ghi được user_credits_ledger: ${JSON.stringify(ins.data)}`);
    }
}

async function reassignDemoContent(oldUserId, newAdminId) {
    const pairs = [
        ['journal_posts', 'author_id'],
        ['forum_threads', 'author_id'],
        ['forum_replies', 'author_id'],
    ];
    for (const [table, col] of pairs) {
        await apiJson(`${SUPABASE_URL}/rest/v1/${table}?${col}=eq.${oldUserId}`, {
            method: 'PATCH',
            body: JSON.stringify({ [col]: newAdminId }),
        }).catch(() => { });
    }
}

async function main() {
    console.log('=== DỌN TÀI KHOẢN CŨ & KHỞI TẠO 3 TÀI KHOẢN TEST (PASS: 123456) ===');
    const existingUsers = await listAllUsers();
    const existingMap = new Map(
        existingUsers.filter((u) => u.email).map((u) => [u.email.toLowerCase(), u])
    );

    // 1) Tạo / đặt lại 3 tài khoản chuẩn trước
    const keepIds = new Map();
    for (const spec of TARGET_ACCOUNTS) {
        const id = await ensureUser(existingMap, spec);
        keepIds.set(spec.role, id);
        await upsertProfile(id, spec);
        if (typeof spec.initialStars === 'number') {
            await ensureStudentStars(id, spec.initialStars);
        }
    }

    const adminId = keepIds.get('admin');
    const keepIdSet = new Set(keepIds.values());

    // 2) Chuyển bài mẫu (nếu có) về admin mới rồi xóa sạch các user cũ khác
    let deleted = 0;
    for (const u of existingUsers) {
        if (keepIdSet.has(u.id)) continue;
        await reassignDemoContent(u.id, adminId);
        const del = await apiJson(`${SUPABASE_URL}/auth/v1/admin/users/${u.id}`, {
            method: 'DELETE',
        });
        if (del.ok) {
            deleted += 1;
            console.log(`[DELETE] Đã xóa tài khoản cũ: ${u.email || u.id}`);
        } else {
            console.warn(`[WARN] Không xóa được ${u.email || u.id}: HTTP ${del.status}`);
        }
    }

    console.log('\n=== HOÀN TẤT KHỞI TẠO ===');
    console.log(`Đã xóa ${deleted} tài khoản cũ. Hệ thống hiện chỉ còn đúng 3 tài khoản đăng nhập (cùng pass 123456):`);
    console.log('  1. Admin   : admin@aurelia.edu.vn      / 123456');
    console.log('  2. GV      : gv@aurelia.edu.vn         / 123456');
    console.log('  3. HS      : hocsinh12@aurelia.edu.vn  / 123456  (30 ★)');
    console.log('  4. Khách   : Không đăng nhập (mở Tab Ẩn danh)');
}

main().catch((err) => {
    console.error('[FATAL]', err.message || err);
    process.exit(1);
});