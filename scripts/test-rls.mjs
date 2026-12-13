import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadEnv() {
  const envPath = path.resolve('.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}

loadEnv();
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.log('[test:rls] Chua dien NEXT_PUBLIC_SUPABASE_URL / ANON_KEY trong .env.local — SKIP an toan.');
  process.exit(0);
}

const guest = createClient(url, anonKey, { auth: { persistSession: false } });

async function run() {
  const failures = [];

  const { data: demoRealms, error: realmErr } = await guest.from('learning_realms').select('slug,is_demo_public');
  if (realmErr || !demoRealms || demoRealms.length === 0) {
    failures.push('Khach vang lai khong doc duoc learning_realms demo (chua chay SQL Migration hoac seed:demo?)');
  } else if (demoRealms.some((r) => !r.is_demo_public)) {
    failures.push('LOI BAO MAT: Khach vang lai doc lot ban ghi is_demo_public = false!');
  }

  const { data: secrets } = await guest.from('question_secrets').select('question_id');
  if (secrets && secrets.length > 0) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Khach vang lai doc duoc question_secrets!');
  }

  const { data: aiKeys } = await guest.from('user_ai_configs').select('user_id');
  if (aiKeys && aiKeys.length > 0) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Client doc duoc user_ai_configs!');
  }

  const { error: creditInsertErr } = await guest.from('user_credits_ledger').insert({
    user_id: '00000000-0000-0000-0000-000000000000',
    delta: 9999,
    reason: 'admin_adjust',
  });
  if (!creditInsertErr) {
    failures.push('LOI BAO MAT NGHIEM TRONG: Client tu ghi duoc vao user_credits_ledger!');
  }

  if (failures.length > 0) {
    console.error('[test:rls] FAIL:', failures);
    process.exit(1);
  }
  console.log('[test:rls] PASS 4/4 — Tach biet Demo/That, khoa kin dap an, khoa BYOK & khoa so cai Credits!');
}

run().catch((err) => {
  console.error('[test:rls] ERROR:', err);
  process.exit(1);
});
