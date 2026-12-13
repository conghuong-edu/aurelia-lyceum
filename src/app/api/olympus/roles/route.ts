import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const roleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['student', 'teacher', 'admin']),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = roleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid role payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ role: parsed.data.role })
    .eq('id', parsed.data.userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
