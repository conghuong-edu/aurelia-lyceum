import type { PracticeItem } from './learning-path-engine';
import { buildGrade12Lesson1Challenge } from './grade12-ch1-lesson1';

export interface TrueFalseStatement {
  key: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  label: string;
  stem: string;
  svgVisualId?: string;
  needsCtrlVImage?: boolean;
  ctrlVPromptText?: string;
  statements: TrueFalseStatement[];
}

export interface ShortAnswerQuestion {
  id: string;
  label: string;
  prompt: string;
  expectedValue: number;
  tolerance: number;
  displayAnswer: string;
  unit?: string;
  explanation: string;
}

export interface EssayExerciseItem {
  id: string;
  code: string;
  sourceRef: string;
  title: string;
  level: 'NB' | 'TH' | 'VD' | 'VDC';
  promptLines: string[];
  hints: string[];
  solutionLines: string[];
  promptSvgVisualIds?: string[];
  svgVisualIds?: string[];
  needsCtrlVImage?: boolean;
  ctrlVPromptText?: string;
}

export interface WeeklyChallengePack {
  id: string;
  gradeCode: string;
  weekNumber: number;
  title: string;
  subtitle: string;
  durationMinutes: number;
  linkedLessonLabel: string;
  mcqQuestions: PracticeItem[];
  trueFalseQuestions: TrueFalseQuestion[];
  shortAnswerQuestions: ShortAnswerQuestion[];
  essayExercises: EssayExerciseItem[];
}

export function isShortAnswerCorrect(
  rawInput: string,
  expectedValue: number,
  tolerance = 0.02
): boolean {
  const normalized = rawInput.trim().replace(/\s+/g, '').replace(',', '.');
  if (!normalized) return false;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return false;
  return Math.abs(parsed - expectedValue) <= tolerance;
}

export function buildGrade12Week1Challenge(): WeeklyChallengePack {
  const lesson1Mcq = buildGrade12Lesson1Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'w1-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.5 (SGK Tr.13)',
      stem: 'Số dân của một thị trấn sau $t$ năm kể từ năm 2000 được mô tả bởi hàm số $N(t) = \\frac{25t + 10}{t + 5}$ ($t \\ge 0$), trong đó $N(t)$ tính bằng nghìn người. Xét tính đúng sai của các mệnh đề sau:',
      svgVisualId: 'g12-b1-b15-population',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Dán ảnh minh họa đô thị / thị trấn kế bên nếu muốn tăng trực quan bối cảnh.',
      statements: [
        {
          key: 'a',
          text: 'Vào năm 2000, dân số của thị trấn là $2\\,000$ người.',
          isTrue: true,
          explanation: 'Năm 2000 ứng với $t = 0 \\Rightarrow N(0) = \\frac{10}{5} = 2$ nghìn người ($2\\,000$ người).',
        },
        {
          key: 'b',
          text: 'Vào năm 2015, dân số của thị trấn vượt mức $20\\,000$ người.',
          isTrue: false,
          explanation: 'Năm 2015 ứng với $t = 15 \\Rightarrow N(15) = \\frac{385}{20} = 19{,}25$ nghìn người ($19\\,250$ người $< 20\\,000$).',
        },
        {
          key: 'c',
          text: "Đạo hàm $N'(t) = \\frac{115}{(t + 5)^2} > 0$ với mọi $t \\ge 0$ nên dân số thị trấn luôn tăng theo thời gian.",
          isTrue: true,
          explanation: "Tính đạo hàm: $N'(t) = \\frac{25(t + 5) - (25t + 10)}{(t + 5)^2} = \\frac{115}{(t + 5)^2} > 0$ với mọi $t \\ge 0$.",
        },
        {
          key: 'd',
          text: 'Dân số thị trấn luôn tăng nhưng sẽ không bao giờ vượt quá $25\\,000$ người.',
          isTrue: true,
          explanation: 'Ta có $N(t) = 25 - \\frac{115}{t + 5} < 25$ với mọi $t \\ge 0$ và $\\lim_{t \\to +\\infty} N(t) = 25$.',
        },
      ],
    },
    {
      id: 'w1-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.6 (Hình 1.13 SGK Tr.14)',
      stem: "Cho đồ thị của đạo hàm bậc nhất $y = f'(x)$ của hàm số $f(x)$ như Hình 1.13 (cắt trục hoành tại $x = 0, 2, 4, 6$). Xét các khẳng định sau trên $(0; +\\infty)$:",
      svgVisualId: 'g12-b1-h113-fprime',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.13 không có công thức tường minh — hệ thống đã dựng Bézier chuẩn, bạn có thể Ctrl + V ảnh gốc SGK ngay kế bên để đối chiếu 1:1.',
      statements: [
        {
          key: 'a',
          text: 'Hàm số $f(x)$ đồng biến trên khoảng $(2; 4)$.',
          isTrue: true,
          explanation: "Trên $(2; 4)$, đồ thị $y = f'(x)$ nằm hoàn toàn phía trên trục $Ox$ ($f'(x) > 0$) nên $f(x)$ đồng biến.",
        },
        {
          key: 'b',
          text: 'Hàm số $f(x)$ đồng biến trên khoảng $(1; 3)$.',
          isTrue: false,
          explanation: "Bẫy hay nhầm: trên $(1; 3)$ đồ thị $f'(x)$ đi lên nhưng trên $(1; 2)$ giá trị $f'(x) < 0$ nên $f(x)$ nghịch biến trên $(1; 2)$.",
        },
        {
          key: 'c',
          text: 'Hàm số $f(x)$ đạt cực đại tại $x = 4$.',
          isTrue: true,
          explanation: "Qua $x = 4$, $f'(x)$ đổi dấu từ dương ($+$) sang âm ($-$) nên $x = 4$ là điểm cực đại của $f(x)$.",
        },
        {
          key: 'd',
          text: 'Trên $(0; +\\infty)$, hàm số $f(x)$ có đúng $2$ điểm cực tiểu là $x = 2$ và $x = 6$.',
          isTrue: true,
          explanation: "Tại $x = 2$ và $x = 6$, đồ thị $f'(x)$ cắt trục $Ox$ từ dưới lên trên (đổi dấu $-$ sang $+$) nên là $2$ điểm cực tiểu.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'w1-sa-1',
      label: 'Câu 1 · Bài 1.5a (SGK Tr.13)',
      prompt: 'Với mô hình dân số $N(t) = \\frac{25t + 10}{t + 5}$ ($t \\ge 0$, nghìn người, tính từ năm 2000), hãy tính số dân của thị trấn vào năm 2015 (đơn vị: nghìn người, viết số thập phân).',
      expectedValue: 19.25,
      tolerance: 0.01,
      displayAnswer: '19,25',
      unit: 'nghìn người',
      explanation: 'Thay $t = 2015 - 2000 = 15$ vào công thức: $N(15) = \\frac{25 \\cdot 15 + 10}{15 + 5} = \\frac{385}{20} = 19{,}25$ nghìn người.',
    },
    {
      id: 'w1-sa-2',
      label: 'Câu 2 · Bài 1.7a (SGK Tr.14)',
      prompt: 'Tính tổng giá trị cực đại và giá trị cực tiểu của hàm số $y = 2x^3 - 9x^2 + 12x - 5$.',
      expectedValue: -1,
      tolerance: 0.01,
      displayAnswer: '-1',
      explanation: 'Hàm đạt cực đại tại $x = 1$ ($y_{\\text{CĐ}} = 0$) và cực tiểu tại $x = 2$ ($y_{\\text{CT}} = -1$). Tổng $y_{\\text{CĐ}} + y_{\\text{CT}} = 0 + (-1) = -1$.',
    },
    {
      id: 'w1-sa-3',
      label: 'Câu 3 · Bài 1.7b (SGK Tr.14)',
      prompt: 'Tính hiệu giữa giá trị cực đại và giá trị cực tiểu ($y_{\\text{CĐ}} - y_{\\text{CT}}$) của hàm số $y = x^4 - 4x^2 + 2$.',
      expectedValue: 4,
      tolerance: 0.01,
      displayAnswer: '4',
      explanation: 'Hàm số đạt cực đại tại $x = 0$ ($y_{\\text{CĐ}} = 2$) và cực tiểu tại $x = \\pm\\sqrt{2}$ ($y_{\\text{CT}} = -2$). Suy ra $y_{\\text{CĐ}} - y_{\\text{CT}} = 2 - (-2) = 4$.',
    },
    {
      id: 'w1-sa-4',
      label: 'Câu 4 · Bài 1.9 (SGK Tr.14)',
      prompt: 'Doanh số sản phẩm mới mô hình hóa bởi $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$, năm). Sau bao nhiêu năm kể từ lúc phát hành thì tốc độ bán hàng $f\'(t)$ đạt giá trị lớn nhất? (Làm tròn đến hàng phần trăm).',
      expectedValue: 1.61,
      tolerance: 0.02,
      displayAnswer: '1,61',
      unit: 'năm',
      explanation: "Tốc độ bán hàng đạt cực đại khi $f''(t) = 0 \\Leftrightarrow 5e^{-t} = 1 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ năm.",
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-1',
      code: 'Bài 1.1',
      sourceRef: 'SGK Tr.13',
      title: 'Tìm các khoảng đồng biến, nghịch biến từ đồ thị (Hình 1.11 & 1.12)',
      level: 'NB',
      promptLines: [
        'Tìm các khoảng đồng biến, khoảng nghịch biến của các hàm số có đồ thị như sau:',
        'a) Đồ thị hàm số $y = x^3 - \\frac{3}{2}x^2$ (Hình 1.11).',
        'b) Đồ thị hàm số $y = \\sqrt[3]{(x^2 - 4)^2}$ (Hình 1.12).',
      ],
      hints: [
        'Quan sát đồ thị từ trái sang phải: nhánh đi lên ứng với khoảng đồng biến, nhánh đi xuống ứng với khoảng nghịch biến.',
        'Luôn kết luận khoảng đơn điệu theo trục hoành $Ox$ (giá trị của $x$), không đọc theo trục tung $Oy$.',
      ],
      solutionLines: [
        '1. Câu a) Quan sát Hình 1.11 (đổi chiều tại $x = 0$ và $x = 1$):',
        '- Đồ thị đi lên trên các khoảng $(-\\infty; 0)$ và $(1; +\\infty)$ $\\Rightarrow$ hàm số đồng biến trên $(-\\infty; 0)$ và $(1; +\\infty)$.',
        '- Đồ thị đi xuống trên khoảng $(0; 1)$ $\\Rightarrow$ hàm số nghịch biến trên $(0; 1)$.',
        '2. Câu b) Quan sát Hình 1.12 (đổi chiều tại $x = -2$, $x = 0$ và $x = 2$):',
        '- Hàm số nghịch biến trên các khoảng $(-\\infty; -2)$ và $(0; 2)$.',
        '- Hàm số đồng biến trên các khoảng $(-2; 0)$ và $(2; +\\infty)$.',
      ],
      promptSvgVisualIds: ['g12-b1-h111-112-bt11'],
      svgVisualIds: ['g12-b1-h111-112-bt11'],
    },
    {
      id: 'essay-1-2',
      code: 'Bài 1.2',
      sourceRef: 'SGK Tr.13',
      title: 'Xét sự đồng biến, nghịch biến của hai hàm số bậc ba',
      level: 'TH',
      promptLines: [
        'Xét sự đồng biến, nghịch biến của các hàm số sau:',
        'a) $y = \\frac{1}{3}x^3 - 2x^2 + 3x + 1$;',
        'b) $y = -x^3 + 2x^2 - 5x + 3$.',
      ],
      hints: [
        'Câu a): Tính $y\' = x^2 - 4x + 3$, tìm hai nghiệm $x = 1$ và $x = 3$ rồi lập bảng biến thiên.',
        'Câu b): Tính biệt thức $\\Delta\'$ của tam thức bậc hai $y\' = -3x^2 + 4x - 5$ để xét dấu trên toàn bộ $\\mathbb{R}$.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{1}{3}x^3 - 2x^2 + 3x + 1$:',
        '- Tập xác định: $D = \\mathbb{R}$.',
        "- Đạo hàm: $y' = x^2 - 4x + 3$; giải $y' = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$.",
        '- Giá trị: $y(1) = \\frac{7}{3}$, $y(3) = 1$. Từ bảng biến thiên suy ra hàm số đồng biến trên $(-\\infty; 1)$ và $(3; +\\infty)$; nghịch biến trên $(1; 3)$.',
        '2. Câu b) $y = -x^3 + 2x^2 - 5x + 3$:',
        '- Tập xác định: $D = \\mathbb{R}$.',
        "- Đạo hàm: $y' = -3x^2 + 4x - 5$. Có $\\Delta' = 2^2 - (-3)(-5) = -11 < 0$ và hệ số $a = -3 < 0$.",
        "- Suy ra $y' < 0$ với mọi $x \\in \\mathbb{R}$. Vậy hàm số nghịch biến trên $\\mathbb{R}$.",
      ],
      svgVisualIds: ['g12-b1-bbt-12a'],
    },
    {
      id: 'essay-1-3',
      code: 'Bài 1.3',
      sourceRef: 'SGK Tr.13',
      title: 'Tìm các khoảng đơn điệu của hàm phân thức hữu tỉ',
      level: 'TH',
      promptLines: [
        'Tìm các khoảng đơn điệu của các hàm số sau:',
        'a) $y = \\frac{2x - 1}{x + 2}$;',
        'b) $y = \\frac{x^2 + x + 4}{x - 3}$.',
      ],
      hints: [
        'Chú ý tìm đúng tập xác định loại điểm làm mẫu bằng $0$ ($x \\neq -2$ ở câu a và $x \\neq 3$ ở câu b).',
        'Tuyệt đối không dùng dấu hợp $\\cup$ khi kết luận các khoảng đồng biến hoặc nghịch biến bị ngắt qua tiệm cận đứng.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{2x - 1}{x + 2}$:',
        '- Tập xác định: $D = \\mathbb{R} \\setminus \\{-2\\}$.',
        "- Đạo hàm: $y' = \\frac{2(x + 2) - (2x - 1)}{(x + 2)^2} = \\frac{5}{(x + 2)^2} > 0$ với mọi $x \\neq -2$.",
        '- Kết luận: Hàm số đồng biến trên các khoảng $(-\\infty; -2)$ và $(-2; +\\infty)$.',
        '2. Câu b) $y = \\frac{x^2 + x + 4}{x - 3}$:',
        '- Tập xác định: $D = \\mathbb{R} \\setminus \\{3\\}$.',
        "- Đạo hàm: $y' = \\frac{(2x + 1)(x - 3) - (x^2 + x + 4)}{(x - 3)^2} = \\frac{x^2 - 6x - 7}{(x - 3)^2}$.",
        "- Giải $y' = 0 \\Leftrightarrow x = -1$ ($y = -1$) hoặc $x = 7$ ($y = 15$).",
        '- Kết luận: Hàm số đồng biến trên $(-\\infty; -1)$ và $(7; +\\infty)$; nghịch biến trên $(-1; 3)$ và $(3; 7)$.',
      ],
      svgVisualIds: ['g12-b1-bbt-13a', 'g12-b1-bbt-13b'],
    },
    {
      id: 'essay-1-4',
      code: 'Bài 1.4',
      sourceRef: 'SGK Tr.13',
      title: 'Xét chiều biến thiên của hàm chứa căn và hàm phân thức bậc 1/2',
      level: 'TH',
      promptLines: [
        'Xét chiều biến thiên của các hàm số sau:',
        'a) $y = \\sqrt{4 - x^2}$;',
        'b) $y = \\frac{x}{x^2 + 1}$.',
      ],
      hints: [
        'Câu a): Tập xác định là đoạn $[-2; 2]$; áp dụng công thức $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$ trên khoảng $(-2; 2)$.',
        'Câu b): Mẫu số $x^2 + 1 > 0$ với mọi $x \\in \\mathbb{R}$; xét dấu tử số $1 - x^2$ của đạo hàm.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\sqrt{4 - x^2}$:',
        '- Điều kiện: $4 - x^2 \\ge 0 \\Leftrightarrow -2 \\le x \\le 2$. Tập xác định $D = [-2; 2]$.',
        "- Với $x \\in (-2; 2)$, ta có $y' = \\frac{-x}{\\sqrt{4 - x^2}}$; giải $y' = 0 \\Leftrightarrow x = 0$ ($y(0) = 2$).",
        '- Kết luận: Hàm số đồng biến trên $(-2; 0)$ và nghịch biến trên $(0; 2)$.',
        '2. Câu b) $y = \\frac{x}{x^2 + 1}$:',
        '- Tập xác định: $D = \\mathbb{R}$.',
        "- Đạo hàm: $y' = \\frac{(x^2 + 1) - 2x^2}{(x^2 + 1)^2} = \\frac{1 - x^2}{(x^2 + 1)^2}$; giải $y' = 0 \\Leftrightarrow x = -1$ ($y = -\\frac{1}{2}$) hoặc $x = 1$ ($y = \\frac{1}{2}$).",
        '- Kết luận: Hàm số đồng biến trên $(-1; 1)$; nghịch biến trên $(-\\infty; -1)$ và $(1; +\\infty)$.',
      ],
      svgVisualIds: ['g12-b1-14a-semi', 'g12-b1-bbt-14b'],
    },
    {
      id: 'essay-1-5',
      code: 'Bài 1.5',
      sourceRef: 'SGK Tr.13',
      title: 'Bài toán thực tế: Phân tích xu hướng và ngưỡng giới hạn dân số thị trấn',
      level: 'VD',
      promptLines: [
        'Giả sử số dân của một thị trấn sau $t$ năm kể từ năm 2000 được mô tả bởi hàm số $N(t) = \\frac{25t + 10}{t + 5}$ ($t \\ge 0$), tính bằng nghìn người.',
        'a) Tính số dân của thị trấn đó vào các năm 2000 và 2015.',
        "b) Tính đạo hàm $N'(t)$ và $\\lim_{t \\to +\\infty} N(t)$. Từ đó giải thích tại sao số dân của thị trấn luôn tăng nhưng sẽ không vượt quá một ngưỡng nào đó.",
      ],
      hints: [
        'Năm 2000 ứng với $t = 0$, năm 2015 ứng với $t = 15$.',
        'Để chứng minh không vượt quá ngưỡng $25$, tách $N(t) = 25 - \\frac{115}{t + 5}$ hoặc kết hợp tính đồng biến với $\\lim_{t \\to +\\infty} N(t) = 25$.',
      ],
      solutionLines: [
        '1. Câu a) Số dân năm 2000 ($t = 0$): $N(0) = \\frac{10}{5} = 2$ nghìn người ($2\\,000$ người).',
        '- Số dân năm 2015 ($t = 15$): $N(15) = \\frac{25 \\cdot 15 + 10}{15 + 5} = \\frac{385}{20} = 19{,}25$ nghìn người ($19\\,250$ người).',
        "2. Câu b) Đạo hàm: $N'(t) = \\frac{25(t + 5) - (25t + 10)}{(t + 5)^2} = \\frac{115}{(t + 5)^2} > 0$ với mọi $t \\ge 0$ $\\Rightarrow$ hàm $N(t)$ luôn đồng biến nên dân số thị trấn luôn tăng.",
        '3. Giới hạn: $\\lim_{t \\to +\\infty} N(t) = \\lim_{t \\to +\\infty} \\frac{25 + 10/t}{1 + 5/t} = 25$.',
        '4. Vì $N(t)$ đồng biến trên $[0; +\\infty)$ và tiến dần tới $25$ (hơn nữa $N(t) = 25 - \\frac{115}{t + 5} < 25$), nên số dân luôn tăng nhưng không bao giờ vượt quá ngưỡng $25\\,000$ người.',
      ],
      svgVisualIds: ['g12-b1-b15-population'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị dân số N(t) đã vẽ tự động bên dưới; bạn có thể Ctrl + V thêm ảnh minh họa đô thị / thị trấn kế bên nếu muốn.',
    },
    {
      id: 'essay-1-6',
      code: 'Bài 1.6',
      sourceRef: 'SGK Tr.14',
      title: "Đọc khoảng đồng biến và cực trị từ đồ thị đạo hàm y = f'(x) (Hình 1.13)",
      level: 'VD',
      promptLines: [
        "Đồ thị của đạo hàm bậc nhất $y = f'(x)$ của hàm số $f(x)$ được cho trong Hình 1.13.",
        'a) Hàm số $f(x)$ đồng biến trên những khoảng nào? Giải thích.',
        'b) Tại giá trị nào của $x$ thì $f(x)$ có cực đại hoặc cực tiểu? Giải thích.',
      ],
      hints: [
        "Đây là đồ thị của $f'(x)$, KHÔNG phải $f(x)$: chỉ xét vị trí nằm trên trục $Ox$ ($f'(x) > 0$) hay dưới trục $Ox$ ($f'(x) < 0$).",
        "Điểm cực đại là giao điểm cắt trục $Ox$ từ trên xuống dưới ($+$ sang $-$); điểm cực tiểu cắt từ dưới lên trên ($-$ sang $+$).",
      ],
      solutionLines: [
        "1. Câu a) Từ Hình 1.13, trên $(0; +\\infty)$ đồ thị $y = f'(x)$ nằm phía trên trục hoành $Ox$ (tức $f'(x) > 0$) trên các khoảng $(2; 4)$ và $(6; +\\infty)$.",
        '- Do đó hàm số $f(x)$ đồng biến trên các khoảng $(2; 4)$ và $(6; +\\infty)$.',
        "2. Câu b) Các điểm tại đó $f'(x) = 0$ và đổi dấu trên $(0; +\\infty)$ là $x = 2$, $x = 4$, $x = 6$:",
        "- Qua $x = 4$: $f'(x)$ đổi dấu từ $+$ sang $-$ $\\Rightarrow$ hàm số $f(x)$ đạt cực đại tại $x = 4$.",
        "- Qua $x = 2$ và $x = 6$: $f'(x)$ đổi dấu từ $-$ sang $+$ $\\Rightarrow$ hàm số $f(x)$ đạt cực tiểu tại $x = 2$ và $x = 6$.",
      ],
      promptSvgVisualIds: ['g12-b1-h113-graph-only'],
      svgVisualIds: ['g12-b1-h113-bbt-only'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.13 SGK là đồ thị phác thảo tự do (không có công thức) — hệ thống đã tái dựng Bézier sát 99% bên dưới, bạn có thể nhấn Ctrl + V để dán thêm ảnh chụp gốc Hình 1.13 kế bên nếu cần.',
    },
    {
      id: 'essay-1-7',
      code: 'Bài 1.7',
      sourceRef: 'SGK Tr.14',
      title: 'Tìm cực trị của 4 dạng hàm số (bậc 3, trùng phương, phân thức, căn thức)',
      level: 'VD',
      promptLines: [
        'Tìm cực trị của các hàm số sau:',
        'a) $y = 2x^3 - 9x^2 + 12x - 5$;',
        'b) $y = x^4 - 4x^2 + 2$;',
        'c) $y = \\frac{x^2 - 2x + 3}{x - 1}$;',
        'd) $y = \\sqrt{4x - 2x^2}$.',
      ],
      hints: [
        'Thực hiện đủ 4 bước: Tập xác định → Tính $y\'$ và tìm điểm tới hạn → Lập bảng biến thiên → Kết luận cả điểm cực trị lẫn giá trị cực trị.',
        'Câu c): tử số $y\'$ là $x^2 - 2x - 1 = 0$ có hai nghiệm vô tỉ $x = 1 \\pm \\sqrt{2}$.',
      ],
      solutionLines: [
        "1. Câu a) $y = 2x^3 - 9x^2 + 12x - 5$ (TXĐ $\\mathbb{R}$): $y' = 6x^2 - 18x + 12 = 0 \\Leftrightarrow x = 1$ hoặc $x = 2$. Đạt CĐ tại $x = 1$ ($y_{\\text{CĐ}} = 0$); đạt CT tại $x = 2$ ($y_{\\text{CT}} = -1$).",
        "2. Câu b) $y = x^4 - 4x^2 + 2$ (TXĐ $\\mathbb{R}$): $y' = 4x^3 - 8x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\pm\\sqrt{2}$. Đạt CĐ tại $x = 0$ ($y_{\\text{CĐ}} = 2$); đạt CT tại $x = -\\sqrt{2}$ và $x = \\sqrt{2}$ ($y_{\\text{CT}} = -2$).",
        "3. Câu c) $y = \\frac{x^2 - 2x + 3}{x - 1}$ (TXĐ $\\mathbb{R} \\setminus \\{1\\}$): $y' = \\frac{x^2 - 2x - 1}{(x - 1)^2} = 0 \\Leftrightarrow x = 1 - \\sqrt{2}$ hoặc $x = 1 + \\sqrt{2}$. Đạt CĐ tại $x = 1 - \\sqrt{2}$ ($y_{\\text{CĐ}} = -2\\sqrt{2}$); đạt CT tại $x = 1 + \\sqrt{2}$ ($y_{\\text{CT}} = 2\\sqrt{2}$).",
        "4. Câu d) $y = \\sqrt{4x - 2x^2}$ (TXĐ $[0; 2]$): với $x \\in (0; 2)$, $y' = \\frac{2 - 2x}{\\sqrt{4x - 2x^2}} = 0 \\Leftrightarrow x = 1$. Đạo hàm đổi dấu $+$ sang $-$ qua $x = 1$ nên đạt CĐ tại $x = 1$ ($y_{\\text{CĐ}} = \\sqrt{2}$), không có cực tiểu.",
      ],
      svgVisualIds: ['g12-b1-bbt-17a', 'g12-b1-bbt-17b', 'g12-b1-bbt-17c', 'g12-b1-bbt-17d'],
    },
    {
      id: 'essay-1-8',
      code: 'Bài 1.8',
      sourceRef: 'SGK Tr.14',
      title: 'Chứng minh y = |x| không có đạo hàm tại x = 0 nhưng vẫn đạt cực tiểu',
      level: 'VD',
      promptLines: [
        'Cho hàm số $y = f(x) = |x|$.',
        'a) Tính các giới hạn $\\lim_{x \\to 0^+} \\frac{f(x) - f(0)}{x - 0}$ và $\\lim_{x \\to 0^-} \\frac{f(x) - f(0)}{x - 0}$. Từ đó suy ra hàm số không có đạo hàm tại $x = 0$.',
        'b) Sử dụng định nghĩa, chứng minh hàm số có cực tiểu tại $x = 0$ (xem Hình 1.4).',
      ],
      hints: [
        'Khi $x \\to 0^+$ thì $x > 0 \\Rightarrow |x| = x$; khi $x \\to 0^-$ thì $x < 0 \\Rightarrow |x| = -x$.',
        'Để chứng minh cực tiểu theo định nghĩa, chỉ cần chỉ ra tồn tại $h > 0$ (ví dụ $h = 1$) sao cho $f(x) > f(0)$ với mọi $x \\in (-h; h), x \\neq 0$.',
      ],
      solutionLines: [
        '1. Câu a) Tính hai giới hạn một bên tại $x = 0$ (với $f(0) = 0$):',
        '- $\\lim_{x \\to 0^+} \\frac{f(x) - f(0)}{x - 0} = \\lim_{x \\to 0^+} \\frac{x}{x} = 1$.',
        '- $\\lim_{x \\to 0^-} \\frac{f(x) - f(0)}{x - 0} = \\lim_{x \\to 0^-} \\frac{-x}{x} = -1$.',
        '- Vì hai giới hạn một bên khác nhau ($1 \\neq -1$), không tồn tại $\\lim_{x \\to 0} \\frac{f(x) - f(0)}{x - 0}$, nên hàm số không có đạo hàm tại $x = 0$.',
        '2. Câu b) Hàm số $f(x) = |x|$ xác định và liên tục trên $\\mathbb{R}$.',
        '- Chọn $h = 1 > 0$. Với mọi $x \\in (-1; 1)$ và $x \\neq 0$, ta luôn có $f(x) = |x| > 0 = f(0)$.',
        '- Theo định nghĩa cực trị, hàm số đạt cực tiểu tại $x = 0$ với giá trị cực tiểu $f(0) = 0$.',
      ],
      promptSvgVisualIds: ['g12-b1-h14-abs'],
      svgVisualIds: ['g12-b1-h14-abs'],
    },
    {
      id: 'essay-1-9',
      code: 'Bài 1.9',
      sourceRef: 'SGK Tr.14',
      title: 'Mô hình Logistic: Tìm thời điểm tốc độ bán hàng đạt cực đại',
      level: 'VDC',
      promptLines: [
        'Giả sử doanh số (tính bằng số sản phẩm) của một sản phẩm mới tuân theo quy luật logistic được mô hình hóa bởi hàm số $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$), trong đó $t$ tính bằng năm kể từ khi phát hành.',
        "Khi đó, đạo hàm $f'(t)$ biểu thị tốc độ bán hàng. Hỏi sau khi phát hành bao nhiêu năm thì tốc độ bán hàng là lớn nhất?",
      ],
      hints: [
        "Đừng nhầm tối đa hóa $f(t)$ với tối đa hóa tốc độ bán hàng $v(t) = f'(t)$: ta cần tìm cực đại của hàm $v(t)$ bằng cách tính $v'(t) = f''(t)$.",
        "Đặt $u = e^{-t} > 0$ để giải phương trình $v'(t) = 0$ nhanh hơn: thu được $5e^{-t} - 1 = 0$.",
      ],
      solutionLines: [
        "1. Tính hàm tốc độ bán hàng trên $[0; +\\infty)$: $v(t) = f'(t) = \\frac{-5000 \\cdot (-5e^{-t})}{(1 + 5e^{-t})^2} = \\frac{25000 e^{-t}}{(1 + 5e^{-t})^2}$.",
        "2. Tính đạo hàm $v'(t) = f''(t)$:",
        "- $v'(t) = 25000 \\cdot \\frac{-e^{-t}(1 + 5e^{-t})^2 - e^{-t} \\cdot 2(1 + 5e^{-t})(-5e^{-t})}{(1 + 5e^{-t})^4} = \\frac{25000 e^{-t}(5e^{-t} - 1)}{(1 + 5e^{-t})^3}$.",
        "3. Giải $v'(t) = 0 \\Leftrightarrow 5e^{-t} - 1 = 0 \\Leftrightarrow e^t = 5 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ (năm, thỏa mãn $t \\ge 0$).",
        "4. Xét dấu $v'(t)$ trên $[0; +\\infty)$: $v'(t) > 0$ trên $[0; \\ln 5)$ và $v'(t) < 0$ trên $(\\ln 5; +\\infty)$.",
        '5. Kết luận: Tốc độ bán hàng đạt giá trị lớn nhất sau $t = \\ln 5 \\approx 1{,}61$ năm (đạt $1\\,250$ sản phẩm/năm).',
      ],
      svgVisualIds: ['g12-b1-b19-logistic'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị tốc độ bán hàng Logistic đã vẽ trực tiếp bằng SVG bên dưới; bạn có thể Ctrl + V ảnh minh họa sản phẩm / thị trường kế bên.',
    },
  ];

  return {
    id: 'g12-week-1',
    gradeCode: '12',
    weekNumber: 1,
    title: 'Thử thách Tuần 1 — Lớp 12: Tính đơn điệu & Cực trị của hàm số',
    subtitle: 'Khai thác trọn bộ Bài tập cuối Bài 1 (SGK Tr.13–14: Bài 1.1 → 1.9) theo đủ 4 định dạng: Trắc nghiệm · Đúng/Sai · Trả lời ngắn · Tự luận.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 1 (Chương I — Toán 12 KNTT)',
    mcqQuestions: lesson1Mcq,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
