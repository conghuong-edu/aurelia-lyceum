import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 0. IDEMPOTENT SAFETY FIXES FROM STEP 17 (RealmShellClient + six-realms-plan)
// ============================================================================
{
    const rel = 'src/components/zones/RealmShellClient.tsx';
    if (fs.existsSync(path.join(ROOT, rel))) {
        let src = readClean(rel);
        src = src.replace(
            /MYTHOS_HEROES,\n\s*type ArchitectureZone,\n\s*MYTHOS_HEROES,\n\s*type ArchitectureZone,/g,
            'MYTHOS_HEROES,\n  type ArchitectureZone,'
        );
        const hasWeatherMode = /\b(const|let|var)\s+[^=\n]*\bweatherMode\b/.test(src);
        if (!hasWeatherMode && src.includes('isEveningGatheringMode(weatherMode)')) {
            const ctxMatch = src.match(/const\s*\{([\s\S]*?)\}\s*=\s*useAppContext\(\)/);
            if (ctxMatch) {
                const fields = ctxMatch[1];
                if (!/\bweather\b/.test(fields)) {
                    const cleaned = fields.trim().replace(/,\s*$/, '');
                    src = src.replace(ctxMatch[0], 'const { ' + cleaned + ', weather } = useAppContext()');
                }
                src = src.replace('isEveningGatheringMode(weatherMode)', 'isEveningGatheringMode(weather)');
            } else {
                src = src.replace('isEveningGatheringMode(weatherMode)', "isEveningGatheringMode('')");
            }
        }
        writeFile(rel, src);
    }
}

{
    const rel = 'src/modules/realm-engine/six-realms-plan.ts';
    if (fs.existsSync(path.join(ROOT, rel))) {
        let src = readClean(rel);
        src = src.replace(
            /export function isEveningGatheringMode[\s\S]*$/,
            `export function isEveningGatheringMode(weatherMode: string): boolean {
  const normalized = weatherMode.toLowerCase();
  return (
    normalized.includes('night') ||
    normalized.includes('dusk') ||
    normalized.includes('sunset') ||
    normalized.includes('twilight') ||
    normalized.includes('star') ||
    normalized.includes('evening') ||
    normalized.includes('dem')
  );
}
`
        );
        writeFile(rel, src);
    }
}

// ============================================================================
// 1. MULTI-GRADE TAXONOMY ENGINE (GRADE 11 + GRADE 12 + TOC PARSER)
// ============================================================================
writeFile(
    'src/modules/taxonomy-engine/grade12-toc-seed.ts',
    `export type DifficultyCode = 'NB' | 'TH' | 'VD' | 'VDC';

export type MathBranchKey =
  | 'arithmetic'
  | 'algebra'
  | 'geometry'
  | 'calculus'
  | 'combinatorics';

export interface ProblemTypeNode {
  id: string;
  title: string;
  aiSuggested: boolean;
  levels: DifficultyCode[];
}

export interface LessonTocNode {
  id: string;
  code: string;
  title: string;
  pageRef?: string;
  branch: MathBranchKey;
  problemTypes: ProblemTypeNode[];
}

export interface ChapterTocNode {
  id: string;
  code: string;
  title: string;
  volume: 'Tập 1' | 'Tập 2';
  branch: MathBranchKey;
  lessons: LessonTocNode[];
}

export interface GradeTaxonomyTree {
  id: string;
  treeName: string;
  grade: number;
  chapters: ChapterTocNode[];
}

export type MultiGradeTaxonomyMap = Record<number, GradeTaxonomyTree>;

const ALL_LEVELS: DifficultyCode[] = ['NB', 'TH', 'VD', 'VDC'];

function makeProblemTypes(titles: string[], aiSuggested = true): ProblemTypeNode[] {
  return titles.map((title, idx) => ({
    id: 'pt-' + idx + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24),
    title,
    aiSuggested,
    levels: [...ALL_LEVELS],
  }));
}

export function inferProblemTypesForLesson(
  lessonTitle: string,
  branch: MathBranchKey
): ProblemTypeNode[] {
  const lower = lessonTitle.toLowerCase();

  // Grade 11 & 12 specific heuristics
  if (lower.includes('lượng giác')) {
    return makeProblemTypes([
      'Tính giá trị lượng giác & biến đổi bằng công thức lượng giác',
      'Tập xác định, chu kì, đồ thị hàm số lượng giác',
      'Giải phương trình lượng giác cơ bản và đưa về cơ bản',
    ]);
  }
  if (lower.includes('dãy số') || lower.includes('cấp số cộng') || lower.includes('cấp số nhân')) {
    return makeProblemTypes([
      'Xác định số hạng tổng quát, công sai / công bội và tổng n số hạng đầu',
      'Bài toán thực tế về tăng trưởng, lãi suất dùng cấp số',
    ]);
  }
  if (lower.includes('giới hạn') || lower.includes('liên tục')) {
    return makeProblemTypes([
      'Tính giới hạn dãy số, giới hạn hàm số và khử dạng vô định',
      'Xét tính liên tục của hàm số tại điểm và tìm tham số m',
    ]);
  }
  if (lower.includes('mũ') || lower.includes('lôgarit') || lower.includes('luỹ thừa') || lower.includes('lũy thừa')) {
    return makeProblemTypes([
      'Biến đổi biểu thức luỹ thừa, lôgarit và tập xác định hàm số',
      'Giải phương trình, bất phương trình mũ và lôgarit',
      'Mô hình tăng trưởng mũ, phân rã và bài toán tài chính',
    ]);
  }
  if (lower.includes('song song') || lower.includes('phép chiếu song song')) {
    return makeProblemTypes([
      'Tìm giao tuyến hai mặt phẳng, giao điểm đường và mặt phẳng',
      'Chứng minh quan hệ song song và dựng thiết diện trong không gian',
    ]);
  }
  if (lower.includes('vuông góc') || lower.includes('khoảng cách') || lower.includes('thể tích')) {
    return makeProblemTypes([
      'Chứng minh đường vuông góc mặt, hai mặt phẳng vuông góc',
      'Tính góc, khoảng cách từ điểm đến mặt / giữa hai đường chéo nhau',
      'Tính thể tích khối chóp, khối lăng trụ và ứng dụng thực tế',
    ]);
  }
  if (lower.includes('đạo hàm cấp hai') || lower.includes('quy tắc tính đạo hàm') || lower.includes('ý nghĩa của đạo hàm')) {
    return makeProblemTypes([
      'Tính đạo hàm bằng quy tắc, đạo hàm hàm hợp và đạo hàm cấp hai',
      'Viết phương trình tiếp tuyến và ý nghĩa vật lý (vận tốc, gia tốc)',
    ]);
  }
  if (lower.includes('đơn điệu') || lower.includes('cực trị')) {
    return makeProblemTypes([
      'Xét tính đơn điệu qua bảng biến thiên & đạo hàm',
      'Tìm điểm cực trị, giá trị cực trị hàm đa thức & phân thức',
      'Bài toán chứa tham số m về đơn điệu và cực trị',
    ]);
  }
  if (lower.includes('lớn nhất') || lower.includes('nhỏ nhất')) {
    return makeProblemTypes([
      'Tìm GTLN - GTNN trên đoạn [a; b] và khoảng',
      'Bài toán tối ưu thực tế bằng GTLN - GTNN',
    ]);
  }
  if (lower.includes('tiệm cận')) {
    return makeProblemTypes([
      'Tìm tiệm cận đứng, ngang, xiên của đồ thị hàm số',
      'Khảo sát tiệm cận gắn tham số và tương giao đồ thị',
    ]);
  }
  if (lower.includes('khảo sát') || lower.includes('đồ thị')) {
    return makeProblemTypes([
      'Nhận dạng đồ thị hàm bậc ba, bậc nhất/bậc nhất, bậc nhất/bậc hai',
      'Sự tương giao hai đồ thị và tiếp tuyến',
    ]);
  }
  if (lower.includes('vectơ') || lower.includes('toạ độ') || lower.includes('tọa độ')) {
    return makeProblemTypes([
      'Biểu thức toạ độ, tích vô hướng và tích có hướng trong Oxyz',
      'Ứng dụng vectơ 3D giải bài toán hình học & vật lý',
    ]);
  }
  if (lower.includes('xu thế trung tâm') || lower.includes('mẫu số liệu ghép nhóm') || lower.includes('khoảng biến thiên') || lower.includes('phương sai')) {
    return makeProblemTypes([
      'Tính số trung bình, trung vị, mốt, tứ phân vị mẫu ghép nhóm',
      'Tính khoảng biến thiên, phương sai, độ lệch chuẩn và phân tích số liệu',
    ]);
  }
  if (lower.includes('nguyên hàm')) {
    return makeProblemTypes([
      'Bảng nguyên hàm cơ bản và tính chất nguyên hàm',
      'Nguyên hàm đổi biến, từng phần và nguyên hàm có điều kiện',
    ]);
  }
  if (lower.includes('tích phân')) {
    return makeProblemTypes([
      'Tính tích phân xác định bằng công thức Newton-Leibniz',
      'Tính diện tích hình phẳng và thể tích vật thể tròn xoay',
    ]);
  }
  if (lower.includes('mặt phẳng') || lower.includes('đường thẳng') || lower.includes('góc') || lower.includes('mặt cầu')) {
    return makeProblemTypes([
      'Lập phương trình mặt phẳng, đường thẳng, mặt cầu trong Oxyz',
      'Vị trí tương đối, khoảng cách và góc trong không gian 3D',
    ]);
  }
  if (lower.includes('biến cố') || lower.includes('xác suất') || lower.includes('bayes')) {
    return makeProblemTypes([
      'Tính xác suất bằng quy tắc cộng, quy tắc nhân và biến cố độc lập',
      'Xác suất có điều kiện, xác suất toàn phần và công thức Bayes',
    ]);
  }
  if (branch === 'geometry') {
    return makeProblemTypes([
      'Nhận diện hình khối & lập luận quan hệ hình học',
      'Tính độ dài, góc, diện tích và thể tích',
    ]);
  }
  return makeProblemTypes([
    'Dạng nhận biết & thông hiểu khái niệm cốt lõi',
    'Dạng vận dụng & vận dụng cao gắn bối cảnh thực tế',
  ]);
}

function makeLesson(
  id: string,
  code: string,
  title: string,
  pageRef: string,
  branch: MathBranchKey
): LessonTocNode {
  return {
    id,
    code,
    title,
    pageRef,
    branch,
    problemTypes: inferProblemTypesForLesson(title, branch),
  };
}

export function buildDefaultGrade11TocTree(): GradeTaxonomyTree {
  return {
    id: 'tree-gdpt-11',
    treeName: 'Chương trình Toán 11 — Kết nối tri thức với cuộc sống',
    grade: 11,
    chapters: [
      {
        id: 'c11-ch1',
        code: 'Chương I',
        title: 'Hàm số lượng giác và phương trình lượng giác',
        volume: 'Tập 1',
        branch: 'algebra',
        lessons: [
          makeLesson('c11-b1', 'Bài 1', 'Giá trị lượng giác của góc lượng giác', 'Tr. 5', 'algebra'),
          makeLesson('c11-b2', 'Bài 2', 'Công thức lượng giác', 'Tr. 17', 'algebra'),
          makeLesson('c11-b3', 'Bài 3', 'Hàm số lượng giác', 'Tr. 22', 'algebra'),
          makeLesson('c11-b4', 'Bài 4', 'Phương trình lượng giác cơ bản', 'Tr. 31', 'algebra'),
        ],
      },
      {
        id: 'c11-ch2',
        code: 'Chương II',
        title: 'Dãy số. Cấp số cộng và cấp số nhân',
        volume: 'Tập 1',
        branch: 'algebra',
        lessons: [
          makeLesson('c11-b5', 'Bài 5', 'Dãy số', 'Tr. 42', 'algebra'),
          makeLesson('c11-b6', 'Bài 6', 'Cấp số cộng', 'Tr. 48', 'algebra'),
          makeLesson('c11-b7', 'Bài 7', 'Cấp số nhân', 'Tr. 52', 'algebra'),
        ],
      },
      {
        id: 'c11-ch3',
        code: 'Chương III',
        title: 'Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm',
        volume: 'Tập 1',
        branch: 'combinatorics',
        lessons: [
          makeLesson('c11-b8', 'Bài 8', 'Mẫu số liệu ghép nhóm', 'Tr. 58', 'combinatorics'),
          makeLesson('c11-b9', 'Bài 9', 'Các số đặc trưng đo xu thế trung tâm', 'Tr. 62', 'combinatorics'),
        ],
      },
      {
        id: 'c11-ch4',
        code: 'Chương IV',
        title: 'Quan hệ song song trong không gian',
        volume: 'Tập 1',
        branch: 'geometry',
        lessons: [
          makeLesson('c11-b10', 'Bài 10', 'Đường thẳng và mặt phẳng trong không gian', 'Tr. 70', 'geometry'),
          makeLesson('c11-b11', 'Bài 11', 'Hai đường thẳng song song', 'Tr. 78', 'geometry'),
          makeLesson('c11-b12', 'Bài 12', 'Đường thẳng và mặt phẳng song song', 'Tr. 84', 'geometry'),
          makeLesson('c11-b13', 'Bài 13', 'Hai mặt phẳng song song', 'Tr. 88', 'geometry'),
          makeLesson('c11-b14', 'Bài 14', 'Phép chiếu song song', 'Tr. 95', 'geometry'),
        ],
      },
      {
        id: 'c11-ch5',
        code: 'Chương V',
        title: 'Giới hạn. Hàm số liên tục',
        volume: 'Tập 1',
        branch: 'calculus',
        lessons: [
          makeLesson('c11-b15', 'Bài 15', 'Giới hạn của dãy số', 'Tr. 104', 'calculus'),
          makeLesson('c11-b16', 'Bài 16', 'Giới hạn của hàm số', 'Tr. 111', 'calculus'),
          makeLesson('c11-b17', 'Bài 17', 'Hàm số liên tục', 'Tr. 119', 'calculus'),
        ],
      },
      {
        id: 'c11-ch6',
        code: 'Chương VI',
        title: 'Hàm số mũ và hàm số lôgarit',
        volume: 'Tập 2',
        branch: 'algebra',
        lessons: [
          makeLesson('c11-b18', 'Bài 18', 'Luỹ thừa với số mũ thực', 'Tr. 4', 'algebra'),
          makeLesson('c11-b19', 'Bài 19', 'Lôgarit', 'Tr. 10', 'algebra'),
          makeLesson('c11-b20', 'Bài 20', 'Hàm số mũ và hàm số lôgarit', 'Tr. 16', 'algebra'),
          makeLesson('c11-b21', 'Bài 21', 'Phương trình, bất phương trình mũ và lôgarit', 'Tr. 20', 'algebra'),
        ],
      },
      {
        id: 'c11-ch7',
        code: 'Chương VII',
        title: 'Quan hệ vuông góc trong không gian',
        volume: 'Tập 2',
        branch: 'geometry',
        lessons: [
          makeLesson('c11-b22', 'Bài 22', 'Hai đường thẳng vuông góc', 'Tr. 27', 'geometry'),
          makeLesson('c11-b23', 'Bài 23', 'Đường thẳng vuông góc với mặt phẳng', 'Tr. 31', 'geometry'),
          makeLesson('c11-b24', 'Bài 24', 'Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng', 'Tr. 38', 'geometry'),
          makeLesson('c11-b25', 'Bài 25', 'Hai mặt phẳng vuông góc', 'Tr. 44', 'geometry'),
          makeLesson('c11-b26', 'Bài 26', 'Khoảng cách', 'Tr. 54', 'geometry'),
          makeLesson('c11-b27', 'Bài 27', 'Thể tích', 'Tr. 61', 'geometry'),
        ],
      },
      {
        id: 'c11-ch8',
        code: 'Chương VIII',
        title: 'Các quy tắc tính xác suất',
        volume: 'Tập 2',
        branch: 'combinatorics',
        lessons: [
          makeLesson('c11-b28', 'Bài 28', 'Biến cố hợp, biến cố giao, biến cố độc lập', 'Tr. 66', 'combinatorics'),
          makeLesson('c11-b29', 'Bài 29', 'Công thức cộng xác suất', 'Tr. 72', 'combinatorics'),
          makeLesson('c11-b30', 'Bài 30', 'Công thức nhân xác suất cho hai biến cố độc lập', 'Tr. 76', 'combinatorics'),
        ],
      },
      {
        id: 'c11-ch9',
        code: 'Chương IX',
        title: 'Đạo hàm',
        volume: 'Tập 2',
        branch: 'calculus',
        lessons: [
          makeLesson('c11-b31', 'Bài 31', 'Định nghĩa và ý nghĩa của đạo hàm', 'Tr. 81', 'calculus'),
          makeLesson('c11-b32', 'Bài 32', 'Các quy tắc tính đạo hàm', 'Tr. 88', 'calculus'),
          makeLesson('c11-b33', 'Bài 33', 'Đạo hàm cấp hai', 'Tr. 95', 'calculus'),
        ],
      },
    ],
  };
}

export function buildDefaultGrade12TocTree(): GradeTaxonomyTree {
  return {
    id: 'tree-gdpt-12',
    treeName: 'Chương trình Toán 12 — Kết nối tri thức với cuộc sống',
    grade: 12,
    chapters: [
      {
        id: 'c12-ch1',
        code: 'Chương I',
        title: 'Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
        volume: 'Tập 1',
        branch: 'calculus',
        lessons: [
          makeLesson('c12-b1', 'Bài 1', 'Tính đơn điệu và cực trị của hàm số', 'Tr. 5', 'calculus'),
          makeLesson('c12-b2', 'Bài 2', 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số', 'Tr. 15', 'calculus'),
          makeLesson('c12-b3', 'Bài 3', 'Đường tiệm cận của đồ thị hàm số', 'Tr. 20', 'calculus'),
          makeLesson('c12-b4', 'Bài 4', 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số', 'Tr. 26', 'calculus'),
          makeLesson('c12-b5', 'Bài 5', 'Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn', 'Tr. 33', 'calculus'),
        ],
      },
      {
        id: 'c12-ch2',
        code: 'Chương II',
        title: 'Vectơ và hệ trục toạ độ trong không gian',
        volume: 'Tập 1',
        branch: 'geometry',
        lessons: [
          makeLesson('c12-b6', 'Bài 6', 'Vectơ trong không gian', 'Tr. 45', 'geometry'),
          makeLesson('c12-b7', 'Bài 7', 'Hệ trục toạ độ trong không gian', 'Tr. 60', 'geometry'),
          makeLesson('c12-b8', 'Bài 8', 'Biểu thức toạ độ của các phép toán vectơ', 'Tr. 67', 'geometry'),
        ],
      },
      {
        id: 'c12-ch3',
        code: 'Chương III',
        title: 'Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm',
        volume: 'Tập 1',
        branch: 'combinatorics',
        lessons: [
          makeLesson('c12-b9', 'Bài 9', 'Khoảng biến thiên và khoảng tứ phân vị', 'Tr. 75', 'combinatorics'),
          makeLesson('c12-b10', 'Bài 10', 'Phương sai và độ lệch chuẩn', 'Tr. 80', 'combinatorics'),
        ],
      },
      {
        id: 'c12-ch4',
        code: 'Chương IV',
        title: 'Nguyên hàm và tích phân',
        volume: 'Tập 2',
        branch: 'calculus',
        lessons: [
          makeLesson('c12-b11', 'Bài 11', 'Nguyên hàm', 'Tr. 4', 'calculus'),
          makeLesson('c12-b12', 'Bài 12', 'Tích phân', 'Tr. 12', 'calculus'),
          makeLesson('c12-b13', 'Bài 13', 'Ứng dụng hình học của tích phân', 'Tr. 19', 'calculus'),
        ],
      },
      {
        id: 'c12-ch5',
        code: 'Chương V',
        title: 'Phương pháp toạ độ trong không gian',
        volume: 'Tập 2',
        branch: 'geometry',
        lessons: [
          makeLesson('c12-b14', 'Bài 14', 'Phương trình mặt phẳng', 'Tr. 29', 'geometry'),
          makeLesson('c12-b15', 'Bài 15', 'Phương trình đường thẳng trong không gian', 'Tr. 41', 'geometry'),
          makeLesson('c12-b16', 'Bài 16', 'Công thức tính góc trong không gian', 'Tr. 50', 'geometry'),
          makeLesson('c12-b17', 'Bài 17', 'Phương trình mặt cầu', 'Tr. 54', 'geometry'),
        ],
      },
      {
        id: 'c12-ch6',
        code: 'Chương VI',
        title: 'Xác suất có điều kiện',
        volume: 'Tập 2',
        branch: 'combinatorics',
        lessons: [
          makeLesson('c12-b18', 'Bài 18', 'Xác suất có điều kiện', 'Tr. 64', 'combinatorics'),
          makeLesson('c12-b19', 'Bài 19', 'Công thức xác suất toàn phần và công thức Bayes', 'Tr. 72', 'combinatorics'),
        ],
      },
    ],
  };
}

export function buildEmptyGradeTree(grade: number): GradeTaxonomyTree {
  return {
    id: 'tree-gdpt-' + grade,
    treeName: 'Chương trình Toán ' + grade + ' (chưa nạp Mục lục)',
    grade,
    chapters: [],
  };
}

export function buildInitialMultiGradeMap(): MultiGradeTaxonomyMap {
  return {
    11: buildDefaultGrade11TocTree(),
    12: buildDefaultGrade12TocTree(),
  };
}

export function parseTocTextToGradeTree(
  rawText: string,
  grade = 12,
  defaultVolume: 'Tập 1' | 'Tập 2' = 'Tập 1'
): GradeTaxonomyTree {
  const lines = rawText
    .split(/\\r?\\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^mục lục$/i.test(l) && !/^tập [12]$/i.test(l) && !/^\\d+$/.test(l));

  const chapters: ChapterTocNode[] = [];
  let currentChapter: ChapterTocNode | null = null;

  const ensureChapter = (code: string, title: string, branch: MathBranchKey): ChapterTocNode => {
    const ch: ChapterTocNode = {
      id: 'ch-' + grade + '-' + (chapters.length + 1) + '-' + Date.now().toString(36).slice(-4),
      code,
      title,
      volume: defaultVolume,
      branch,
      lessons: [],
    };
    chapters.push(ch);
    currentChapter = ch;
    return ch;
  };

  for (const line of lines) {
    const chMatch = line.match(/^(CHƯƠNG\\s+[IVXLC0-9]+)[.:]?\\s*(.+)$/i);
    if (chMatch) {
      const chTitle = chMatch[2].trim();
      const branch: MathBranchKey =
        /toạ độ|tọa độ|vectơ|không gian|hình học|mặt phẳng|đường thẳng|mặt cầu|song song|vuông góc/i.test(chTitle)
          ? 'geometry'
          : /xác suất|thống kê|phân tán|xu thế trung tâm|tổ hợp/i.test(chTitle)
            ? 'combinatorics'
            : /giới hạn|đạo hàm|nguyên hàm|tích phân/i.test(chTitle)
              ? 'calculus'
              : /số tự nhiên|phân số|số nguyên|chia hết/i.test(chTitle)
                ? 'arithmetic'
                : 'algebra';
      ensureChapter(chMatch[1].replace(/^CHƯƠNG/i, 'Chương'), chTitle, branch);
      continue;
    }

    const lessonMatch = line.match(/^(Bài\\s+\\d+)[.:]?\\s*(.+?)(?:\\s+(\\d{1,3}))?$/i);
    if (lessonMatch) {
      if (!currentChapter) {
        ensureChapter('Chương I', 'Kiến thức trọng tâm Khối ' + grade, 'algebra');
      }
      const lessonTitle = lessonMatch[2].trim();
      const pageRef = lessonMatch[3] ? 'Tr. ' + lessonMatch[3] : undefined;
      const branch = currentChapter!.branch;
      currentChapter!.lessons.push({
        id: 'ls-' + grade + '-' + currentChapter!.lessons.length + '-' + Math.random().toString(36).slice(2, 6),
        code: lessonMatch[1].replace(/^bài/i, 'Bài'),
        title: lessonTitle,
        pageRef,
        branch,
        problemTypes: inferProblemTypesForLesson(lessonTitle, branch),
      });
    }
  }

  return {
    id: 'tree-gdpt-' + grade,
    treeName: 'Chương trình Toán ' + grade + ' (' + defaultVolume + ')',
    grade,
    chapters,
  };
}
`
);

// ============================================================================
// 2. API ROUTE FOR REAL IMAGE TOC OCR (USES GEMINI_API_KEY IN .env.local IF SET)
// ============================================================================
writeFile(
    'src/app/api/olympus/parse-toc-image/route.ts',
    `import { NextResponse } from 'next/server';

interface ParseTocBody {
  imageBase64?: string;
  mimeType?: string;
  grade?: number;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ParseTocBody;
    const rawBase64 = body.imageBase64?.trim();
    const mimeType = body.mimeType || 'image/jpeg';
    const grade = Number(body.grade) || 12;

    if (!rawBase64) {
      return NextResponse.json({ ok: false, error: 'Thiếu dữ liệu ảnh Mục lục.' }, { status: 400 });
    }

    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'Chưa có GEMINI_API_KEY trong .env.local để OCR ảnh tự động. Bạn có thể thêm GEMINI_API_KEY vào .env.local hoặc dán văn bản Mục lục / nhập JSON.',
        },
        { status: 503 }
      );
    }

    const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    const prompt =
      'Hãy đọc chính xác ảnh Mục lục SGK Toán lớp ' +
      grade +
      ' này và xuất ra dạng văn bản thuần (KHÔNG dùng markdown, KHÔNG giải thích thêm). ' +
      'Mỗi chương một dòng bắt đầu bằng "CHƯƠNG I. ..." (hoặc CHƯƠNG II, ...), mỗi bài một dòng bắt đầu bằng "Bài 1. <Tên bài> <Số trang>". Bỏ qua phần Hoạt động thực hành trải nghiệm và Bảng tra cứu.';

    const endpoint =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' +
      encodeURIComponent(apiKey);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType,
                  data: cleanBase64,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { ok: false, error: 'Lỗi gọi AI OCR (' + res.status + '): ' + errText.slice(0, 180) },
        { status: 502 }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const extracted =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('\\n')
        .trim() || '';

    if (!extracted) {
      return NextResponse.json({ ok: false, error: 'Không đọc được chữ từ ảnh Mục lục.' }, { status: 422 });
    }

    return NextResponse.json({ ok: true, text: extracted });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Lỗi máy chủ khi bóc tách ảnh.';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
`
);

// ============================================================================
// 3. MULTI-GRADE TAXONOMY STUDIO UI (GRADES 1-12, IMAGE UPLOAD/PASTE, JSON IMPORT)
// ============================================================================
writeFile(
    'src/components/olympus/TaxonomyStudioClient.tsx',
    `'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  FileImage,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  buildDefaultGrade11TocTree,
  buildDefaultGrade12TocTree,
  buildEmptyGradeTree,
  buildInitialMultiGradeMap,
  inferProblemTypesForLesson,
  parseTocTextToGradeTree,
  type DifficultyCode,
  type GradeTaxonomyTree,
  type MultiGradeTaxonomyMap,
} from '@/modules/taxonomy-engine/grade12-toc-seed';
import { SIX_REALM_ZONES } from '@/modules/realm-engine/six-realms-plan';

const STORAGE_KEY = 'aurelia_taxonomy_by_grade_v2';
const LEVELS: DifficultyCode[] = ['NB', 'TH', 'VD', 'VDC'];

export function TaxonomyStudioClient() {
  const [gradeMap, setGradeMap] = useState<MultiGradeTaxonomyMap>(() => buildInitialMultiGradeMap());
  const [selectedGrade, setSelectedGrade] = useState<number>(11);
  const [volume, setVolume] = useState<'Tập 1' | 'Tập 2'>('Tập 1');
  const [mergeMode, setMergeMode] = useState<'append' | 'replace'>('append');
  const [tocInput, setTocInput] = useState<string>('');
  const [newTypeTitle, setNewTypeTitle] = useState<Record<string, string>>({});
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const activeTree: GradeTaxonomyTree =
    gradeMap[selectedGrade] ?? buildEmptyGradeTree(selectedGrade);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as MultiGradeTaxonomyMap;
          if (parsed && typeof parsed === 'object') {
            setGradeMap((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const persistGradeTree = (grade: number, nextTree: GradeTaxonomyTree, note?: string) => {
    setGradeMap((prev) => {
      const updated: MultiGradeTaxonomyMap = { ...prev, [grade]: nextTree };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return updated;
    });
    if (note) setStatusMsg(note);
  };

  const applyParsedTocText = (text: string, sourceLabel: string) => {
    const parsed = parseTocTextToGradeTree(text, selectedGrade, volume);
    if (parsed.chapters.length === 0) {
      setStatusMsg('Chưa nhận diện được dòng "CHƯƠNG ..." / "Bài ...". Kiểm tra lại định dạng văn bản Mục lục.');
      return;
    }

    const current = gradeMap[selectedGrade] ?? buildEmptyGradeTree(selectedGrade);
    const mergedTree: GradeTaxonomyTree =
      mergeMode === 'append' && current.chapters.length > 0
        ? {
            ...current,
            treeName: 'Chương trình Toán ' + selectedGrade + ' (Tập 1 & Tập 2)',
            chapters: [...current.chapters, ...parsed.chapters],
          }
        : parsed;

    persistGradeTree(
      selectedGrade,
      mergedTree,
      sourceLabel +
        ': Đã nạp ' +
        parsed.chapters.length +
        ' chương vào Khối ' +
        selectedGrade +
        ' (' +
        (mergeMode === 'append' ? 'gộp thêm' : 'thay mới') +
        ') và tự sinh Dạng toán.'
    );
  };

  const runImageOcr = async (file: File) => {
    setOcrLoading(true);
    setStatusMsg('Đang đọc ảnh Mục lục (' + file.name + ') cho Khối ' + selectedGrade + '...');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không đọc được tệp ảnh.'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/olympus/parse-toc-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: file.type || 'image/jpeg',
          grade: selectedGrade,
        }),
      });
      const json = (await res.json()) as { ok: boolean; text?: string; error?: string };

      if (!json.ok || !json.text) {
        setStatusMsg(json.error || 'Chưa OCR được ảnh. Hãy dán văn bản Mục lục hoặc nhập JSON.');
        return;
      }

      setTocInput(json.text);
      applyParsedTocText(json.text, 'OCR ảnh Mục lục');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Lỗi đọc ảnh Mục lục.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handlePasteImage = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void runImageOcr(file);
        }
        break;
      }
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void runImageOcr(file);
    }
    e.target.value = '';
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as GradeTaxonomyTree | MultiGradeTaxonomyMap;
      if ('chapters' in parsed && Array.isArray(parsed.chapters)) {
        const g = Number(parsed.grade) || selectedGrade;
        setSelectedGrade(g);
        persistGradeTree(g, parsed, 'Đã nhập tệp JSON cho Khối ' + g + '.');
      } else {
        setGradeMap((prev) => {
          const next = { ...prev, ...(parsed as MultiGradeTaxonomyMap) };
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
          return next;
        });
        setStatusMsg('Đã nhập tệp JSON đa khối vào Cây tri thức.');
      }
    } catch {
      setStatusMsg('Tệp JSON không hợp lệ.');
    } finally {
      e.target.value = '';
    }
  };

  const handleExportAllJson = () => {
    const blob = new Blob([JSON.stringify(gradeMap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurelia-taxonomy-all-grades.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Đã xuất toàn bộ các khối đã nạp ra tệp JSON.');
  };

  const handleLoadPreset = (grade: 11 | 12) => {
    setSelectedGrade(grade);
    const tree = grade === 11 ? buildDefaultGrade11TocTree() : buildDefaultGrade12TocTree();
    persistGradeTree(
      grade,
      tree,
      'Đã nạp chuẩn Mục lục Toán ' + grade + ' (Tập 1 & Tập 2 — ' + tree.chapters.length + ' chương).'
    );
  };

  const handleAddProblemType = (chapterId: string, lessonId: string) => {
    const key = chapterId + ':' + lessonId;
    const title = (newTypeTitle[key] || '').trim();
    if (!title) return;

    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: [
                        ...ls.problemTypes,
                        {
                          id: 'custom-' + Date.now().toString(36),
                          title,
                          aiSuggested: false,
                          levels: [...LEVELS],
                        },
                      ],
                    }
              ),
            }
      ),
    };
    setNewTypeTitle((prev) => ({ ...prev, [key]: '' }));
    persistGradeTree(selectedGrade, next, 'Đã thêm dạng toán mới: ' + title);
  };

  const handleRemoveProblemType = (chapterId: string, lessonId: string, ptId: string) => {
    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: ls.problemTypes.filter((pt) => pt.id !== ptId),
                    }
              ),
            }
      ),
    };
    persistGradeTree(selectedGrade, next, 'Đã xóa dạng toán khỏi bài học.');
  };

  const handleReSuggestLessonTypes = (
    chapterId: string,
    lessonId: string,
    lessonTitle: string,
    branch: GradeTaxonomyTree['chapters'][number]['branch']
  ) => {
    const next: GradeTaxonomyTree = {
      ...activeTree,
      chapters: activeTree.chapters.map((ch) =>
        ch.id !== chapterId
          ? ch
          : {
              ...ch,
              lessons: ch.lessons.map((ls) =>
                ls.id !== lessonId
                  ? ls
                  : {
                      ...ls,
                      problemTypes: inferProblemTypesForLesson(lessonTitle, branch),
                    }
              ),
            }
      ),
    };
    persistGradeTree(selectedGrade, next, 'AI đã gợi ý lại bộ dạng toán cho ' + lessonTitle);
  };

  const totalLessons = activeTree.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 text-[#F1ECE1]">
      {/* Header & Multi-Grade Pills */}
      <div className="space-y-4 rounded-2xl border border-[#E6C24A]/35 bg-[#131D2E] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C24A]">
              Đa Cây Tri thức Lớp 1–12 · Chạy Local & Đồng bộ Supabase
            </p>
            <h1 className="mt-1 text-xl font-bold text-white">{activeTree.treeName}</h1>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Khối {selectedGrade}: {activeTree.chapters.length} chương · {totalLessons} bài · Cấu trúc: Lớp → Chương → Bài → Dạng toán → NB / TH / VD / VDC.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleLoadPreset(11)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-3 py-1.5 text-xs font-bold text-[#0B1320]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Nạp chuẩn Lớp 11</span>
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset(12)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6C24A]/60 bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Nạp chuẩn Lớp 12</span>
            </button>
            <button
              type="button"
              onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#F1ECE1] hover:border-sky-400"
            >
              <Upload className="h-3.5 w-3.5 text-sky-400" />
              <span>Nhập JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportAllJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs text-[#F1ECE1] hover:border-[#E6C24A]"
            >
              <Download className="h-3.5 w-3.5 text-[#E6C24A]" />
              <span>Xuất tất cả</span>
            </button>
            <input
              ref={jsonInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>

        {/* Grade 1..12 Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => {
            const count = gradeMap[g]?.chapters.length ?? 0;
            const active = selectedGrade === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setSelectedGrade(g)}
                className={
                  'rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                  (active
                    ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                    : count > 0
                      ? 'border-emerald-500/40 bg-[#0B1320] text-emerald-300 hover:border-[#E6C24A]'
                      : 'border-[#24324A] bg-[#0B1320]/70 text-[#94A3B8] hover:text-white')
                }
              >
                Lớp {g}
                {count > 0 && <span className="ml-1 font-mono text-[10px]">({count}C)</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Image / Text TOC Ingestion Box */}
      <div className="space-y-3 rounded-2xl border border-[#24324A] bg-[#0B1320]/90 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
            <FileImage className="h-4 w-4" />
            <span>Nạp Khối {selectedGrade}: Tải ảnh / Dán ảnh (Ctrl+V) hoặc dán chữ Mục lục</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={volume}
              onChange={(e) => setVolume(e.target.value as 'Tập 1' | 'Tập 2')}
              className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]"
            >
              <option value="Tập 1">Tập 1</option>
              <option value="Tập 2">Tập 2</option>
            </select>
            <select
              value={mergeMode}
              onChange={(e) => setMergeMode(e.target.value as 'append' | 'replace')}
              className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2 py-1 text-xs text-[#F1ECE1]"
            >
              <option value="append">Gộp thêm (Tập 1 + Tập 2)</option>
              <option value="replace">Thay mới cả Khối</option>
            </select>
            <button
              type="button"
              disabled={ocrLoading}
              onClick={() => imageInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#131D2E] px-3 py-1 text-xs font-semibold text-sky-300 hover:bg-sky-950/50 disabled:opacity-50"
            >
              {ocrLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileImage className="h-3.5 w-3.5" />}
              <span>Chọn ảnh Mục lục</span>
            </button>
            <button
              type="button"
              disabled={ocrLoading || !tocInput.trim()}
              onClick={() => applyParsedTocText(tocInput, 'Bóc tách văn bản')}
              className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-[#0B1320] hover:bg-sky-400 disabled:opacity-50"
            >
              Bóc tách vào Khối {selectedGrade}
            </button>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              className="hidden"
            />
          </div>
        </div>

        <textarea
          rows={4}
          value={tocInput}
          onChange={(e) => setTocInput(e.target.value)}
          onPaste={handlePasteImage}
          placeholder="Bấm vào đây rồi nhấn Ctrl+V để dán ảnh Mục lục (Tập 1 hoặc Tập 2), hoặc gõ/dán văn bản dạng:&#10;CHƯƠNG I. HÀM SỐ LƯỢNG GIÁC&#10;Bài 1. Giá trị lượng giác của góc lượng giác 5"
          className="w-full rounded-xl border border-[#24324A] bg-[#131D2E] p-3 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
        />

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
        )}
      </div>

      {/* 6 Realm Zones Overview */}
      <div className="rounded-2xl border border-[#24324A] bg-[#131D2E]/70 p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-[#E6C24A]">
          <Database className="h-4 w-4" />
          <span>6 Vùng đất 3D liên kết 5 phân môn & Quảng trường Ánh sao buổi tối</span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {SIX_REALM_ZONES.map((z) => (
            <div key={z.id} className="rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{z.branchVi}</span>
                <span className="rounded bg-[#131D2E] px-1.5 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                  Vùng {z.order}/6
                </span>
              </div>
              <div className="mt-1 text-[11px] text-[#E6C24A]">{z.nameVi}</div>
              <div className="mt-0.5 text-[11px] text-[#94A3B8]">{z.landmarkVi}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chapters & Lessons Tree */}
      {activeTree.chapters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2E4161] bg-[#131D2E]/50 p-8 text-center text-xs text-[#94A3B8]">
          Khối {selectedGrade} chưa có dữ liệu. Hãy chọn ảnh Mục lục ở khung trên (hoặc dán ảnh <strong className="text-[#E6C24A]">Ctrl+V</strong>) để bóc tách ngay vào Khối {selectedGrade}.
        </div>
      ) : (
        <div className="space-y-4">
          {activeTree.chapters.map((ch) => (
            <div key={ch.id} className="space-y-3 rounded-2xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2">
                <div>
                  <span className="mr-2 rounded bg-[#E6C24A]/15 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                    {ch.code} · {ch.volume}
                  </span>
                  <span className="text-sm font-bold text-white">{ch.title}</span>
                </div>
                <span className="text-[11px] text-[#94A3B8]">{ch.lessons.length} bài</span>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {ch.lessons.map((ls) => {
                  const key = ch.id + ':' + ls.id;
                  return (
                    <div
                      key={ls.id}
                      className="space-y-2.5 rounded-xl border border-[#24324A] bg-[#0B1320]/85 p-3 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-semibold text-[#E6C24A]">{ls.code}: </span>
                          <span className="font-semibold text-white">{ls.title}</span>
                          {ls.pageRef && (
                            <span className="ml-1.5 text-[10px] text-[#94A3B8]">({ls.pageRef})</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleReSuggestLessonTypes(ch.id, ls.id, ls.title, ls.branch)}
                          className="shrink-0 rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 text-[10px] text-sky-300 hover:border-sky-400"
                        >
                          AI gợi ý lại
                        </button>
                      </div>

                      <ul className="space-y-1.5">
                        {ls.problemTypes.map((pt) => (
                          <li
                            key={pt.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#1E293B] bg-[#131D2E]/80 px-2.5 py-1.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-[11px] text-[#F1ECE1]">{pt.title}</div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#94A3B8]">
                                <span>{pt.aiSuggested ? 'AI điền sẵn' : 'Tự thêm'}</span>
                                <span>·</span>
                                <span className="font-mono text-[#E6C24A]">{pt.levels.join(' / ')}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveProblemType(ch.id, ls.id, pt.id)}
                              aria-label="Xóa dạng toán"
                              className="rounded p-1 text-[#94A3B8] hover:bg-rose-950/50 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>

                      <div className="flex items-center gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newTypeTitle[key] || ''}
                          onChange={(e) => setNewTypeTitle((prev) => ({ ...prev, [key]: e.target.value }))}
                          placeholder="Thêm dạng toán mới cho bài này..."
                          className="flex-1 rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1 text-[11px] text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddProblemType(ch.id, ls.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E6C24A] px-2.5 py-1 text-[11px] font-bold text-[#0B1320]"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Thêm</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 4. TAXONOMY STUDIO ROUTE (ALLOWS FRICTIONLESS ACCESS ON LOCALHOST DEV)
// ============================================================================
{
    const refPath = fs.existsSync(path.join(ROOT, 'src/app/(olympus)/olympus/latex-studio/page.tsx'))
        ? 'src/app/(olympus)/olympus/latex-studio/page.tsx'
        : 'src/app/(olympus)/olympus/page.tsx';
    const refSrc = readClean(refPath);
    const sessionVar = refSrc.match(/const\s+(\w+)\s*=\s*await\s+getServerSession\(\)/)?.[1] ?? 'session';
    const callMatch = refSrc.match(/canAccessZone\([^)]+\)/);
    const checkCall = callMatch ? callMatch[0] : 'canAccessZone(' + sessionVar + ".role, 'olympus')";

    writeFile(
        'src/app/(olympus)/olympus/taxonomy-studio/page.tsx',
        `import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { TaxonomyStudioClient } from '@/components/olympus/TaxonomyStudioClient';

async function TaxonomyStudioGate() {
  if (process.env.NODE_ENV === 'production') {
    const ${sessionVar} = await getServerSession();
    if (!${checkCall}) {
      redirect('/login?next=%2Folympus%2Ftaxonomy-studio');
    }
  }
  return <TaxonomyStudioClient />;
}

export default function TaxonomyStudioPage() {
  return (
    <Suspense fallback={<div className="p-6 text-xs text-[#94A3B8]">Đang tải Cây Tri thức...</div>}>
      <TaxonomyStudioGate />
    </Suspense>
  );
}
`
    );
}

console.log('\n=== HOAN TAT STEP 17B (MULTI-GRADE 1-12 + GRADE 11 & 12 PRESET + IMAGE OCR + LOCAL DEV) ===');