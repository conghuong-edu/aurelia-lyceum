'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, ShieldCheck, Sparkles, Star, Volume2, X } from 'lucide-react';
import { SpeechReaderBar } from '@/components/student/SpeechReaderBar';
import {
  AURELIA_LORE_PROLOGUE,
  AURELIA_LORE_REALMS,
  STUDENT_JOURNEY_STEPS,
} from '@/modules/student/student-lore-and-guard';

interface Props {
  onClose: () => void;
}

export function StudentLoreGuideModal({ onClose }: Props) {
  const [activeSegId, setActiveSegId] = useState<string | null>(null);
  const [playReq, setPlayReq] = useState<{ segmentId: string; nonce: number } | null>(null);

  const allSegments = useMemo(
    () => [
      { id: 'prologue', label: 'Lời mở đầu', text: AURELIA_LORE_PROLOGUE },
      ...AURELIA_LORE_REALMS.map((r) => ({
        id: r.id,
        label: r.ancientName,
        text: r.ancientName + '. ' + r.mathDomain + '. ' + r.summaryVi,
      })),
      ...STUDENT_JOURNEY_STEPS.map((st) => ({
        id: 'step-' + st.step,
        label: 'Bước ' + st.step,
        text: 'Bước ' + st.step + ': ' + st.titleVi + '. ' + st.descVi,
      })),
    ],
    []
  );

  const speakSegment = (segmentId: string) => {
    setPlayReq((prev) => ({ segmentId, nonce: (prev?.nonce ?? 0) + 1 }));
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="al-scrollbar max-h-[90vh] w-full max-w-3xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/55 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#24324A] pb-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] text-[#E6C24A]">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#E6C24A]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Biên niên sử Aurelia Lyceum · Địa Trung Hải Cổ đại (TCN)</span>
              </div>
              <h2 className="mt-0.5 text-lg font-bold text-white">
                Truyền thuyết Những Vùng Đất Thất Lạc &amp; Cẩm nang Học giả trẻ
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#94A3B8] hover:text-white"
            aria-label="Đóng"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* TTS Audio Reader Controls (Read All or Click Any Section) */}
        <SpeechReaderBar
          title="Âm thanh Biên niên sử & Hướng dẫn"
          segments={allSegments}
          activeSegmentId={activeSegId}
          onActiveSegmentChange={setActiveSegId}
          externalPlayRequest={playReq}
        />

        {/* Prologue */}
        <div
          className={
            'flex items-start justify-between gap-3 rounded-xl border bg-gradient-to-br from-[#131D2E] via-[#101A2B] to-[#0B1320] p-4 text-xs leading-relaxed text-[#E2E8F0] transition ' +
            (activeSegId === 'prologue'
              ? 'border-[#E6C24A] ring-2 ring-[#E6C24A]/35'
              : 'border-[#E6C24A]/35')
          }
        >
          <p className="flex-1">{AURELIA_LORE_PROLOGUE}</p>
          <button
            type="button"
            onClick={() => speakSegment('prologue')}
            title="Nghe đọc đoạn mở đầu"
            className="shrink-0 rounded-lg border border-[#24324A] bg-[#0B1320] p-1.5 text-[#E6C24A] hover:border-[#E6C24A]"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Lost Mediterranean Realms Map */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
            <BookOpen className="h-4 w-4" />
            <span>Bản đồ các vùng đất tri thức chờ bạn thắp sáng</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {AURELIA_LORE_REALMS.map((realm) => (
              <div
                key={realm.id}
                className={
                  'space-y-1 rounded-xl border bg-[#131D2E]/85 p-3 text-xs transition ' +
                  (activeSegId === realm.id
                    ? 'border-[#E6C24A] ring-1 ring-[#E6C24A]/40'
                    : 'border-[#24324A]')
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#E6C24A]">{realm.ancientName}</div>
                  <button
                    type="button"
                    onClick={() => speakSegment(realm.id)}
                    title={'Nghe đọc: ' + realm.ancientName}
                    className="rounded p-1 text-[#94A3B8] hover:text-[#E6C24A]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="font-mono text-[10px] text-sky-300">{realm.mathDomain}</div>
                <p className="text-[11px] leading-relaxed text-[#CBD5E1]">{realm.summaryVi}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Step Practical Student Guide */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <Star className="h-4 w-4 fill-current" />
            <span>Hướng dẫn nhanh 4 bước chinh phục Cây Tri thức</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STUDENT_JOURNEY_STEPS.map((st) => (
              <div
                key={st.step}
                className="flex items-start gap-2.5 rounded-xl border border-[#24324A] bg-[#131D2E]/70 p-3 text-xs"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E6C24A] font-mono text-xs font-bold text-[#0B1320]">
                  {st.step}
                </span>
                <div>
                  <div className="font-bold text-white">{st.titleVi}</div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[#94A3B8]">{st.descVi}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Safety & Moderation Note */}
        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-3.5 py-2.5 text-[11px] text-emerald-200">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Không gian học tập an toàn: Mọi bài đăng mới trên Quảng trường Agora từ tài khoản cá nhân
            đều được Admin kiểm duyệt trước khi hiển thị công khai; học sinh dưới 16 tuổi được bảo vệ
            bằng bí danh ẩn tên thật và Avatar Thần thoại.
          </span>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
          >
            <Compass className="h-4 w-4" />
            <span>Bắt đầu hành trình học tập</span>
          </button>
        </div>
      </div>
    </div>
  );
}
