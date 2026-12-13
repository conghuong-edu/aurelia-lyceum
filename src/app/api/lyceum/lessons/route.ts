import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const gradeParam = searchParams.get('grade');
    const chapterParam = searchParams.get('chapter');

    const supabase = await createClient();
    let query = supabase
      .from('knowledge_lessons')
      .select('slug, grade, chapter_code, lesson_order, title, summary, is_demo_public, updated_at, payload')
      .eq('is_published', true)
      .order('lesson_order', { ascending: true });

    if (gradeParam && /^\d+$/.test(gradeParam)) {
      query = query.eq('grade', Number(gradeParam));
    }
    if (chapterParam) {
      query = query.eq('chapter_code', chapterParam);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ lessons: [], error: error.message }, { status: 500 });
    }
    return NextResponse.json({ lessons: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { lessons: [], error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
