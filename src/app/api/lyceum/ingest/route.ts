import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { computeQuestionContentHash, sanitizeSvgMarkup } from '@/modules/latex-engine';

const assetSchema = z.object({
  slotKey: z.string().min(1).max(32),
  assetType: z.enum(['tkz_tab', 'tikz', 'pgfplots', 'raster']),
  latexSource: z.string().min(1),
  svgContent: z.string().optional().default(''),
  renderStatus: z.enum(['pending', 'ready', 'error']).default('ready'),
});

const itemSchema = z.object({
  rawTex: z.string().min(10),
  format: z.enum(['mcq_4', 'true_false', 'short_answer']),
  cognitiveLevel: z.enum(['NB', 'TH', 'VD', 'VDC']),
  visibilityScope: z.enum(['private', 'shared_public', 'exchange_gated']).default('private'),
  curriculumNodeId: z.string().uuid(),
  topicNodeId: z.string().uuid(),
  stem: z.string().min(1),
  options: z.array(z.string()),
  solutionTex: z.string().default(''),
  answerKey: z.record(z.string(), z.unknown()),
  assets: z.array(assetSchema).default([]),
});

const commitBatchSchema = z.object({
  sourceType: z.enum(['tex', 'docx', 'pdf', 'image']).default('tex'),
  items: z.array(itemSchema).min(1).max(20),
});

export async function GET() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const supabase = await createClient();
  const [currRes, topicRes, hashRes] = await Promise.all([
    supabase
      .from('curriculum_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('sort_order', { ascending: true }),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('path_slug', { ascending: true }),
    supabase.from('question_bank').select('content_hash').limit(2000),
  ]);

  return NextResponse.json({
    curriculumNodes: currRes.data ?? [],
    topicNodes: topicRes.data ?? [],
    existingHashes: (hashRes.data ?? []).map((r) => r.content_hash),
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum') || !session.profile) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = commitBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid batch payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const userId = session.profile.id;
  const itemsWithHash = parsed.data.items.map((item) => ({
    ...item,
    contentHash: computeQuestionContentHash(item.rawTex),
  }));

  const uniqueHashes = Array.from(new Set(itemsWithHash.map((i) => i.contentHash)));
  const { data: existingRows } = await supabase
    .from('question_bank')
    .select('content_hash')
    .in('content_hash', uniqueHashes);

  const existingSet = new Set((existingRows ?? []).map((r) => r.content_hash));
  const seenInBatch = new Set<string>();
  const freshItems = [];
  let duplicateHits = 0;

  for (const item of itemsWithHash) {
    if (existingSet.has(item.contentHash) || seenInBatch.has(item.contentHash)) {
      duplicateHits += 1;
      continue;
    }
    seenInBatch.add(item.contentHash);
    freshItems.push(item);
  }

  const { data: batchRow, error: batchErr } = await supabase
    .from('ingestion_batches')
    .insert({
      teacher_id: userId,
      source_type: parsed.data.sourceType,
      total_items: parsed.data.items.length,
      approved_items: freshItems.length,
      duplicate_hits: duplicateHits,
      status: 'completed',
    })
    .select('id')
    .single();

  if (batchErr || !batchRow) {
    return NextResponse.json(
      { error: batchErr?.message || 'Failed to create ingestion batch (check 002_ingestion_rls.sql).' },
      { status: 500 }
    );
  }

  let savedCount = 0;
  for (const item of freshItems) {
    const { data: qRow, error: qErr } = await supabase
      .from('question_bank')
      .insert({
        batch_id: batchRow.id,
        author_id: userId,
        original_author_id: userId,
        status: 'approved',
        visibility_scope: item.visibilityScope,
        is_demo_public: false,
        format: item.format,
        cognitive_level: item.cognitiveLevel,
        curriculum_node_id: item.curriculumNodeId,
        topic_node_id: item.topicNodeId,
        raw_tex: item.rawTex,
        parsed_ast: { stem: item.stem, options: item.options },
        content_hash: item.contentHash,
      })
      .select('id')
      .single();

    if (qErr || !qRow) {
      return NextResponse.json({ error: qErr?.message || 'Question insert failed' }, { status: 500 });
    }

    const { error: secErr } = await supabase.from('question_secrets').insert({
      question_id: qRow.id,
      answer_key: item.answerKey,
      solution_tex: item.solutionTex,
    });
    if (secErr) {
      return NextResponse.json({ error: secErr.message }, { status: 500 });
    }

    if (item.assets.length > 0) {
      const { error: assetErr } = await supabase.from('question_assets').insert(
        item.assets.map((a) => ({
          question_id: qRow.id,
          slot_key: a.slotKey,
          asset_type: a.assetType,
          latex_source: a.latexSource,
          svg_content: sanitizeSvgMarkup(a.svgContent),
          render_status: a.renderStatus,
        }))
      );
      if (assetErr) {
        return NextResponse.json({ error: assetErr.message }, { status: 500 });
      }
    }

    savedCount += 1;
  }

  return NextResponse.json({
    batchId: batchRow.id,
    savedCount,
    duplicateHits,
  });
}
