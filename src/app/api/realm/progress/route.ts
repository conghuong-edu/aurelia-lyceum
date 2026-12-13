import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const progressSchema = z.object({
  realmId: z.string().uuid(),
  masteryScore: z.number().min(0).max(100),
  completedSteps: z.array(z.number().int().min(1).max(4)).max(4),
  isUnlocked: z.boolean().default(true),
  nextRealmId: z.string().uuid().optional().nullable(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid progress payload' }, { status: 400 });
  }

  const session = await getServerSession();
  if (session.isGuest || !session.profile) {
    // Khach vang lai chi luu tam phia trinh duyet, TUYET DOI KHONG ghi CSDL
    return NextResponse.json({
      persisted: false,
      isGuest: true,
      progress: parsed.data,
    });
  }

  const supabase = await createClient();
  const studentId = session.profile.id;
  const nowIso = new Date().toISOString();

  const { error: upsertErr } = await supabase.from('student_realm_progress').upsert(
    {
      student_id: studentId,
      realm_id: parsed.data.realmId,
      mastery_score: parsed.data.masteryScore,
      completed_steps: parsed.data.completedSteps,
      is_unlocked: parsed.data.isUnlocked,
      updated_at: nowIso,
    },
    { onConflict: 'student_id,realm_id' }
  );

  if (upsertErr) {
    return NextResponse.json(
      { error: upsertErr.message || 'Failed to save realm progress (run 004_realm_progress_rls.sql).' },
      { status: 500 }
    );
  }

  // Neu dat nguong >= 70 va co Den dai ke tiep, ghi nhan mo khoa Den dai ke tiep
  if (parsed.data.nextRealmId && parsed.data.masteryScore >= 70 && parsed.data.completedSteps.includes(4)) {
    await supabase.from('student_realm_progress').upsert(
      {
        student_id: studentId,
        realm_id: parsed.data.nextRealmId,
        is_unlocked: true,
        updated_at: nowIso,
      },
      { onConflict: 'student_id,realm_id' }
    );
  }

  return NextResponse.json({
    persisted: true,
    isGuest: false,
    progress: parsed.data,
  });
}
