export type DifficultyCode = 'NB' | 'TH' | 'VD' | 'VDC';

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
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^mục lục$/i.test(l) && !/^tập [12]$/i.test(l) && !/^\d+$/.test(l));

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
    const chMatch = line.match(/^(CHƯƠNG\s+[IVXLC0-9]+)[.:]?\s*(.+)$/i);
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

    const lessonMatch = line.match(/^(Bài\s+\d+)[.:]?\s*(.+?)(?:\s+(\d{1,3}))?$/i);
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
