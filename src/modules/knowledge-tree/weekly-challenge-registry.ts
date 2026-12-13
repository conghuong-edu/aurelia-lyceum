import {
  buildGrade12Week1Challenge,
  type WeeklyChallengePack,
} from './grade12-week1-challenge';
import { buildGrade12Week2Challenge } from './grade12-week2-challenge';

export interface WeeklyChallengeEntry {
  weekNumber: number;
  semester: 'HK1' | 'HK2';
  chapterCode: string;
  chapterTitle: string;
  lessonId: string;
  shortTitle: string;
  keywords: string[];
  pack: WeeklyChallengePack;
}

export function buildGrade12WeeklyRegistry(): WeeklyChallengeEntry[] {
  return [
    {
      weekNumber: 1,
      semester: 'HK1',
      chapterCode: 'Chương I',
      chapterTitle: 'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
      lessonId: 'c12-b1',
      shortTitle: 'Bài 1 · Tính đơn điệu & Cực trị (Bài 1.1 → 1.9)',
      keywords: ['tuần 1', 'bài 1', 'đơn điệu', 'cực trị', 'bảng biến thiên', 'logistic', '1.1', '1.9'],
      pack: buildGrade12Week1Challenge(),
    },
    {
      weekNumber: 2,
      semester: 'HK1',
      chapterCode: 'Chương I',
      chapterTitle: 'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
      lessonId: 'c12-b2',
      shortTitle: 'Bài 2 · GTLN & GTNN của hàm số (Bài 1.10 → 1.15)',
      keywords: ['tuần 2', 'bài 2', 'gtln', 'gtnn', 'lớn nhất', 'nhỏ nhất', 'tối ưu', 'hình trụ', 'hình hộp', '1.10', '1.15'],
      pack: buildGrade12Week2Challenge(),
    },
  ];
}

export function filterWeeklyChallenges(
  entries: WeeklyChallengeEntry[],
  options: {
    semesterOrChapter: string; // 'all' | 'HK1' | 'HK2' | 'Chương I' ...
    query: string;
  }
): WeeklyChallengeEntry[] {
  const q = options.query.trim().toLowerCase();
  return entries.filter((item) => {
    if (options.semesterOrChapter === 'HK1' && item.semester !== 'HK1') return false;
    if (options.semesterOrChapter === 'HK2' && item.semester !== 'HK2') return false;
    if (
      options.semesterOrChapter !== 'all' &&
      options.semesterOrChapter !== 'HK1' &&
      options.semesterOrChapter !== 'HK2' &&
      item.chapterCode !== options.semesterOrChapter
    ) {
      return false;
    }

    if (!q) return true;
    const haystack = [
      'tuần ' + item.weekNumber,
      String(item.weekNumber),
      item.shortTitle,
      item.chapterCode,
      item.chapterTitle,
      item.pack.title,
      ...item.keywords,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}
