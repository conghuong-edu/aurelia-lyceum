import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type {
  MediaLayout,
  MediaScale,
  OptionMediaSize,
  QuestionMediaItem,
} from '@/modules/knowledge-tree/question-media-store';

const BUCKET_ID = 'lyceum-media';

interface CaptionMeta {
  scale?: MediaScale;
  layout?: MediaLayout;
  label?: string;
  optSize?: OptionMediaSize;
}

function parseMeta(raw: string | null): CaptionMeta {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as CaptionMeta;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return { label: raw };
  }
}

function sanitizeSlotToPath(slotKey: string, ext: string): string {
  const safe = slotKey.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 140);
  return 'questions/' + safe + '.' + ext;
}

function decodeDataUrl(dataUrl: string): { buffer: Buffer; mime: string; ext: string } | null {
  const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!m) return null;
  const mime = m[1].toLowerCase();
  const base64 = m[2];
  const ext =
    mime === 'image/webp'
      ? 'webp'
      : mime === 'image/png'
        ? 'png'
        : mime === 'image/gif'
          ? 'gif'
          : mime === 'image/svg+xml'
            ? 'svg'
            : 'jpg';
  return { buffer: Buffer.from(base64, 'base64'), mime, ext };
}

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('lesson_media_assets')
      .select('asset_key, public_url, caption, updated_at');

    if (error || !Array.isArray(data)) {
      return NextResponse.json({ items: {}, optSizes: {} });
    }

    const items: Record<string, QuestionMediaItem> = {};
    const optSizes: Record<string, OptionMediaSize> = {};

    for (const row of data) {
      const key = String(row.asset_key || '');
      if (!key) continue;
      const meta = parseMeta(typeof row.caption === 'string' ? row.caption : null);

      if (key.startsWith('opt-size::')) {
        const qId = key.slice('opt-size::'.length);
        if (meta.optSize === 'sm' || meta.optSize === 'md' || meta.optSize === 'lg') {
          optSizes[qId] = meta.optSize;
        }
        continue;
      }

      if (typeof row.public_url === 'string' && row.public_url.length > 0) {
        items[key] = {
          dataUrl: row.public_url,
          scale: meta.scale ?? 0.5,
          layout: meta.layout ?? 'center',
          updatedAt: row.updated_at ? Date.parse(String(row.updated_at)) || 0 : 0,
        };
      }
    }

    return NextResponse.json({ items, optSizes });
  } catch {
    return NextResponse.json({ items: {}, optSizes: {} });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: prof } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (prof?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin only' }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const action = String(body.action || '');

    if (action === 'upsert_image') {
      const slotKey = String(body.slotKey || '').trim();
      const dataUrl = String(body.dataUrl || '').trim();
      const scale = (body.scale as MediaScale) ?? 0.5;
      const layout = (body.layout as MediaLayout) ?? 'center';
      const label = typeof body.label === 'string' ? body.label : slotKey;

      if (!slotKey || !dataUrl) {
        return NextResponse.json({ error: 'Missing slotKey or dataUrl' }, { status: 400 });
      }

      let publicUrl = dataUrl;
      let storagePath = 'external';
      let mimeType = 'image/webp';

      const decoded = decodeDataUrl(dataUrl);
      if (decoded) {
        storagePath = sanitizeSlotToPath(slotKey, decoded.ext);
        mimeType = decoded.mime;

        const { error: uploadErr } = await supabase.storage
          .from(BUCKET_ID)
          .upload(storagePath, decoded.buffer, {
            contentType: decoded.mime,
            upsert: true,
            cacheControl: '3600',
          });

        if (uploadErr) {
          return NextResponse.json(
            { error: 'Storage upload failed: ' + uploadErr.message },
            { status: 500 }
          );
        }

        const { data: urlData } = supabase.storage.from(BUCKET_ID).getPublicUrl(storagePath);
        publicUrl = urlData.publicUrl + '?v=' + Date.now();
      }

      const { error: dbErr } = await supabase.from('lesson_media_assets').upsert(
        {
          asset_key: slotKey,
          grade: 12,
          lesson_slug: slotKey.split('::')[0] || null,
          storage_path: storagePath,
          public_url: publicUrl,
          caption: JSON.stringify({ scale, layout, label }),
          mime_type: mimeType,
          uploaded_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'asset_key' }
      );

      if (dbErr) {
        return NextResponse.json({ error: dbErr.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, publicUrl, storagePath });
    }

    if (action === 'update_config') {
      const slotKey = String(body.slotKey || '').trim();
      if (!slotKey) return NextResponse.json({ error: 'Missing slotKey' }, { status: 400 });

      const { data: existing } = await supabase
        .from('lesson_media_assets')
        .select('caption')
        .eq('asset_key', slotKey)
        .maybeSingle();

      const meta = parseMeta(typeof existing?.caption === 'string' ? existing.caption : null);
      const nextMeta: CaptionMeta = {
        ...meta,
        scale: (body.scale as MediaScale | undefined) ?? meta.scale ?? 0.5,
        layout: (body.layout as MediaLayout | undefined) ?? meta.layout ?? 'center',
      };

      await supabase
        .from('lesson_media_assets')
        .update({
          caption: JSON.stringify(nextMeta),
          updated_at: new Date().toISOString(),
        })
        .eq('asset_key', slotKey);

      return NextResponse.json({ ok: true });
    }

    if (action === 'set_opt_size') {
      const questionId = String(body.questionId || '').trim();
      const size = body.size as OptionMediaSize;
      if (!questionId || !size) {
        return NextResponse.json({ error: 'Missing questionId or size' }, { status: 400 });
      }

      await supabase.from('lesson_media_assets').upsert(
        {
          asset_key: 'opt-size::' + questionId,
          grade: 12,
          lesson_slug: questionId,
          storage_path: 'meta',
          public_url: '',
          caption: JSON.stringify({ optSize: size }),
          mime_type: 'application/json',
          uploaded_by: user.id,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'asset_key' }
      );

      return NextResponse.json({ ok: true });
    }

    if (action === 'delete_image') {
      const slotKey = String(body.slotKey || '').trim();
      if (!slotKey) return NextResponse.json({ error: 'Missing slotKey' }, { status: 400 });

      const { data: existing } = await supabase
        .from('lesson_media_assets')
        .select('storage_path')
        .eq('asset_key', slotKey)
        .maybeSingle();

      if (
        existing?.storage_path &&
        existing.storage_path !== 'external' &&
        existing.storage_path !== 'meta'
      ) {
        await supabase.storage.from(BUCKET_ID).remove([String(existing.storage_path)]);
      }

      await supabase.from('lesson_media_assets').delete().eq('asset_key', slotKey);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal error' },
      { status: 500 }
    );
  }
}
