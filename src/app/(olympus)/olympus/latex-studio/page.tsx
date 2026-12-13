import React, { Suspense } from 'react';
import Link from 'next/link';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { createClient } from '@/lib/supabase/server';
import {
  LatexStudioClient,
  type CustomMacroRow,
} from '@/components/olympus/LatexStudioClient';

async function LatexStudioContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'olympus') || !session.profile) {
    return (
      <div className="mx-auto my-16 max-w-lg rounded-2xl border border-[#24324A] bg-[#131D2E] p-8 text-center text-[#F1ECE1]">
        <h1 className="text-xl font-bold text-[#E6C24A]">Olympus LaTeX Studio</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Khu vực quản trị dành riêng cho tài khoản Admin.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-[#E6C24A] px-4 py-2 text-sm font-semibold text-[#0B1320]"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  let initialMacros: CustomMacroRow[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('latex_custom_macros')
      .select('id, macro_name, expansion, category, description, is_active, updated_at')
      .order('macro_name', { ascending: true });
    if (Array.isArray(data)) {
      initialMacros = data as CustomMacroRow[];
    }
  } catch {
    initialMacros = [];
  }

  return <LatexStudioClient initialMacros={initialMacros} />;
}

export default function OlympusLatexStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#E6C24A]">
          Đang khởi tạo Aurelia LaTeX Studio...
        </div>
      }
    >
      <LatexStudioContent />
    </Suspense>
  );
}
