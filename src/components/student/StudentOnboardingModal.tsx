'use client';

import React, { useState } from 'react';
import { ShieldCheck, Sparkles, Star } from 'lucide-react';
import { EDUCATION_STAGES } from '@/modules/knowledge-tree/learning-path-engine';
import {
  GREEK_AVATARS,
  SECONDARY_GRADE_UNLOCK_COST,
  createInitialStudentProfile,
  getNowTimestampMs,
  type AgeBracket,
  type GreekAvatarId,
  type StudentOnboardingProfile,
} from '@/modules/student/student-profile-engine';
import { STAR_WELCOME_BONUS } from '@/modules/auth/role-view-config';
import { AURELIA_LORE_PROLOGUE } from '@/modules/student/student-lore-and-guard';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';
import { SpeechReaderBar } from '@/components/student/SpeechReaderBar';

interface Props {
  defaultName: string;
  onComplete: (profile: StudentOnboardingProfile) => void;
}

export function StudentOnboardingModal({ defaultName, onComplete }: Props) {
  const cleanedDefault = defaultName.replace(/\s*\(.*?\)\s*/g, '').trim() || 'Minh Anh';
  const [nickname, setNickname] = useState<string>(cleanedDefault);
  const [primaryGrade, setPrimaryGrade] = useState<string>('12');
  const [ageBracket, setAgeBracket] = useState<AgeBracket>('under_16');
  const [avatarId, setAvatarId] = useState<GreekAvatarId>('athena');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const profile = createInitialStudentProfile(
      {
        nickname,
        primaryGrade,
        ageBracket,
        avatarId,
      },
      getNowTimestampMs()
    );
    onComplete(profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="al-scrollbar max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/60 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
      >
        <div className="space-y-1 border-b border-[#24324A] pb-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E6C24A]">
            <Sparkles className="h-4 w-4" />
            <span>Chào mừng đến với Aurelia Lyceum (15 giây khởi động)</span>
          </div>
          <h2 className="text-lg font-bold text-white">
            Thiết lập nhanh lộ trình học tập của bạn
          </h2>
          <div className="mt-1.5 space-y-2">
            <SpeechReaderBar
              compact
              title="Nghe lời mở đầu"
              segments={[
                {
                  id: 'onboard-lore',
                  label: 'Biên niên sử Aurelia',
                  text: AURELIA_LORE_PROLOGUE,
                },
              ]}
            />
            <p className="rounded-xl border border-[#E6C24A]/30 bg-[#131D2E]/90 p-2.5 text-[11px] leading-relaxed text-[#E2E8F0]">
              {AURELIA_LORE_PROLOGUE}
            </p>
          </div>
          <p className="pt-1 text-[11px] text-[#94A3B8]">
            Không yêu cầu số điện thoại, địa chỉ hay tên trường — chỉ chọn đúng khối lớp để vào học
            liền.
          </p>
        </div>

        {/* Step 1: Nickname */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#E6C24A]">
            1. Tên gọi / Biệt danh của bạn
          </label>
          <input
            type="text"
            required
            maxLength={32}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Ví dụ: Minh Anh, Gia Huy..."
            className="w-full rounded-xl border border-[#24324A] bg-[#131D2E] px-3.5 py-2 text-sm text-white placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
          />
        </div>

        {/* Step 2: Primary Grade 1-Tap Grid */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#E6C24A]">
              2. Khối lớp chính bạn đang học
            </span>
            <span className="text-[11px] text-[#94A3B8]">
              Bấm nhầm? Có 48 giờ ân hạn đổi miễn phí 1 lần
            </span>
          </div>

          <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3">
            {EDUCATION_STAGES.map((stage) => (
              <div key={stage.id} className="flex flex-wrap items-center gap-1.5">
                <span className="w-28 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                  {stage.label.split(' ')[0]} {stage.label.split(' ')[1]}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {stage.grades.map((gCode) => {
                    const active = primaryGrade === gCode;
                    return (
                      <button
                        key={gCode}
                        type="button"
                        onClick={() => setPrimaryGrade(gCode)}
                        className={
                          'rounded-lg border px-2.5 py-1 text-xs font-bold transition ' +
                          (active
                            ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                            : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1] hover:border-[#E6C24A]/60')
                        }
                      >
                        {gCode === 'uni' ? 'Đại học' : 'Lớp ' + gCode}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Step 3: Age Privacy Bracket + Greek Mythology Avatar */}
        <div className="space-y-2.5">
          <div className="text-xs font-bold text-[#E6C24A]">
            3. Nhóm tuổi (Bảo vệ dữ liệu cá nhân) &amp; Avatar Thần thoại
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setAgeBracket('under_16')}
              className={
                'rounded-xl border px-3 py-2 text-left text-xs transition ' +
                (ageBracket === 'under_16'
                  ? 'border-emerald-400 bg-emerald-950/40 text-emerald-100'
                  : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1]')
              }
            >
              <div className="font-bold">Dưới 16 tuổi</div>
              <div className="mt-0.5 text-[10px] opacity-85">
                Dùng mã bí danh công khai &amp; Avatar Hy Lạp
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAgeBracket('16_plus')}
              className={
                'rounded-xl border px-3 py-2 text-left text-xs transition ' +
                (ageBracket === '16_plus'
                  ? 'border-sky-400 bg-sky-950/40 text-sky-100'
                  : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1]')
              }
            >
              <div className="font-bold">Từ 16 tuổi trở lên</div>
              <div className="mt-0.5 text-[10px] opacity-85">
                Tự quản lý hồ sơ học tập &amp; biệt danh
              </div>
            </button>
          </div>

          {ageBracket === 'under_16' && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 px-3 py-2 text-[11px] text-emerald-200">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                Chế độ bảo vệ học sinh dưới 16 tuổi (Nghị định 13/2023/NĐ-CP): Hệ thống tự cấp mã bí
                danh ẩn tên thật trên Quảng trường và chỉ dùng biểu tượng Thần thoại thay ảnh chân
                dung.
              </span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {GREEK_AVATARS.map((av) => {
              const active = avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarId(av.id)}
                  className={
                    'flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition ' +
                    (active
                      ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                      : 'border-[#24324A] bg-[#131D2E] text-[#CBD5E1] hover:border-[#E6C24A]/50')
                  }
                >
                  <GreekAvatarIcon avatarId={av.id} className="h-6 w-6" />
                  <span className="text-[10px] font-semibold leading-tight">{av.nameVi}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Value Note + Submit */}
        <div className="space-y-3 border-t border-[#24324A] pt-3">
          <p className="text-[11px] leading-relaxed text-[#94A3B8]">
            Khối lớp chính của bạn mở sẵn ngay lập tức. Khi cần ôn nền khối dưới hoặc học vượt khối
            trên, bạn dùng <strong className="text-[#E6C24A]">Ví Sao ({SECONDARY_GRADE_UNLOCK_COST} ★/khối)</strong>{' '}
            tích lũy được từ việc hoàn thành bài học.
          </p>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] transition hover:brightness-105"
          >
            <Star className="h-4 w-4 fill-current" />
            <span>Vào học ngay (+{STAR_WELCOME_BONUS} Sao khởi đầu)</span>
          </button>
        </div>
      </form>
    </div>
  );
}
