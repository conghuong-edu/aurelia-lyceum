import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const startedAt = Date.now();
  const hasSupabaseEnv = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  let dbConnected = false;
  let dbError: string | null = null;

  if (hasSupabaseEnv) {
    try {
      const supabase = await createClient();
      const { error } = await supabase
        .from('learning_realms')
        .select('id', { count: 'exact', head: true });
      if (error) {
        dbError = error.message;
      } else {
        dbConnected = true;
      }
    } catch (err) {
      dbError = err instanceof Error ? err.message : 'Unknown database probe error';
    }
  }

  const latencyMs = Math.max(1, Date.now() - startedAt);
  const url = new URL(request.url);
  const healthy = hasSupabaseEnv && dbConnected;

  return NextResponse.json(
    {
      status: healthy ? 'ok' : 'degraded',
      service: 'aurelia-lyceum',
      version: '1.0.0',
      envConfigured: hasSupabaseEnv,
      dbConnected,
      dbError: healthy ? null : dbError,
      latencyMs,
      probePath: url.pathname,
      timestamp: new Date().toISOString(),
    },
    { status: healthy ? 200 : 503 }
  );
}
