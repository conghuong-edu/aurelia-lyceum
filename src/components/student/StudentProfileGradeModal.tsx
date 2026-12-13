'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Star,
  Unlock,
  X,
} from 'lucide-react';
import { EDUCATION_STAGES } from '@/modules/knowledge-tree/learning-path-engine';
import {
  GREEK_AVATARS,
  SECONDARY_GRADE_UNLOCK_COST,
  applyPrimaryGradeChange,
  canAccessGrade,
  evaluateGradeChangeEligibility,
  formatGradeLabel,
  getNowTimestampMs,
  submitAdminGradeChangeRequest,
  unlockSecondaryGradeWithStars,
  type GreekAvatarId,
  type StudentOnboardingProfile,
  type StudentStarWalletState,
} from '@/modules/student/student-profile-engine';
import { GreekAvatarIcon } from '@/components/student/GreekAvatarIcon';

interface Props {
  profile: StudentOnboardingProfile;
  wallet: StudentStarWalletState;
  nowMs: number;
  initialTab?: 'profile' | 'unlock';
  highlightGradeCode?: string | null;
  onClose: () => void;
  onUpdateProfileAndWallet: (
    nextProfile: StudentOnboardingProfile,
    nextWallet: StudentStarWalletState,
    notice?: string
  ) => void;
  onSwitchToGrade: (gradeCode: string) => void;
  onResetProfile: () => void;
}

export function StudentProfileGradeModal({
  profile,
  wallet,
  nowMs,
  initialTab = 'profile',
  highlightGradeCode = null,
  onClose,
  onUpdateProfileAndWallet,
  onSwitchToGrade,
  onResetProfile,
}: Props) {
  const [tab, setTab] = useState<'profile' | 'unlock'>(initialTab);
  const [selectedNewPrimary, setSelectedNewPrimary] = useState<string>(profile.primaryGrade);
  const [requestGrade, setRequestGrade] = useState<string>(highlightGradeCode || '11');
  const [requestReason, setRequestReason] = useState<string>('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const eligibility = evaluateGradeChangeEligibility(profile, nowMs);

  const handleChangeAvatar = (avatarId: GreekAvatarId) => {
    onUpdateProfileAndWallet(
      { ...profile, avatarId },
      wallet,
      'Đã cập nhật biểu tượng Thần thoại.'
    );
  };

  const handleConfirmPrimaryChange = () => {
    const res = applyPrimaryGradeChange(profile, selectedNewPrimary, getNowTimestampMs());
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Không thể đổi khối lớp lúc này.' });
      return;
    }
    onUpdateProfileAndWallet(
      res.nextProfile,
      wallet,
      'Đã chuyển khối lớp chính sang ' +
        formatGradeLabel(selectedNewPrimary) +
        ' (giữ nguyên 100% tiến độ & Ví Sao).'
    );
    onSwitchToGrade(selectedNewPrimary);
    setFeedback({
      ok: true,
      text: 'Đã chuyển sang ' + formatGradeLabel(selectedNewPrimary) + ' thành công!',
    });
  };

  const handleSendAdminRequest = () => {
    const updated = submitAdminGradeChangeRequest(
      profile,
      requestGrade,
      requestReason,
      getNowTimestampMs()
    );
    onUpdateProfileAndWallet(
      updated,
      wallet,
      'Đã gửi yêu cầu đổi sang ' + formatGradeLabel(requestGrade) + ' tới quản trị viên.'
    );
    setFeedback({
      ok: true,
      text: 'Đã ghi nhận yêu cầu đổi sang ' + formatGradeLabel(requestGrade) + ' chờ Admin duyệt.',
    });
  };

  const handleUnlockGrade = (gradeCode: string) => {
    const res = unlockSecondaryGradeWithStars(profile, wallet, gradeCode, getNowTimestampMs());
    if (!res.ok) {
      setFeedback({ ok: false, text: res.error || 'Chưa đủ Sao để mở khóa.' });
      return;
    }
    onUpdateProfileAndWallet(
      res.nextProfile,
      res.nextWallet,
      'Đã mở khóa ' + formatGradeLabel(gradeCode) + ' (-' + SECONDARY_GRADE_UNLOCK_COST + ' ★)!'
    );
    onSwitchToGrade(gradeCode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="al-scrollbar max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-2xl border border-[#E6C24A]/55 bg-[#0B1320] p-5 text-[#F1ECE1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#24324A] pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6C24A]/60 bg-[#131D2E] text-[#E6C24A]">
              <GreekAvatarIcon avatarId={profile.avatarId} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white">{profile.nickname}</h2>
                <span className="rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                  Khối chính: {formatGradeLabel(profile.primaryGrade)}
                </span>
                <span className="inline-flex items-center gap-1 rounded border border-[#E6C24A]/50 bg-[#131D2E] px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                  <Star className="h-3 w-3 fill-current" />
                  <span>{wallet.balance} ★</span>
                </span>
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#94A3B8]">
                {profile.ageBracket === 'under_16' ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Bảo vệ &lt;16 tuổi · Bí danh công khai: {profile.aliasCode}</span>
                  </span>
                ) : (
                  <span>Nhóm tuổi 16+ · Hồ sơ học tập cá nhân</span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#94A3B8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('unlock');
              setFeedback(null);
            }}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ' +
              (tab === 'unlock'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            <Unlock className="h-3.5 w-3.5" />
            <span>Mở khóa Khối phụ ({SECONDARY_GRADE_UNLOCK_COST} ★/khối)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('profile');
              setFeedback(null);
            }}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ' +
              (tab === 'profile'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Hồ sơ &amp; Đổi Khối chính (Ân hạn 48h)</span>
          </button>
        </div>

        {feedback && (
          <div
            className={
              'rounded-xl border px-3.5 py-2 text-xs ' +
              (feedback.ok
                ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                : 'border-amber-400/50 bg-amber-950/35 text-amber-200')
            }
          >
            {feedback.text}
          </div>
        )}

        {/* TAB A: UNLOCK SECONDARY GRADES WITH STAR WALLET */}
        {tab === 'unlock' && (
          <div className="space-y-4">
            {highlightGradeCode && !canAccessGrade(profile, highlightGradeCode) && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6C24A]/60 bg-[#E6C24A]/12 p-3.5 text-xs">
                <div>
                  <div className="font-bold text-[#E6C24A]">
                    {formatGradeLabel(highlightGradeCode)} đang khóa (Khối phụ)
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#CBD5E1]">
                    Dùng <strong>{SECONDARY_GRADE_UNLOCK_COST} Sao</strong> tích lũy từ việc học để
                    mở vĩnh viễn toàn bộ Cây Tri thức của {formatGradeLabel(highlightGradeCode)}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleUnlockGrade(highlightGradeCode)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3.5 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  <span>Mở {formatGradeLabel(highlightGradeCode)} (-{SECONDARY_GRADE_UNLOCK_COST} ★)</span>
                </button>
              </div>
            )}

            <div className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">Chọn khối lớp muốn truy cập</span>
                <span className="text-[11px] text-[#94A3B8]">
                  Số dư hiện tại: <strong className="text-[#E6C24A]">{wallet.balance} ★</strong> ·
                  Tích thêm bằng cách làm đúng câu Thử sức (+3 ★/câu)
                </span>
              </div>

              {EDUCATION_STAGES.map((stage) => (
                <div key={stage.id} className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                    {stage.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stage.grades.map((gCode) => {
                      const isPrimary = gCode === profile.primaryGrade;
                      const isUnlocked = canAccessGrade(profile, gCode);
                      const isTarget = gCode === highlightGradeCode;
                      return (
                        <button
                          key={gCode}
                          type="button"
                          onClick={() => {
                            if (isUnlocked) {
                              onSwitchToGrade(gCode);
                              onClose();
                            } else {
                              handleUnlockGrade(gCode);
                            }
                          }}
                          className={
                            'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ' +
                            (isPrimary
                              ? 'border-emerald-400/60 bg-emerald-950/40 text-emerald-200'
                              : isUnlocked
                                ? 'border-sky-400/60 bg-sky-950/35 text-sky-200'
                                : isTarget
                                  ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                                  : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]')
                          }
                        >
                          {isUnlocked ? (
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                          ) : (
                            <Lock className="h-3 w-3 shrink-0 text-[#E6C24A]" />
                          )}
                          <span>{formatGradeLabel(gCode)}</span>
                          {!isUnlocked && (
                            <span className="font-mono text-[10px] text-[#E6C24A]">
                              {SECONDARY_GRADE_UNLOCK_COST}★
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Star Wallet Recent History */}
            <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/70 p-3.5 text-xs">
              <div className="font-bold text-[#E6C24A]">Biến động Ví Sao gần đây</div>
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {wallet.history.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#0B1320] px-3 py-1.5 text-[11px]"
                  >
                    <span className="truncate text-[#CBD5E1]">{item.label}</span>
                    <span
                      className={
                        'shrink-0 font-mono font-bold ' +
                        (item.delta >= 0 ? 'text-emerald-300' : 'text-amber-300')
                      }
                    >
                      {item.delta >= 0 ? '+' + item.delta : item.delta} ★
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB B: PROFILE, 48H GRACE PERIOD CHANGE & PRIVACY RIGHTS */}
        {tab === 'profile' && (
          <div className="space-y-4 text-xs">
            {/* Avatar Switcher */}
            <div className="space-y-2 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3.5">
              <div className="font-bold text-[#E6C24A]">Đổi Avatar Thần thoại Hy Lạp</div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {GREEK_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => handleChangeAvatar(av.id)}
                    className={
                      'flex flex-col items-center gap-1 rounded-lg border p-2 transition ' +
                      (profile.avatarId === av.id
                        ? 'border-[#E6C24A] bg-[#E6C24A]/20 text-[#E6C24A]'
                        : 'border-[#24324A] bg-[#0B1320] text-[#CBD5E1] hover:border-[#E6C24A]/50')
                    }
                  >
                    <GreekAvatarIcon avatarId={av.id} className="h-5 w-5" />
                    <span className="text-[10px]">{av.nameVi}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 48h Grace Period / 90-Day Cooldown Primary Grade Switch */}
            <div className="space-y-3 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-4">
              <div className="flex items-center gap-2 font-bold text-white">
                <Clock className="h-4 w-4 text-[#E6C24A]" />
                <span>Xử lý chọn nhầm Khối lớp (Quy tắc 48 giờ ân hạn — Chu kỳ 90 ngày)</span>
              </div>

              <p
                className={
                  'rounded-lg border px-3 py-2 text-[11px] leading-relaxed ' +
                  (eligibility.allowed
                    ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                    : 'border-amber-500/40 bg-amber-950/30 text-amber-200')
                }
              >
                {eligibility.reasonVi}
              </p>

              {eligibility.allowed ? (
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={selectedNewPrimary}
                    onChange={(e) => setSelectedNewPrimary(e.target.value)}
                    className="rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#E6C24A] focus:outline-none"
                  >
                    {EDUCATION_STAGES.flatMap((s) => s.grades).map((gCode) => (
                      <option key={gCode} value={gCode}>
                        {formatGradeLabel(gCode)}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={selectedNewPrimary === profile.primaryGrade}
                    onClick={handleConfirmPrimaryChange}
                    className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320] hover:brightness-105 disabled:opacity-45"
                  >
                    Xác nhận đổi Khối lớp (Bảo toàn 100% tiến độ)
                  </button>
                </div>
              ) : (
                <div className="space-y-2 rounded-lg border border-[#24324A] bg-[#0B1320] p-3">
                  <div className="font-semibold text-[#E6C24A]">
                    Gửi yêu cầu đổi khối lớp tới Admin (duyệt thủ công)
                  </div>
                  {profile.pendingGradeChangeRequest ? (
                    <div className="text-[11px] text-emerald-300">
                      Đã gửi yêu cầu chuyển sang{' '}
                      <strong>
                        {formatGradeLabel(profile.pendingGradeChangeRequest.requestedGrade)}
                      </strong>{' '}
                      (Lý do: {profile.pendingGradeChangeRequest.reason}).
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={requestGrade}
                        onChange={(e) => setRequestGrade(e.target.value)}
                        className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-xs text-white"
                      >
                        {EDUCATION_STAGES.flatMap((s) => s.grades)
                          .filter((g) => g !== profile.primaryGrade)
                          .map((gCode) => (
                            <option key={gCode} value={gCode}>
                              {formatGradeLabel(gCode)}
                            </option>
                          ))}
                      </select>
                      <input
                        type="text"
                        value={requestReason}
                        onChange={(e) => setRequestReason(e.target.value)}
                        placeholder="Lý do (ví dụ: bấm nhầm khối lớp)..."
                        className="min-w-[180px] flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={handleSendAdminRequest}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/60 bg-[#E6C24A]/15 px-3 py-1.5 text-xs font-bold text-[#E6C24A] hover:bg-[#E6C24A] hover:text-[#0B1320]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Gửi yêu cầu</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Personal Data Subject Right: Local Profile Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#131D2E]/50 px-3.5 py-2.5 text-[11px] text-[#94A3B8]">
              <span>
                Quyền bảo vệ dữ liệu cá nhân: Bạn có thể đặt lại hồ sơ khởi động cục bộ bất cứ lúc
                nào.
              </span>
              <button
                type="button"
                onClick={onResetProfile}
                className="inline-flex items-center gap-1 rounded-lg border border-[#24324A] bg-[#0B1320] px-2.5 py-1 text-[11px] text-[#CBD5E1] hover:border-rose-400 hover:text-rose-200"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Chạy lại chào mừng 15s</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
