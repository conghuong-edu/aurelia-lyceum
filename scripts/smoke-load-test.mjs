const baseUrl = (process.env.LOAD_TEST_URL || 'http://localhost:3000').replace(/\/+$/, '');
const concurrency = Number(process.env.LOAD_TEST_CONCURRENCY || 6);
const rounds = Number(process.env.LOAD_TEST_ROUNDS || 3);

const endpoints = [
  '/',
  '/realm',
  '/journal',
  '/agora',
  '/billing',
  '/legal',
  '/login',
  '/robots.txt',
  '/sitemap.xml',
  '/manifest.webmanifest',
  '/api/health',
];

async function hitOnce(path) {
  const t0 = performance.now();
  try {
    const res = await fetch(baseUrl + path, { redirect: 'follow' });
    await res.text();
    const ms = Math.round(performance.now() - t0);
    return { path, status: res.status, ok: res.status >= 200 && res.status < 400, ms };
  } catch (err) {
    const ms = Math.round(performance.now() - t0);
    return {
      path,
      status: 0,
      ok: false,
      ms,
      error: err instanceof Error ? err.message : 'network error',
    };
  }
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return sorted[idx];
}

async function main() {
  console.log('=== AURELIA LYCEUM SMOKE & LOAD TEST ===');
  console.log('Target: ' + baseUrl + ' | Concurrency: ' + concurrency + ' | Rounds: ' + rounds);

  const tasks = [];
  for (let r = 0; r < rounds; r += 1) {
    for (const ep of endpoints) tasks.push(ep);
  }

  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      const idx = cursor;
      cursor += 1;
      const out = await hitOnce(tasks[idx]);
      results.push(out);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));

  const latencies = results.map((r) => r.ms).sort((a, b) => a - b);
  const failed = results.filter((r) => !r.ok);

  console.log('\nTotal requests : ' + results.length);
  console.log('Passed (2xx/3xx): ' + (results.length - failed.length));
  console.log('Failed          : ' + failed.length);
  console.log('Latency p50     : ' + percentile(latencies, 50) + ' ms');
  console.log('Latency p95     : ' + percentile(latencies, 95) + ' ms');
  console.log('Latency max     : ' + (latencies[latencies.length - 1] ?? 0) + ' ms');

  if (failed.length > 0) {
    console.error('\nFailed samples:');
    for (const f of failed.slice(0, 10)) {
      console.error(' - ' + f.path + ' -> status ' + f.status + ' (' + (f.error || 'bad status') + ')');
    }
    process.exit(1);
  }

  console.log('\n=== [LOAD TEST PASS] HE THONG CHIU TAI MUOT MA ===');
}

main();
