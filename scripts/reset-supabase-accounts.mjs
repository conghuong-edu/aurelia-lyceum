import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnvLocal() {
    const envPath = path.join(process.cwd(), '.env.local');
    if (!fs.existsSync(envPath)) return;
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        let val = trimmed.slice(eq + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
        }
        if (!process.env[key]) process.env[key] = val;
    }
}

loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
    console.error('[LOI] Thieu NEXT_PUBLIC_SUPABASE_URL hoac SUPABASE_SERVICE_ROLE_KEY trong .env.local');
    console.error('Hay lay khoa service_role tai Supabase Dashboard -> Project Settings -> API va dan vao .env.local');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_ACCOUNTS = [
    {
        email: 'tdngoc@moet.edu.vn',
        password: 'Admin@123456',
        role: 'admin',
        display_name: 'Trần Đức Ngọc (Admin)',
        membership_tier: 'pro',
        is_under_16: false,
    },
    {
        email: 'khach@aurelia.edu.vn',
        password: 'Khach@123456',
        role: 'student',
        display_name: 'Khách Trải Nghiệm',
        membership_tier: 'free',
        is_under_16: false,
    },
];

async function listAllUsers() {
    const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) throw error;
    return data.users ?? [];
}

async function main() {
    const shouldReset = process.argv.includes('--reset');

    console.log('=== 1. DANH SACH TAI KHOAN HIEN TAI TRONG SUPABASE ===');
    const users = await listAllUsers();
    if (users.length === 0) {
        console.log('(Chua co tai khoan nao)');
    } else {
        for (const u of users) {
            console.log(
                `- ${u.email ?? '(no-email)'} | id=${u.id} | confirmed=${Boolean(u.email_confirmed_at)} | created=${u.created_at}`
            );
        }
    }

    if (!shouldReset) {
        console.log('\nChay them co --reset de xoa toan bo tai khoan cu va tao lai dung 2 tai khoan Demo:');
        console.log('  node scripts/reset-supabase-accounts.mjs --reset');
        return;
    }

    console.log('\n=== 2. DANG XOA TOAN BO TAI KHOAN CU ===');
    for (const u of users) {
        const { error: delErr } = await supabase.auth.admin.deleteUser(u.id);
        if (delErr) {
            console.error('[LOI XOA]', u.email, delErr.message);
        } else {
            console.log('[DA XOA]', u.email ?? u.id);
        }
    }

    console.log('\n=== 3. TAO MOI DUNG 2 TAI KHOAN (DA XAC NHAN SAN) ===');
    for (const acc of DEMO_ACCOUNTS) {
        const { data: created, error: createErr } = await supabase.auth.admin.createUser({
            email: acc.email,
            password: acc.password,
            email_confirm: true,
            user_metadata: {
                full_name: acc.display_name,
                is_under_16: acc.is_under_16,
            },
        });

        if (createErr || !created.user) {
            console.error('[LOI TAO]', acc.email, createErr?.message);
            continue;
        }

        const { error: profErr } = await supabase.from('profiles').upsert(
            {
                id: created.user.id,
                role: acc.role,
                display_name: acc.display_name,
                membership_tier: acc.membership_tier,
                is_under_16: acc.is_under_16,
            },
            { onConflict: 'id' }
        );

        if (profErr) {
            console.warn('[CANH BAO PROFILES]', acc.email, profErr.message);
        } else {
            console.log(`[OK] ${acc.role.toUpperCase()} | Email: ${acc.email} | Pass: ${acc.password}`);
        }
    }

    console.log('\n=== HOAN TAT RESET TAI KHOAN ===');
}

main().catch((err) => {
    console.error('[FATAL]', err);
    process.exit(1);
});