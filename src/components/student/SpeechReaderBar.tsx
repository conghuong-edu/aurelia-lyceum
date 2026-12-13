'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import {
  SPEECH_RATE_OPTIONS,
  cleanTextForVietnameseSpeech,
  type SpeechRateOption,
  type SpeechSegment,
} from '@/modules/student/tts-speech-engine';

interface Props {
  segments: SpeechSegment[];
  title?: string;
  compact?: boolean;
  activeSegmentId?: string | null;
  onActiveSegmentChange?: (segmentId: string | null) => void;
  externalPlayRequest?: { segmentId: string; nonce: number } | null;
}

export function SpeechReaderBar({
  segments,
  title = 'Đọc âm thanh',
  compact = false,
  onActiveSegmentChange,
  externalPlayRequest,
}: Props) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [rate, setRate] = useState<SpeechRateOption>(1);
  const [supported, setSupported] = useState<boolean>(true);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [activeLabel, setActiveLabel] = useState<string>('');

  const queueRef = useRef<SpeechSegment[]>([]);
  const rateRef = useRef<SpeechRateOption>(1);
  const isStoppingRef = useRef<boolean>(false);
  const playIndexRef = useRef<(idx: number) => void>(() => {});

  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSupported(false);
      }
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopCompletely = useCallback(() => {
    isStoppingRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    queueRef.current = [];
    setActiveIdx(-1);
    setActiveLabel('');
    setStatus('idle');
    onActiveSegmentChange?.(null);
  }, [onActiveSegmentChange]);

  const speakAtIndex = useCallback(
    (idx: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const list = queueRef.current;

      let targetIdx = idx;
      while (targetIdx < list.length) {
        const cleaned = cleanTextForVietnameseSpeech(list[targetIdx].text);
        if (cleaned) {
          const seg = list[targetIdx];
          isStoppingRef.current = false;
          setActiveIdx(targetIdx);
          setActiveLabel(seg.label || '');
          setStatus('playing');
          onActiveSegmentChange?.(seg.id);

          const utter = new SpeechSynthesisUtterance(cleaned);
          utter.lang = 'vi-VN';
          utter.rate = rateRef.current;

          const voices = window.speechSynthesis.getVoices();
          const viVoice = voices.find((v) => v.lang.toLowerCase().startsWith('vi'));
          if (viVoice) utter.voice = viVoice;

          const nextIdx = targetIdx + 1;
          utter.onend = () => {
            if (isStoppingRef.current) return;
            playIndexRef.current(nextIdx);
          };
          utter.onerror = () => {
            if (isStoppingRef.current) return;
            setStatus('idle');
            setActiveIdx(-1);
            setActiveLabel('');
            onActiveSegmentChange?.(null);
          };

          window.speechSynthesis.speak(utter);
          return;
        }
        targetIdx += 1;
      }

      setActiveIdx(-1);
      setActiveLabel('');
      setStatus('idle');
      onActiveSegmentChange?.(null);
    },
    [onActiveSegmentChange]
  );

  useEffect(() => {
    playIndexRef.current = speakAtIndex;
  }, [speakAtIndex]);

  const handlePlayAll = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
      return;
    }
    isStoppingRef.current = true;
    window.speechSynthesis.cancel();
    queueRef.current = segments;
    window.setTimeout(() => playIndexRef.current(0), 30);
  }, [segments, status]);

  const handlePlaySingleSegment = useCallback(
    (segmentId: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const found = segments.find((s) => s.id === segmentId);
      if (!found) return;
      isStoppingRef.current = true;
      window.speechSynthesis.cancel();
      queueRef.current = [found];
      window.setTimeout(() => playIndexRef.current(0), 30);
    },
    [segments]
  );

  useEffect(() => {
    if (!externalPlayRequest) return;
    const timer = window.setTimeout(() => {
      handlePlaySingleSegment(externalPlayRequest.segmentId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [externalPlayRequest, handlePlaySingleSegment]);

  const handlePauseResume = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (status === 'playing') {
      window.speechSynthesis.pause();
      setStatus('paused');
    } else if (status === 'paused') {
      window.speechSynthesis.resume();
      setStatus('playing');
    }
  };

  if (!supported || segments.length === 0) return null;

  return (
    <div
      className={
        'flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#24324A] bg-[#131D2E]/90 text-xs ' +
        (compact ? 'px-2.5 py-1.5' : 'px-3 py-2')
      }
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#E6C24A]" />
        <span className="font-semibold text-[#F1ECE1]">{title}</span>

        {status === 'idle' ? (
          <button
            type="button"
            onClick={handlePlayAll}
            className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320] hover:brightness-105"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Nghe hết</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={handlePauseResume}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E6C24A]/60 bg-[#E6C24A]/15 px-2.5 py-1 text-[11px] font-bold text-[#E6C24A]"
            >
              {status === 'playing' ? (
                <>
                  <Pause className="h-3 w-3" />
                  <span>Tạm dừng</span>
                </>
              ) : (
                <>
                  <Play className="h-3 w-3 fill-current" />
                  <span>Tiếp tục</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={stopCompletely}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/50 bg-rose-950/40 px-2.5 py-1 text-[11px] font-bold text-rose-200 hover:bg-rose-900/50"
            >
              <Square className="h-3 w-3 fill-current" />
              <span>Dừng hẳn</span>
            </button>
          </>
        )}

        {status !== 'idle' && activeIdx >= 0 && activeLabel && (
          <span className="hidden text-[10px] text-sky-300 sm:inline">
            Đang đọc: {activeLabel}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1">
        <span className="text-[10px] text-[#94A3B8]">Tốc độ:</span>
        {SPEECH_RATE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRate(opt.value)}
            className={
              'rounded px-1.5 py-0.5 font-mono text-[10px] font-bold transition ' +
              (rate === opt.value
                ? 'bg-sky-400 text-[#0B1320]'
                : 'bg-[#0B1320] text-[#94A3B8] hover:text-white')
            }
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}