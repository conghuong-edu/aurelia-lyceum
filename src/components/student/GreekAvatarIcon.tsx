'use client';

import React from 'react';
import type { GreekAvatarId } from '@/modules/student/student-profile-engine';

export function GreekAvatarIcon({
  avatarId,
  className = 'h-6 w-6',
}: {
  avatarId: GreekAvatarId;
  className?: string;
}) {
  switch (avatarId) {
    case 'athena':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M5 13a7 7 0 0 1 14 0v4.5a1.5 1.5 0 0 1-1.5 1.5H15v-4l-3 1.5L9 15v4H6.5A1.5 1.5 0 0 1 5 17.5V13Z" strokeLinejoin="round" />
          <path d="M12 6V3.5C15.5 3.5 18 5.2 19 8" strokeLinecap="round" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M6 7.5 4.5 5l4 1.2a7 7 0 0 1 7 0L19.5 5 18 7.5v7.5a6 6 0 0 1-12 0V7.5Z" strokeLinejoin="round" />
          <circle cx="9.2" cy="11" r="1.7" />
          <circle cx="14.8" cy="11" r="1.7" />
          <path d="m11 13.5 1 1.4 1-1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'apollo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" strokeLinecap="round" />
        </svg>
      );
    case 'pegasus':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M4 17c3.5-1 6.5-3.5 8.5-7.5 2-4 5-5.5 7.5-5.5-1 3.5-2.8 6.5-6 8.5 1.8.2 3.3.8 4.5 1.8-2.5 1.5-5.5 2-8.5 1.7-2 .8-4 1.2-6 1Z" strokeLinejoin="round" />
          <path d="M9.5 13.5 14 9" strokeLinecap="round" />
        </svg>
      );
    case 'laurel':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M8 19c-3.5-2.2-5-5.8-4-10.5 1.7 1.4 3 3.2 3.5 5.4" strokeLinecap="round" />
          <path d="M16 19c3.5-2.2 5-5.8 4-10.5-1.7 1.4-3 3.2-3.5 5.4" strokeLinecap="round" />
          <path d="M7.5 19.5c2.8 1 6.2 1 9 0" strokeLinecap="round" />
          <circle cx="12" cy="10.5" r="2.2" />
        </svg>
      );
    case 'lyre':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className={className}>
          <path d="M7 5c-1.5 2.5-1.5 6.5 1 9.5V19h8v-4.5c2.5-3 2.5-7 1-9.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 6.5h10M10 6.5V16M12 6.5V16M14 6.5V16M6.5 19h11" strokeLinecap="round" />
        </svg>
      );
  }
}
