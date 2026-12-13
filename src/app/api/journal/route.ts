import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const createPostSchema = z.object({
  titleVi: z.string().min(4).max(200),
  titleEn: z.string().min(4).max(200).optional(),
  category: z.enum(['ai', 'tech', 'stem', 'research', 'innovation', 'math_edu']),
  summaryVi: z.string().min(8).max(400),
  contentMdVi: z.string().min(20).max(12000),
  isDemoPublic: z.boolean().default(true),
});

function toSlug(raw: string): string {
  const base = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${base || 'journal-entry'}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'teacher' && session.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid journal article payload' }, { status: 400 });
  }

  const supabase = await createClient();
  const slug = toSlug(parsed.data.titleEn || parsed.data.titleVi);
  const { data, error } = await supabase
    .from('journal_posts')
    .insert({
      author_id: session.profile?.id ?? null,
      slug,
      category: parsed.data.category,
      title_vi: parsed.data.titleVi,
      title_en: parsed.data.titleEn || parsed.data.titleVi,
      summary_vi: parsed.data.summaryVi,
      summary_en: parsed.data.summaryVi,
      content_md_vi: parsed.data.contentMdVi,
      content_md_en: parsed.data.contentMdVi,
      is_published: true,
      is_demo_public: parsed.data.isDemoPublic,
      published_at: new Date().toISOString(),
    })
    .select(
      'id, slug, category, title_vi, title_en, summary_vi, summary_en, content_md_vi, content_md_en, published_at'
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ post: data });
}
