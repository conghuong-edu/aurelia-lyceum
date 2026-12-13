import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const promptSchema = z.object({
  taskType: z.enum(['math_hint', 'latex_check', 'mythos_lore', 'exam_design', 'moderation_assist', 'general']),
  promptVi: z.string().min(12).max(2000),
  promptEn: z.string().min(12).max(2000),
});

export async function PATCH(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const json = await request.json().catch(() => null);
  const parsed = promptSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid system prompt payload.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from('ai_system_prompts')
    .select('version')
    .eq('task_type', parsed.data.taskType)
    .maybeSingle();

  const nextVersion = Number(existing?.version ?? 0) + 1;
  const { error } = await supabase.from('ai_system_prompts').upsert(
    {
      task_type: parsed.data.taskType,
      version: nextVersion,
      prompt_vi: parsed.data.promptVi.trim(),
      prompt_en: parsed.data.promptEn.trim(),
      is_active: true,
      updated_by: session.profile.id,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'task_type' }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, taskType: parsed.data.taskType, version: nextVersion });
}
