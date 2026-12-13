'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  getTargetSpeechLang,
  selectBestSpeechVoice,
  type SpeechRate,
} from '@/modules/realm-engine';

export type NarrationStatus = 'idle' | 'speaking' | 'paused';

const subscribeNoop = () => () => {};

function getSpeechSupportedClient(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getSpeechSupportedServer(): boolean {
  return false;
}

export function useWebSpeechNarration() {
  const supported = useSyncExternalStore(
    subscribeNoop,
    getSpeechSupportedClient,
    getSpeechSupportedServer
  );
  const [status, setStatus] = useState<NarrationStatus>('idle');
  const [rate, setRate] = useState<SpeechRate>(1);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setStatus('idle');
  }, []);

  const pause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus('speaking');
    }
  }, []);

  const speak = useCallback(
    (text: string, locale: 'vi' | 'en', customRate?: SpeechRate) => {
      if (!supported || !text.trim()) return;
      const synth = window.speechSynthesis;
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getTargetSpeechLang(locale);
      utterance.rate = customRate ?? rate;
      utterance.pitch = 1;

      const voices = synth.getVoices();
      const matched = selectBestSpeechVoice(voices, locale);
      if (matched) {
        utterance.voice = matched;
      }

      utterance.onstart = () => setStatus('speaking');
      utterance.onpause = () => setStatus('paused');
      utterance.onresume = () => setStatus('speaking');
      utterance.onend = () => setStatus('idle');
      utterance.onerror = () => setStatus('idle');

      setStatus('speaking');
      synth.speak(utterance);
    },
    [supported, rate]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    supported,
    status,
    rate,
    setRate,
    speak,
    pause,
    resume,
    stop,
  };
}
