'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  LogIn,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react';
import { SpeechReaderBar } from '@/components/student/SpeechReaderBar';
import {
  AURELIA_LORE_PROLOGUE,
  AURELIA_LORE_REALMS,
} from '@/modules/student/student-lore-and-guard';

const DEMO_SAMPLE_OPTIONS = [
  { key: 'A', label: 'Hàm số đồng biến trên (-∞; 0) và (2; +∞)' },
  { key: 'B', label: 'Hàm số nghịch biến trên (-∞; 0) và (2; +∞)' },
  { key: 'C', label: 'Hàm số đồng biến trên khoảng (0; 2)' },
  { key: 'D', label: 'Hàm số đạt cực đại tại x = 2' },
];

export default function HomePage() {
  const [pickedOption, setPickedOption] = useState<string | null>(null);

  const introSegments = useMemo(
    () => [
      {
        id: 'home-hero',
        label: 'Giới thiệu Học viện Aurelia Lyceum',
        text:
          'Chào mừng bạn đến với Aurelia Lyceum — Học viện Tri thức Ánh kim. ' +
          AURELIA_LORE_PROLOGUE,
      },
    ],
    []
  );

  const isCorrect = pickedOption === 'A';

  return (
    <div className="space-y-6 pb-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-2xl border border-[#E6C24A]/45 bg-gradient-to-br from-[#131D2E] via-[#0F1828] to-[#0B1320] p-6 sm:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C24A]/45 bg-[#0B1320]/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E6C24A]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Aurelia Lyceum · Học viện Tri thức Ánh kim</span>
          </div>

          <h1 className="text-2xl font-bold leading-tight text-white sm:text-3xl">
            Khám phá Cây Tri thức Toán học qua những vùng đất huyền thoại Địa Trung Hải
          </h1>

          <p className="text-sm leading-relaxed text-[#CBD5E1]">{AURELIA_LORE_PROLOGUE}</p>

          <SpeechReaderBar compact title="Nghe giới thiệu Học viện" segments={introSegments} />

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/lyceum/knowledge-tree"
              className="inline-flex items-center gap-2 rounded-xl bg-[#E6C24A] px-5 py-2.5 text-sm font-bold text-[#0B1320] transition hover:brightness-105"
            >
              <Compass className="h-4 w-4" />
              <span>Học thử Cây Tri thức (Demo miễn phí)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#E6C24A]/60 bg-[#0B1320]/80 px-5 py-2.5 text-sm font-bold text-[#E6C24A] transition hover:bg-[#1A2740]"
            >
              <LogIn className="h-4 w-4" />
              <span>Đăng nhập nhận +30 ★ khởi đầu</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 4 REALM HUB CARDS FOR GUESTS */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-white">
            4 phân khu mở cửa trải nghiệm tại Aurelia Lyceum
          </h2>
          <span className="text-xs text-[#94A3B8]">
            Khách vãng lai có thể dạo xem tự do trước khi tạo tài khoản
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/lyceum/knowledge-tree"
            className="group space-y-2 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 transition hover:border-[#E6C24A]/70"
          >
            <div className="flex items-center justify-between">
              <BookOpen className="h-5 w-5 text-[#E6C24A]" />
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                Mở Demo Lớp 12
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-[#E6C24A]">
              Cây Tri thức (Lớp 1–12 &amp; ĐH)
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Phương pháp cô đọng, đồ thị SVG song song, bài tập Thử sức và giọng đọc tiếng Việt
              TTS hỗ trợ học tập thoải mái.
            </p>
          </Link>

          <Link
            href="/lyceum/knowledge-tree"
            className="group space-y-2 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 transition hover:border-[#E6C24A]/70"
          >
            <div className="flex items-center justify-between">
              <Trophy className="h-5 w-5 text-sky-300" />
              <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold text-sky-200">
                Chống rời tab
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-[#E6C24A]">
              Phòng thi Online Chuyên nghiệp
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Đề chuẩn Bộ GD (TN · Đ/S · TLN), đồng hồ đếm ngược, chấm thang 10 và thưởng +10 ★ khi
              đạt điểm cao trung thực.
            </p>
          </Link>

          <Link
            href="/journal"
            className="group space-y-2 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 transition hover:border-[#E6C24A]/70"
          >
            <div className="flex items-center justify-between">
              <Sparkles className="h-5 w-5 text-amber-300" />
              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                Đọc công khai
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-[#E6C24A]">
              Nhật ký Tri thức
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Chuyên mục chiến lược ôn thi, phân tích bẫy trắc nghiệm thường gặp và bình chọn chủ đề
              học thuật hàng tuần.
            </p>
          </Link>

          <Link
            href="/agora"
            className="group space-y-2 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4 transition hover:border-[#E6C24A]/70"
          >
            <div className="flex items-center justify-between">
              <MessageSquare className="h-5 w-5 text-emerald-300" />
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                Kiểm duyệt an toàn
              </span>
            </div>
            <h3 className="text-sm font-bold text-white group-hover:text-[#E6C24A]">
              Quảng trường Agora
            </h3>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Diễn đàn hỏi đáp bài toán văn minh, ẩn danh bảo vệ học sinh dưới 16 tuổi và có Admin
              duyệt trước mọi bài đăng mới.
            </p>
          </Link>
        </div>
      </section>

      {/* INTERACTIVE QUICK SAMPLE + MEMBER BENEFITS */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left 7 cols: Try 1 real Grade 12 Math question right on homepage */}
        <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded bg-[#E6C24A]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#E6C24A]">
              Thử sức nhanh · Toán 12 Chương I
            </span>
            <span className="text-[11px] text-[#94A3B8]">Không cần đăng nhập</span>
          </div>

          <p className="text-sm font-semibold text-white">
            Cho hàm số bậc ba y = x³ − 3x² + 2 có đạo hàm y&apos; = 3x(x − 2). Khẳng định nào sau
            đây là đúng?
          </p>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_SAMPLE_OPTIONS.map((opt) => {
              const selected = pickedOption === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setPickedOption(opt.key)}
                  className={
                    'rounded-xl border px-3 py-2.5 text-left text-xs transition ' +
                    (selected
                      ? opt.key === 'A'
                        ? 'border-emerald-400 bg-emerald-950/40 text-emerald-100'
                        : 'border-rose-400 bg-rose-950/40 text-rose-100'
                      : 'border-[#24324A] bg-[#0B1320] text-[#E2E8F0] hover:border-[#E6C24A]/60')
                  }
                >
                  <strong className="mr-1.5 text-[#E6C24A]">{opt.key}.</strong>
                  {opt.label}
                </button>
              );
            })}
          </div>

          {pickedOption && (
            <div
              className={
                'space-y-2 rounded-xl border p-3.5 text-xs ' +
                (isCorrect
                  ? 'border-emerald-500/45 bg-emerald-950/25 text-emerald-100'
                  : 'border-amber-500/45 bg-amber-950/25 text-amber-100')
              }
            >
              <div className="font-bold">
                {isCorrect
                  ? 'Chính xác! Đáp án A đúng.'
                  : 'Chưa chính xác — gợi ý: xét dấu y\' = 3x(x − 2) > 0 khi x < 0 hoặc x > 2.'}
              </div>
              <p className="text-[#CBD5E1]">
                Ta có y&apos; = 0 ⇔ x = 0 hoặc x = 2. Vì hệ số a = 3 &gt; 0 nên y&apos; &gt; 0 trên
                (-∞; 0) và (2; +∞), suy ra hàm số đồng biến trên hai khoảng này.
              </p>
              <div className="pt-1">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 font-bold text-[#E6C24A] underline hover:brightness-110"
                >
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span>Đăng nhập để nhận +3 ★ mỗi câu làm đúng và mở trọn bộ bài tập Lớp 12</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 cols: Why Sign In? */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-[#E6C24A]/40 bg-[#131D2E] p-5 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#E6C24A]">
              <ShieldCheck className="h-5 w-5" />
              <span>Quyền lợi khi đăng nhập thành viên</span>
            </div>

            <ul className="space-y-2 text-xs text-[#CBD5E1]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Tặng ngay <strong className="text-[#E6C24A]">+30 ★ khởi đầu</strong> vào Ví Sao và
                  mở sẵn toàn bộ lộ trình đúng Khối lớp của bạn.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Tham gia <strong className="text-white">Phòng thi Online 45–90 phút</strong>, lưu
                  điểm thang 10 và mở khóa lời giải chi tiết bằng Sao tích lũy.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Tự chọn phạm vi <strong className="text-white">Đấu trường Tuần / Tháng</strong>{' '}
                  theo đúng tốc độ học trên lớp, không trùng lặp câu hỏi.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Bảo mật dữ liệu cá nhân: không yêu cầu SĐT/địa chỉ, tự cấp bí danh và Avatar Thần
                  thoại an toàn cho học sinh dưới 16 tuổi.
                </span>
              </li>
            </ul>
          </div>

          <Link
            href="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E6C24A] px-4 py-2.5 text-xs font-bold text-[#0B1320] transition hover:brightness-105"
          >
            <LogIn className="h-4 w-4" />
            <span>Đăng nhập / Đăng ký miễn phí ngay</span>
          </Link>
        </div>
      </section>

      {/* LOST MEDITERRANEAN REALMS PREVIEW */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#E6C24A]">
          Bản đồ các vùng đất tri thức đang chờ bạn thắp sáng
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AURELIA_LORE_REALMS.map((realm) => (
            <div
              key={realm.id}
              className="space-y-1 rounded-xl border border-[#24324A] bg-[#131D2E]/85 p-3.5 text-xs"
            >
              <div className="font-bold text-[#E6C24A]">{realm.ancientName}</div>
              <div className="font-mono text-[10px] text-sky-300">{realm.mathDomain}</div>
              <p className="text-[11px] leading-relaxed text-[#CBD5E1]">{realm.summaryVi}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
