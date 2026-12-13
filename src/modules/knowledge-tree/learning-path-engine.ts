import {
  buildDefaultGrade11TocTree,
  buildDefaultGrade12TocTree,
  type GradeTaxonomyTree,
  type MultiGradeTaxonomyMap,
} from '@/modules/taxonomy-engine/grade12-toc-seed';
import {
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
} from './grade12-ch1-lesson1';

import {
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
} from './grade12-ch1-lesson2';
import {
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
} from './grade12-ch1-lesson3';
import {
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
} from './grade12-ch1-lesson4';
import {
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
} from './grade12-ch1-lesson5';
import {
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Chapter1ReviewPack,
} from './grade12-ch1-review';

export {
  buildGrade12Lesson1Challenge,
  buildGrade12Lesson1Units,
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
  buildGrade12Chapter1ChallengeSpec,
  buildGrade12Chapter1ReviewPack,
};

export type EducationStageId = 'primary' | 'middle' | 'high' | 'university';

export type ChallengePeriodCode =
  | 'week'
  | 'month'
  | 'ghk1'
  | 'chk1'
  | 'ghk2'
  | 'chk2'
  | 'cn';

export interface PracticeItem {
  id?: string;
  label?: string;
  prompt: string;
  promptSvgVisualId?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface MethodSectionBlock {
  heading: string;
  lines: string[];
  calloutTitle?: string;
  calloutLines?: string[];
}

export interface WorkedExampleItem {
  id: string;
  label: string;
  title: string;
  prompt: string;
  solutionLines: string[];
  svgVisualId?: string;
  needsIllustration?: boolean;
  illustrationUrl?: string;
  illustrationHint?: string;
}

export interface LearningPathUnit {
  id: string;
  problemTypeTitle: string;
  theoryContent: string;
  methodSections: MethodSectionBlock[];
  workedExample: string;
  examples: WorkedExampleItem[];
  videoUrl: string;
  practice: PracticeItem;
  practices: PracticeItem[];
}

export interface ChallengeSpec {
  id: string;
  title: string;
  durationMinutes: number;
  questions: PracticeItem[];
}

export interface CurriculumLessonNode {
  id: string;
  code: string;
  title: string;
  units: LearningPathUnit[];
  lessonChallenge: ChallengeSpec;
}

export interface CurriculumChapterNode {
  id: string;
  code: string;
  title: string;
  lessons: CurriculumLessonNode[];
  chapterChallenge: ChallengeSpec;
}

export interface CurriculumGradeNode {
  gradeCode: string;
  label: string;
  stage: EducationStageId;
  chapters: CurriculumChapterNode[];
}

export interface PeriodicMilestone {
  code: ChallengePeriodCode;
  shortLabel: string;
  fullLabel: string;
  durationMinutes: number;
  description: string;
}

export const EDUCATION_STAGES: { id: EducationStageId; label: string; grades: string[] }[] = [
  { id: 'primary', label: 'Tiểu học (Lớp 1–5)', grades: ['1', '2', '3', '4', '5'] },
  { id: 'middle', label: 'THCS (Lớp 6–9)', grades: ['6', '7', '8', '9'] },
  { id: 'high', label: 'THPT (Lớp 10–12)', grades: ['10', '11', '12'] },
  { id: 'university', label: 'Đại học (Toán Cao cấp)', grades: ['uni'] },
];

export const PERIODIC_MILESTONES: PeriodicMilestone[] = [
  { code: 'week', shortLabel: 'Tuần', fullLabel: 'Thử thách Tuần', durationMinutes: 15, description: 'Tổng ôn kiến thức trọng tâm trong tuần học.' },
  { code: 'month', shortLabel: 'Tháng', fullLabel: 'Thử thách Tháng', durationMinutes: 30, description: 'Hệ thống hóa các bài và dạng toán trong tháng.' },
  { code: 'ghk1', shortLabel: 'GHK1', fullLabel: 'Kiểm tra Giữa HK1', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 1.' },
  { code: 'chk1', shortLabel: 'CHK1', fullLabel: 'Kiểm tra Cuối HK1', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 1.' },
  { code: 'ghk2', shortLabel: 'GHK2', fullLabel: 'Kiểm tra Giữa HK2', durationMinutes: 45, description: 'Đề chuẩn ma trận đặc tả nửa đầu Học kỳ 2.' },
  { code: 'chk2', shortLabel: 'CHK2', fullLabel: 'Kiểm tra Cuối HK2', durationMinutes: 90, description: 'Tổng đánh giá toàn bộ chương trình Học kỳ 2.' },
  { code: 'cn', shortLabel: 'CN', fullLabel: 'Thử thách Cuối năm', durationMinutes: 90, description: 'Tổng ôn toàn niên học trước khi chuyển cấp/khối.' },
];

export function buildDefaultPractice(topicTitle: string): PracticeItem {
  if (topicTitle.toLowerCase().includes('đơn điệu')) {
    return {
      id: 'prac-default-dd',
      label: 'Câu 1',
      prompt: 'Cho hàm số $y = x^3 - 3x + 2$. Hàm số nghịch biến trên khoảng nào sau đây?',
      options: ['$(-1; 1)$', '$(-\\infty; -1)$', '$(1; +\\infty)$', '$(0; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = 3x^2 - 3 < 0 \\Leftrightarrow -1 < x < 1$, nên hàm số nghịch biến trên $(-1; 1)$.",
    };
  }
  if (topicTitle.toLowerCase().includes('nguyên hàm')) {
    return {
      id: 'prac-default-nh',
      label: 'Câu 1',
      prompt: 'Họ nguyên hàm của hàm số $f(x) = 3x^2 + 2x$ là:',
      options: ['$x^3 + x^2 + C$', '$6x + 2 + C$', '$x^3 + 2x^2 + C$', '$3x^3 + x^2 + C$'],
      correctIndex: 0,
      explanation: 'Áp dụng bảng nguyên hàm cơ bản: $\\int (3x^2 + 2x)\\,dx = x^3 + x^2 + C$.',
    };
  }
  return {
    id: 'prac-default-gen',
    label: 'Câu 1',
    prompt: 'Bước đầu tiên quan trọng nhất khi ôn tập dạng "' + topicTitle + '" là gì?',
    options: [
      'Xác định điều kiện xác định và nhận diện đúng cấu trúc bài toán',
      'Thay ngẫu nhiên một giá trị vào biểu thức',
      'Bỏ qua giả thiết và chọn đáp án dài nhất',
      'Không cần kiểm tra lại điều kiện nghiệm',
    ],
    correctIndex: 0,
    explanation: 'Luôn kiểm tra điều kiện xác định và nhận diện đúng dạng trước khi biến đổi.',
  };
}

export function buildDefaultUnit(id: string, problemTypeTitle: string, lessonTitle: string): LearningPathUnit {
  const defaultPrac = buildDefaultPractice(problemTypeTitle);
  const methodLines = [
    'Tóm tắt định nghĩa, công thức nền tảng và điều kiện áp dụng cho bài ' + lessonTitle + '.',
    'Nhận diện nhanh dấu hiệu đặc trưng của dạng toán: ' + problemTypeTitle + '.',
    'Nội dung chuyên sâu của bài học này đang được Admin biên soạn và chuẩn bị cập nhật tiếp.',
  ];
  const exLines = [
    'Phân tích giả thiết, đặt điều kiện xác định và chọn công cụ biến đổi phù hợp.',
    'Trình bày từng bước rõ ràng để học sinh tự đối chiếu khi ôn lại kiến thức cũ.',
  ];

  return {
    id,
    problemTypeTitle,
    theoryContent: methodLines.join('\n'),
    methodSections: [
      {
        heading: 'Phương pháp giải & Kiến thức cốt lõi',
        lines: methodLines,
      },
    ],
    workedExample: exLines.join('\n'),
    examples: [
      {
        id: id + '-ex1',
        label: 'Ví dụ 1',
        title: 'Ví dụ minh họa chuẩn mực — ' + problemTypeTitle,
        prompt: 'Đề bài mẫu cho dạng ' + problemTypeTitle + ' (Admin có thể cập nhật nội dung chi tiết).',
        solutionLines: exLines,
        needsIllustration: true,
        illustrationHint: 'Dán ảnh minh họa (Ctrl + V) nếu bài toán có bối cảnh thực tế.',
      },
    ],
    videoUrl: '',
    practice: defaultPrac,
    practices: [defaultPrac],
  };
}

function convertTocTreeToCurriculumGrade(
  toc: GradeTaxonomyTree,
  stage: EducationStageId
): CurriculumGradeNode {
  return {
    gradeCode: String(toc.grade),
    label: 'Lớp ' + toc.grade,
    stage,
    chapters: toc.chapters.map((ch) => ({
      id: ch.id,
      code: ch.code,
      title: ch.title,
      chapterChallenge:
        toc.grade === 12 && ch.id === 'c12-ch1'
          ? buildGrade12Chapter1ChallengeSpec()
          : {
              id: 'ch-test-' + ch.id,
              title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
              durationMinutes: 25,
              questions: [buildDefaultPractice(ch.title)],
            },
      lessons: ch.lessons.map((ls) => {
        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
        const isGrade12Lesson2 = toc.grade === 12 && ls.id === 'c12-b2';
        const isGrade12Lesson3 = toc.grade === 12 && ls.id === 'c12-b3';
        const isGrade12Lesson4 = toc.grade === 12 && ls.id === 'c12-b4';
        const isGrade12Lesson5 = toc.grade === 12 && ls.id === 'c12-b5';
        const units = isGrade12Lesson1
          ? buildGrade12Lesson1Units()
          : isGrade12Lesson2
            ? buildGrade12Lesson2Units()
            : isGrade12Lesson3
              ? buildGrade12Lesson3Units()
              : isGrade12Lesson4
                ? buildGrade12Lesson4Units()
                : isGrade12Lesson5
                  ? buildGrade12Lesson5Units()
                  : ls.problemTypes.map((pt) => buildDefaultUnit(pt.id, pt.title, ls.title));

        return {
          id: ls.id,
          code: ls.code,
          title: ls.title,
          lessonChallenge: isGrade12Lesson1
            ? buildGrade12Lesson1Challenge()
            : isGrade12Lesson2
              ? buildGrade12Lesson2Challenge()
              : isGrade12Lesson3
                ? buildGrade12Lesson3Challenge()
                : isGrade12Lesson4
                  ? buildGrade12Lesson4Challenge()
                  : isGrade12Lesson5
                    ? buildGrade12Lesson5Challenge()
                    : {
                        id: 'ls-test-' + ls.id,
                        title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
                        durationMinutes: 10,
                        questions: [units[0]?.practice ?? buildDefaultPractice(ls.title)],
                      },
          units,
        };
      }),
    })),
  };
}

function makeSeedGrade(
  gradeCode: string,
  label: string,
  stage: EducationStageId,
  chapters: Array<{ code: string; title: string; lessons: Array<{ code: string; title: string; types: string[] }> }>
): CurriculumGradeNode {
  return {
    gradeCode,
    label,
    stage,
    chapters: chapters.map((ch, cIdx) => {
      const chId = 'g' + gradeCode + '-ch' + (cIdx + 1);
      return {
        id: chId,
        code: ch.code,
        title: ch.title,
        chapterChallenge: {
          id: 'ch-test-' + chId,
          title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
          durationMinutes: 20,
          questions: [buildDefaultPractice(ch.title)],
        },
        lessons: ch.lessons.map((ls, lIdx) => {
          const lsId = chId + '-b' + (lIdx + 1);
          return {
            id: lsId,
            code: ls.code,
            title: ls.title,
            lessonChallenge: {
              id: 'ls-test-' + lsId,
              title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
              durationMinutes: 10,
              questions: [buildDefaultPractice(ls.title)],
            },
            units: ls.types.map((t, tIdx) => buildDefaultUnit(lsId + '-u' + (tIdx + 1), t, ls.title)),
          };
        }),
      };
    }),
  };
}

export function buildFullCurriculumCatalog(
  overrideMap?: MultiGradeTaxonomyMap
): CurriculumGradeNode[] {
  const grade11Toc = overrideMap?.[11] ?? buildDefaultGrade11TocTree();
  const grade12Toc = overrideMap?.[12] ?? buildDefaultGrade12TocTree();

  const catalog: CurriculumGradeNode[] = [
    makeSeedGrade('1', 'Lớp 1', 'primary', [
      { code: 'Chương I', title: 'Các số từ 0 đến 10 & Phép cộng trừ', lessons: [{ code: 'Bài 1', title: 'Nhận biết số và so sánh', types: ['Đếm và so sánh trong phạm vi 10', 'Phép cộng trừ không nhớ'] }] },
    ]),
    makeSeedGrade('2', 'Lớp 2', 'primary', [
      { code: 'Chương I', title: 'Phép cộng, trừ có nhớ trong phạm vi 100', lessons: [{ code: 'Bài 1', title: 'Ôn tập cộng trừ và giải toán có lời văn', types: ['Cộng trừ có nhớ qua 10', 'Bài toán nhiều hơn, ít hơn'] }] },
    ]),
    makeSeedGrade('3', 'Lớp 3', 'primary', [
      { code: 'Chương I', title: 'Bảng nhân, bảng chia & Hình học phẳng', lessons: [{ code: 'Bài 1', title: 'Nhân chia trong phạm vi 1000', types: ['Tính giá trị biểu thức', 'Chu vi và diện tích hình chữ nhật'] }] },
    ]),
    makeSeedGrade('4', 'Lớp 4', 'primary', [
      { code: 'Chương I', title: 'Số tự nhiên lớn & Phân số', lessons: [{ code: 'Bài 1', title: 'Phân số và tính chất cơ bản', types: ['Rút gọn và quy đồng phân số', 'Tìm hai số khi biết tổng và hiệu'] }] },
    ]),
    makeSeedGrade('5', 'Lớp 5', 'primary', [
      { code: 'Chương I', title: 'Số thập phân & Chuyển động đều', lessons: [{ code: 'Bài 1', title: 'Tỉ số phần trăm và chuyển động', types: ['Tính vận tốc, quãng đường, thời gian', 'Diện tích hình thang, hình tròn'] }] },
    ]),
    makeSeedGrade('6', 'Lớp 6', 'middle', [
      { code: 'Chương I', title: 'Tập hợp số tự nhiên & Chia hết', lessons: [{ code: 'Bài 1', title: 'Số nguyên tố, ƯCLN và BCNN', types: ['Phân tích ra thừa số nguyên tố', 'Ứng dụng ƯCLN và BCNN vào thực tế'] }] },
    ]),
    makeSeedGrade('7', 'Lớp 7', 'middle', [
      { code: 'Chương I', title: 'Số hữu tỉ & Tam giác bằng nhau', lessons: [{ code: 'Bài 1', title: 'Tỉ lệ thức và đại lượng tỉ lệ', types: ['Tính chất dãy tỉ số bằng nhau', 'Chứng minh hai tam giác bằng nhau'] }] },
    ]),
    makeSeedGrade('8', 'Lớp 8', 'middle', [
      { code: 'Chương I', title: 'Đa thức, Hằng đẳng thức & Định lí Thalès', lessons: [{ code: 'Bài 1', title: 'Phân tích đa thức thành nhân tử', types: ['Dùng 7 hằng đẳng thức đáng nhớ', 'Ứng dụng định lí Thalès trong tam giác'] }] },
    ]),
    makeSeedGrade('9', 'Lớp 9', 'middle', [
      { code: 'Chương I', title: 'Phương trình bậc hai & Đường tròn', lessons: [{ code: 'Bài 1', title: 'Hệ thức Viète và hàm số y = ax^2', types: ['Giải phương trình bậc hai và ứng dụng Viète', 'Góc nội tiếp và tứ giác nội tiếp'] }] },
    ]),
    overrideMap?.[10]
      ? convertTocTreeToCurriculumGrade(overrideMap[10], 'high')
      : makeSeedGrade('10', 'Lớp 10', 'high', [
          {
            code: 'Chương I',
            title: 'Mệnh đề và Tập hợp',
            lessons: [
              { code: 'Bài 1', title: 'Mệnh đề', types: ['Xét tính đúng sai và phủ định mệnh đề', 'Mệnh đề kéo theo, tương đương'] },
              { code: 'Bài 2', title: 'Tập hợp và các phép toán trên tập hợp', types: ['Giao, hợp, hiệu của các khoảng số thực', 'Bài toán thực tế dùng biểu đồ Ven'] },
            ],
          },
          {
            code: 'Chương II',
            title: 'Bất phương trình và hệ BPT bậc nhất hai ẩn',
            lessons: [
              { code: 'Bài 3', title: 'Miền nghiệm và bài toán tối ưu tuyến tính', types: ['Biểu diễn miền nghiệm trên mặt phẳng tọa độ', 'Tìm GTLN - GTNN hàm mục tiêu'] },
            ],
          },
        ]),
    convertTocTreeToCurriculumGrade(grade11Toc, 'high'),
    convertTocTreeToCurriculumGrade(grade12Toc, 'high'),
    makeSeedGrade('uni', 'Đại học', 'university', [
      {
        code: 'Học phần I',
        title: 'Giải tích 1 & 2 (Vi tích phân hàm một biến & nhiều biến)',
        lessons: [
          { code: 'Chủ đề 1', title: 'Giới hạn, Khai triển Taylor và Chuỗi số', types: ['Khai triển Taylor - Maclaurin tính giới hạn', 'Tiêu chuẩn hội tụ của chuỗi số dương'] },
          { code: 'Chủ đề 2', title: 'Tích phân bội và Phương trình vi phân', types: ['Tính tích phân kép trong tọa độ cực', 'Giải phương trình vi phân tuyến tính cấp 1, cấp 2'] },
        ],
      },
      {
        code: 'Học phần II',
        title: 'Đại số tuyến tính & Xác suất Thống kê',
        lessons: [
          { code: 'Chủ đề 3', title: 'Ma trận, Định thức và Không gian Vectơ', types: ['Chéo hóa ma trận và trị riêng, vectơ riêng', 'Giải hệ phương trình tuyến tính bằng Gauss'] },
        ],
      },
    ]),
  ];

  if (overrideMap) {
    for (let g = 1; g <= 9; g++) {
      const custom = overrideMap[g];
      if (custom && custom.chapters.length > 0) {
        const idx = catalog.findIndex((item) => item.gradeCode === String(g));
        if (idx !== -1) {
          catalog[idx] = convertTocTreeToCurriculumGrade(custom, g <= 5 ? 'primary' : 'middle');
        }
      }
    }
  }

  return catalog;
}

export function toYouTubeEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsed.pathname === '/watch') {
        videoId = parsed.searchParams.get('v') ?? '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] ?? '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;
    return 'https://www.youtube.com/embed/' + videoId;
  } catch {
    return null;
  }
}
