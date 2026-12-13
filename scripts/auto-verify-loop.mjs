import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const stages = [
  { name: 'check:static', command: 'npx tsc --noEmit' },
  { name: 'check:lint', command: 'npm run lint' },
  { name: 'check:i18n', command: 'node scripts/check-i18n.mjs' },
  { name: 'test:logic', command: 'npx vitest run --passWithNoTests' },
  { name: 'test:rls', command: 'node scripts/test-rls.mjs' },
];

for (const stage of stages) {
  console.log('\n>>> [AUTO-VERIFY] Dang chay: ' + stage.name + '...');
  const res = spawnSync(stage.command, {
    shell: true,
    encoding: 'utf8',
    stdio: 'pipe',
  });

  if (res.status !== 0) {
    const failure = {
      timestamp: new Date().toISOString(),
      failedStage: stage.name,
      exitCode: res.status,
      stderrTail: (res.stderr || '').slice(-1500),
      stdoutTail: (res.stdout || '').slice(-1500),
    };
    fs.writeFileSync('.agent/last-failure.json', JSON.stringify(failure, null, 2), 'utf8');
    console.error('\n[FAIL] Dung tai chot: ' + stage.name + '. Xem chi tiet tai .agent/last-failure.json');
    process.exit(1);
  }
  console.log('[PASS] ' + stage.name);
}

if (fs.existsSync('.agent/last-failure.json')) fs.unlinkSync('.agent/last-failure.json');
console.log('\n=== TOAN BO HE THONG KIEM DINH XANH (ALL PASS 5/5) ===');
