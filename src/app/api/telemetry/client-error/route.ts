import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sanitizeClientErrorPayload } from '@/lib/monitoring/client-error';

const errSchema = z.object({
  message: z.string().min(1).max(1000),
  digest: z.string().max(120).optional(),
  pathname: z.string().max(300).optional(),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = errSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ accepted: false }, { status: 400 });
  }

  const safe = sanitizeClientErrorPayload(parsed.data);
  console.error('[AURELIA_PROD_ERROR]', JSON.stringify(safe));

  return NextResponse.json({ accepted: true, digest: safe.digest ?? null }, { status: 202 });
}
