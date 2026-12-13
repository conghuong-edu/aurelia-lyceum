import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { ExamRoomClient, type SafeExamQuestion } from '@/components/realm/ExamRoomClient';

async function OnlineExamRoomPageContent({
  params,
}: {
  params: Promise<{ roomCode: string }>;
}) {
  const { roomCode } = await params;
  const supabase = await createClient();

  const { data: examSet } = await supabase
    .from('exam_sets')
    .select('id, title, room_code')
    .eq('room_code', roomCode)
    .eq('is_published', true)
    .maybeSingle();

  if (!examSet) {
    return (
      <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6 text-center">
        <p className="al-body text-[#9FB0C8]">Room not found: {roomCode}</p>
      </div>
    );
  }

  const { data: variants } = await supabase
    .from('exam_variants')
    .select('id, variant_code, rendered_payload')
    .eq('exam_set_id', examSet.id)
    .order('variant_code', { ascending: true })
    .limit(1);

  const variant = variants?.[0];
  if (!variant) {
    return (
      <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6 text-center">
        <p className="al-body text-[#9FB0C8]">No exam variant available.</p>
      </div>
    );
  }

  const payload = variant.rendered_payload as { questions?: SafeExamQuestion[] };

  return (
    <ExamRoomClient
      roomCode={examSet.room_code ?? roomCode}
      title={examSet.title}
      variantId={variant.id}
      variantCode={variant.variant_code}
      questions={payload.questions ?? []}
    />
  );
}

export default function OnlineExamRoomPage(props: Parameters<typeof OnlineExamRoomPageContent>[0]) {
  return (
    <Suspense fallback={<div className="py-8" />}>
      <OnlineExamRoomPageContent {...props} />
    </Suspense>
  );
}
