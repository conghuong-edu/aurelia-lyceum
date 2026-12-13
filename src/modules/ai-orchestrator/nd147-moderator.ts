import type { ModerationDecision } from './types';

const PHONE_REGEX = /(?:\+84|0)(?:3|5|7|8|9)\d{8}\b/g;
const CCCD_REGEX = /\b\d{12}\b/g;
const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const URL_REGEX = /https?:\/\/\S+/gi;

const BLOCKED_TERMS = [
  'ca cuoc',
  'cá cược',
  'danh bac',
  'đánh bạc',
  'lo de',
  'lô đề',
  'ban de thi',
  'bán đề thi',
  'hack diem',
  'hack điểm',
  'chui the',
  'lừa đảo',
  'lua dao',
  'casino',
  'bet88',
];

export function redactPiiNd13(input: string): { text: string; redactedCount: number } {
  let count = 0;
  let out = input.replace(PHONE_REGEX, () => {
    count += 1;
    return '[ẨN-SĐT-NĐ13]';
  });
  out = out.replace(CCCD_REGEX, () => {
    count += 1;
    return '[ẨN-CCCD-NĐ13]';
  });
  out = out.replace(EMAIL_REGEX, () => {
    count += 1;
    return '[ẨN-EMAIL-NĐ13]';
  });
  return { text: out, redactedCount: count };
}

export function moderateAgoraContent(rawTitle: string, rawBody: string): ModerationDecision {
  const titleClean = rawTitle.trim().replace(/\s+/g, ' ');
  const bodyClean = rawBody.trim();
  const combinedLower = `${titleClean} ${bodyClean}`.toLowerCase();

  const reasons: string[] = [];

  if (titleClean.length < 6 || bodyClean.length < 15) {
    reasons.push('Nội dung quá ngắn (tiêu đề >= 6 ký tự, nội dung >= 15 ký tự).');
  }

  for (const term of BLOCKED_TERMS) {
    if (combinedLower.includes(term)) {
      reasons.push(`Chứa từ khóa bị cấm theo quy chế NĐ 147 ("${term}").`);
    }
  }

  const urls = bodyClean.match(URL_REGEX) ?? [];
  if (urls.length >= 3) {
    reasons.push('Phát hiện quá nhiều liên kết ngoài (nghi vấn spam).');
  }

  const titlePii = redactPiiNd13(titleClean);
  const bodyPii = redactPiiNd13(bodyClean);
  const totalPii = titlePii.redactedCount + bodyPii.redactedCount;

  if (reasons.length > 0) {
    return {
      status: 'rejected',
      reasons,
      sanitizedTitle: titlePii.text,
      sanitizedBody: bodyPii.text,
      piiDetected: totalPii > 0,
    };
  }

  if (totalPii > 0) {
    return {
      status: 'flagged',
      reasons: ['Hệ thống đã ẩn thông tin cá nhân (SĐT/CCCD/Email) theo NĐ 13/2023 và chuyển Olympus duyệt.'],
      sanitizedTitle: titlePii.text,
      sanitizedBody: bodyPii.text,
      piiDetected: true,
    };
  }

  return {
    status: 'pending',
    reasons: [],
    sanitizedTitle: titlePii.text,
    sanitizedBody: bodyPii.text,
    piiDetected: false,
  };
}
