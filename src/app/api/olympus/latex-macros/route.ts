import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const upsertMacroSchema = z.object({
  macroName: z
    .string()
    .min(2)
    .max(40)
    .regex(/^\\?[a-zA-Z]+$/, 'Macro name must contain letters only'),
  expansion: z.string().min(1).max(300),
  category: z.string().min(1).max(40).default('Theme.tex'),
  description: z.string().max(200).default(''),
  isActive: z.boolean().default(true),
});

const deleteSchema = z.object({
  macroName: z.string().min(2).max(40),
});

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('latex_custom_macros')
    .select('id, macro_name, expansion, category, description, is_active, updated_at')
    .order('macro_name', { ascending: true });

  if (error) {
    return NextResponse.json({ macros: [], fallback: true, note: error.message });
  }
  return NextResponse.json({ macros: data ?? [], fallback: false });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = upsertMacroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid macro payload.' }, { status: 400 });
  }

  const normalizedName = parsed.data.macroName.startsWith('\\')
    ? parsed.data.macroName
    : '\\' + parsed.data.macroName;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('latex_custom_macros')
    .upsert(
      {
        macro_name: normalizedName,
        expansion: parsed.data.expansion.trim(),
        category: parsed.data.category.trim(),
        description: parsed.data.description.trim(),
        is_active: parsed.data.isActive,
        updated_by: session.profile.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'macro_name' }
    )
    .select('id, macro_name, expansion, category, description, is_active, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, macro: data });
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid macroName.' }, { status: 400 });
  }

  const normalizedName = parsed.data.macroName.startsWith('\\')
    ? parsed.data.macroName
    : '\\' + parsed.data.macroName;

  const supabase = await createClient();
  const { error } = await supabase
    .from('latex_custom_macros')
    .delete()
    .eq('macro_name', normalizedName);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deleted: normalizedName });
}
