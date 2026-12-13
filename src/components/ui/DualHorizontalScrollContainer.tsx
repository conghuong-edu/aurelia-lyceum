'use client';

import React, { useEffect, useRef, useState } from 'react';

export function DualHorizontalScrollContainer({ children }: { children: React.ReactNode }) {
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const syncing = useRef<'top' | 'bottom' | null>(null);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContentWidth(el.scrollWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleTopScroll = () => {
    if (syncing.current === 'bottom') {
      syncing.current = null;
      return;
    }
    syncing.current = 'top';
    if (bottomRef.current && topRef.current) {
      bottomRef.current.scrollLeft = topRef.current.scrollLeft;
    }
  };

  const handleBottomScroll = () => {
    if (syncing.current === 'top') {
      syncing.current = null;
      return;
    }
    syncing.current = 'bottom';
    if (topRef.current && bottomRef.current) {
      topRef.current.scrollLeft = bottomRef.current.scrollLeft;
    }
  };

  return (
    <div className="w-full">
      <div
        ref={topRef}
        onScroll={handleTopScroll}
        className="al-scrollbar mb-1.5 overflow-x-auto overflow-y-hidden"
        aria-hidden="true"
      >
        <div style={{ width: contentWidth || '100%', height: 1 }} />
      </div>
      <div ref={bottomRef} onScroll={handleBottomScroll} className="al-scrollbar overflow-x-auto">
        <div ref={contentRef} className="min-w-max">
          {children}
        </div>
      </div>
    </div>
  );
}
