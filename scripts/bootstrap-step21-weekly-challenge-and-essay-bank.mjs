import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

function readClean(relPath) {
    return fs.readFileSync(path.join(ROOT, relPath), 'utf8').replace(/\r\n/g, '\n');
}

// ============================================================================
// 1. ADD MISSING SVG PLOTS & VARIATION TABLES FOR BAI 1.2 -> 1.7
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes("case 'g12-b1-bbt-12a':")) {
        const extraCases = String.raw`    case 'g12-b1-bbt-12a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.2a · y = (1/3)x³ - 2x² + 3x + 1',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1', dyMark: '0', yTop: '7/3' },
              { xLabel: '3', dyMark: '0', yBottom: '1' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-13a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.3a · y = (2x - 1) / (x + 2)',
            points: [
              { xLabel: '-∞', yBottom: '2' },
              { xLabel: '-2', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-∞' },
              { xLabel: '+∞', yTop: '2' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-13b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.3b · y = (x² + x + 4) / (x - 3)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '-1', dyMark: '0', yTop: '-1' },
              { xLabel: '3', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '7', dyMark: '0', yBottom: '15' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-14a-semi':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.4a · Đồ thị nửa đường tròn y = √(4 - x²) trên [-2; 2]',
              xMin: -2.8,
              xMax: 2.8,
              yMin: -0.5,
              yMax: 2.6,
              fn: (x) => (Math.abs(x) <= 2 ? Math.sqrt(Math.max(0, 4 - x * x)) : null),
              xTicks: [-2, -1, 0, 1, 2],
              yTicks: [1, 2],
              keyPoints: [
                { x: -2, y: 0, label: '(-2; 0)', dx: -24, dy: -8 },
                { x: 0, y: 2, label: 'CĐ(0; 2)', dx: 8, dy: -6 },
                { x: 2, y: 0, label: '(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.4a · y = √(4 - x²)',
              points: [
                { xLabel: '-2', dyMark: '||', yBottom: '0' },
                { xLabel: '0', dyMark: '0', yTop: '2' },
                { xLabel: '2', dyMark: '||', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b1-bbt-14b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.4b · y = x / (x² + 1)',
            points: [
              { xLabel: '-∞', yTop: '0' },
              { xLabel: '-1', dyMark: '0', yBottom: '-1/2' },
              { xLabel: '1', dyMark: '0', yTop: '1/2' },
              { xLabel: '+∞', yBottom: '0' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-17a':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7a · y = 2x³ - 9x² + 12x - 5',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1', dyMark: '0', yTop: '0' },
              { xLabel: '2', dyMark: '0', yBottom: '-1' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-17b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7b · y = x⁴ - 4x² + 2',
            points: [
              { xLabel: '-∞', yTop: '+∞' },
              { xLabel: '-√2', dyMark: '0', yBottom: '-2' },
              { xLabel: '0', dyMark: '0', yTop: '2' },
              { xLabel: '√2', dyMark: '0', yBottom: '-2' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-17c':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7c · y = (x² - 2x + 3) / (x - 1)',
            points: [
              { xLabel: '-∞', yBottom: '-∞' },
              { xLabel: '1-√2', dyMark: '0', yTop: '-2√2' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
              { xLabel: '1+√2', dyMark: '0', yBottom: '2√2' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b1-bbt-17d':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.7d · y = √(4x - 2x²) trên [0; 2]',
            points: [
              { xLabel: '0', dyMark: '||', yBottom: '0' },
              { xLabel: '1', dyMark: '0', yTop: '√2' },
              { xLabel: '2', dyMark: '||', yBottom: '0' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    default:`;

        src = src.replace('    default:', extraCases);
        writeFile(rel, src);
    } else {
        console.log('[OK] MathSvgVisuals.tsx da co du BBT 1.2 -> 1.7');
    }
}

// ============================================================================
// 2. COMPLETE WEEKLY CHALLENGE & ESSAY BANK MODULE FOR GRADE 12 WEEK 1 (BAI 1)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-week1-challenge.ts',
    String.raw`import type { PracticeItem } from './learning-path-engine';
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
      svgVisualIds: ['g12-b1-h113-fprime'],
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
`
);

// ============================================================================
// 3. FOCUSED WEEKLY CHALLENGE ARENA COMPONENT (4 TABS + SINGLE-ESSAY VIEW + CTRL+V)
// ============================================================================
writeFile(
    'src/components/lyceum/WeeklyChallengeArena.tsx',
    String.raw`'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Lightbulb,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  isShortAnswerCorrect,
  type WeeklyChallengePack,
} from '@/modules/knowledge-tree/grade12-week1-challenge';
import { MathLatexView } from '@/components/math/MathLatexView';
import { MythosFormattedMath } from '@/components/math/MythosFormattedMath';
import {
  GreekLaurelIcon,
  GreekScrollIcon,
  GreekTempleIcon,
  GreekTorchIcon,
  MathSvgVisual,
} from '@/components/math/MathSvgVisuals';

type ArenaTab = 'essay' | 'mcq' | 'tf' | 'sa';

const IMAGE_STORE_KEY = 'aurelia_weekly_challenge_images_v1';
const DRAFT_STORE_KEY = 'aurelia_weekly_challenge_drafts_v1';

interface Props {
  pack: WeeklyChallengePack;
  initialTab?: ArenaTab;
  onBackToLesson: () => void;
}

export function WeeklyChallengeArena({
  pack,
  initialTab = 'essay',
  onBackToLesson,
}: Props) {
  const [activeTab, setActiveTab] = useState<ArenaTab>(initialTab);
  const [selectedEssayIdx, setSelectedEssayIdx] = useState<number>(0);

  // Interactive states for MCQ / TF / SA
  const [mcqSelected, setMcqSelected] = useState<Record<string, number>>({});
  const [mcqChecked, setMcqChecked] = useState<Record<string, boolean>>({});
  const [tfAnswers, setTfAnswers] = useState<Record<string, boolean>>({});
  const [tfChecked, setTfChecked] = useState<Record<string, boolean>>({});
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Essay states (hints, solutions, drafts, Ctrl+V images)
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});
  const [showSolutions, setShowSolutions] = useState<Record<string, boolean>>({});
  const [essayDrafts, setEssayDrafts] = useState<Record<string, string>>({});
  const [attachedImages, setAttachedImages] = useState<Record<string, string>>({});
  const [pasteNotice, setPasteNotice] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const activeAttachTargetRef = useRef<string>('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawImgs = window.localStorage.getItem(IMAGE_STORE_KEY);
        if (rawImgs) setAttachedImages(JSON.parse(rawImgs) as Record<string, string>);
        const rawDrafts = window.localStorage.getItem(DRAFT_STORE_KEY);
        if (rawDrafts) setEssayDrafts(JSON.parse(rawDrafts) as Record<string, string>);
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const saveImageForKey = (key: string, dataUrl: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev, [key]: dataUrl };
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
    setPasteNotice('Đã lưu ảnh đính kèm (Ctrl + V) ngay kế bên bài tập.');
  };

  const removeImageForKey = (key: string) => {
    setAttachedImages((prev) => {
      const next = { ...prev };
      delete next[key];
      try {
        window.localStorage.setItem(IMAGE_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const saveDraftForKey = (key: string, value: string) => {
    setEssayDrafts((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(DRAFT_STORE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handlePasteIntoKey = (
    e: React.ClipboardEvent<HTMLElement>,
    targetKey: string
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              saveImageForKey(targetKey, reader.result);
            }
          };
          reader.readAsDataURL(file);
        }
        break;
      }
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetKey = activeAttachTargetRef.current;
    if (!file || !targetKey) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        saveImageForKey(targetKey, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const safeEssayIdx = Math.min(selectedEssayIdx, Math.max(0, pack.essayExercises.length - 1));
  const currentEssay = pack.essayExercises[safeEssayIdx];

  return (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* Arena Header */}
      <div className="space-y-3 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[#E6C24A]/20 px-2 py-0.5 text-[11px] font-bold text-[#E6C24A]">
                <Trophy className="h-3 w-3" />
                <span>Lớp {pack.gradeCode} · Tuần {pack.weekNumber}</span>
              </span>
              <span className="rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8]">
                {pack.durationMinutes} phút · {pack.linkedLessonLabel}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg font-bold text-white">{pack.title}</h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">{pack.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onBackToLesson}
            className="rounded-lg border border-[#2E4161] bg-[#0B1320] px-3 py-1.5 text-xs font-semibold text-[#E6C24A] hover:border-[#E6C24A]"
          >
            Quay lại Bài học
          </button>
        </div>

        {/* Focused 4-Tab Format Selector */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setActiveTab('essay')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
              (activeTab === 'essay'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekScrollIcon className="h-4 w-4 shrink-0" />
            <span>Tự luận ({pack.essayExercises.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mcq')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
              (activeTab === 'mcq'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekLaurelIcon className="h-4 w-4 shrink-0" />
            <span>Trắc nghiệm ({pack.mcqQuestions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tf')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
              (activeTab === 'tf'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTempleIcon className="h-4 w-4 shrink-0" />
            <span>Đúng / Sai ({pack.trueFalseQuestions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('sa')}
            className={
              'flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
              (activeTab === 'sa'
                ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                : 'border-[#24324A] bg-[#0B1320]/80 text-[#F1ECE1] hover:border-[#E6C24A]/60')
            }
          >
            <GreekTorchIcon className="h-4 w-4 shrink-0" />
            <span>Trả lời ngắn ({pack.shortAnswerQuestions.length})</span>
          </button>
        </div>
      </div>

      {pasteNotice && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/30 px-3.5 py-2 text-xs text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{pasteNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setPasteNotice('')}
            className="text-[11px] text-emerald-300/80 hover:text-white"
          >
            Đóng
          </button>
        </div>
      )}

      {/* TAB 1: TỰ LUẬN CHUYÊN SÂU (BÀI 1.1 -> 1.9, TẬP TRUNG 1 BÀI MỖI LẦN) */}
      {activeTab === 'essay' && currentEssay && (
        <div
          className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-5"
          onPaste={(e) => handlePasteIntoKey(e, currentEssay.id)}
        >
          {/* Quick Pill Selector for Bài 1.1 -> 1.9 */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[#24324A] pb-3">
            {pack.essayExercises.map((ex, idx) => {
              const isCur = idx === safeEssayIdx;
              const hasImg = Boolean(attachedImages[ex.id]);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedEssayIdx(idx)}
                  className={
                    'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ' +
                    (isCur
                      ? 'border-[#E6C24A] bg-[#E6C24A] text-[#0B1320]'
                      : 'border-[#24324A] bg-[#0B1320] text-[#F1ECE1]/85 hover:border-[#E6C24A]/60')
                  }
                >
                  <span>{ex.code}</span>
                  {ex.needsCtrlVImage && !hasImg && (
                    <span
                      title="Gợi ý dán hình Ctrl+V"
                      className="h-1.5 w-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Focused Essay Prompt + Side-by-Side Ctrl+V Image Slot */}
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <div className="space-y-3 rounded-xl border border-sky-400/30 bg-[#0B1320]/90 p-4 xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-sky-400/20 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-300">
                    {currentEssay.code} · {currentEssay.sourceRef}
                  </span>
                  <span className="rounded border border-[#24324A] bg-[#131D2E] px-2 py-0.5 font-mono text-[10px] text-[#E6C24A]">
                    Mức độ: {currentEssay.level}
                  </span>
                </div>
              </div>

              <h3 className="text-sm font-bold text-white">{currentEssay.title}</h3>
              <MythosFormattedMath lines={currentEssay.promptLines} />
            </div>

            {/* Side-by-Side Image Attachment Panel (Ctrl+V or Upload) */}
            <div
              className={
                'flex flex-col justify-between space-y-2.5 rounded-xl border border-dashed p-4 text-xs xl:col-span-5 ' +
                (currentEssay.needsCtrlVImage && !attachedImages[currentEssay.id]
                  ? 'border-[#E6C24A]/70 bg-[#E6C24A]/8'
                  : 'border-[#2E4161] bg-[#0B1320]/70')
              }
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-[#E6C24A]">
                    <ImagePlus className="h-4 w-4 shrink-0" />
                    <span>Hình minh họa / Đề gốc kế bên</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      activeAttachTargetRef.current = currentEssay.id;
                      fileInputRef.current?.click();
                    }}
                    className="rounded-lg border border-[#E6C24A]/50 bg-[#131D2E] px-2.5 py-1 text-[11px] font-semibold text-[#E6C24A] hover:bg-[#1A2740]"
                  >
                    Chọn ảnh
                  </button>
                </div>

                {attachedImages[currentEssay.id] ? (
                  <div className="space-y-2">
                    <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachedImages[currentEssay.id]}
                        alt={currentEssay.code}
                        className="mx-auto max-h-56 rounded object-contain"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeImageForKey(currentEssay.id)}
                      className="text-[11px] text-rose-300 hover:underline"
                    >
                      Gỡ ảnh đính kèm
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] leading-relaxed text-[#CBD5E1]">
                    {currentEssay.ctrlVPromptText ||
                      'Đồ thị / Bảng biến thiên đã được vẽ tự động bằng SVG. Nếu muốn đính kèm ảnh chụp SGK hoặc ảnh vở viết tay, bấm vào khung này rồi nhấn Ctrl + V.'}
                  </p>
                )}
              </div>

              <div className="text-[10px] text-[#94A3B8]">
                Mẹo: Chụp màn hình (Win + Shift + S) rồi nhấn Ctrl + V trực tiếp tại đây.
              </div>
            </div>
          </div>

          {/* Student Essay Scratchpad */}
          <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#0B1320]/80 p-3.5 text-xs">
            <div className="font-semibold text-[#94A3B8]">
              Khung nháp lời giải tự luận của bạn (tự lưu cục bộ trên máy):
            </div>
            <textarea
              rows={3}
              value={essayDrafts[currentEssay.id] || ''}
              onChange={(e) => saveDraftForKey(currentEssay.id, e.target.value)}
              placeholder="Gõ tóm tắt các bước giải, điểm tới hạn, khoảng đồng biến/nghịch biến hoặc kết quả của bạn trước khi mở lời giải..."
              className="w-full rounded-lg border border-[#24324A] bg-[#131D2E] p-2.5 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
            />
          </div>

          {/* Reveal Controls: Hint + Full Solution & SVG */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setShowHints((prev) => ({
                  ...prev,
                  [currentEssay.id]: !prev[currentEssay.id],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/50 bg-[#0B1320] px-3.5 py-2 text-xs font-semibold text-sky-300 hover:bg-sky-950/40"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>
                {showHints[currentEssay.id] ? 'Ẩn gợi ý tư duy' : 'Xem gợi ý tư duy'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setShowSolutions((prev) => ({
                  ...prev,
                  [currentEssay.id]: !prev[currentEssay.id],
                }))
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E6C24A] px-4 py-2 text-xs font-bold text-[#0B1320] hover:brightness-105"
            >
              {showSolutions[currentEssay.id] ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {showSolutions[currentEssay.id]
                  ? 'Ẩn lời giải & Hình SVG'
                  : 'Mở lời giải chi tiết & BBT / Đồ thị SVG'}
              </span>
            </button>
          </div>

          {showHints[currentEssay.id] && (
            <div className="space-y-2 rounded-xl border border-sky-400/35 bg-sky-950/25 p-4">
              <div className="text-xs font-bold text-sky-300">Gợi ý hướng giải</div>
              <MythosFormattedMath lines={currentEssay.hints.map((h) => '- ' + h)} />
            </div>
          )}

          {showSolutions[currentEssay.id] && (
            <div className="space-y-4 rounded-xl border border-emerald-400/35 bg-[#0B1320]/90 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Lời giải chi tiết ({currentEssay.code})</span>
              </div>
              <MythosFormattedMath lines={currentEssay.solutionLines} />

              {(currentEssay.svgVisualIds ?? []).length > 0 && (
                <div className="space-y-3 pt-1">
                  {(currentEssay.svgVisualIds ?? []).map((vid) => (
                    <MathSvgVisual key={vid} visualId={vid} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TRẮC NGHIỆM NHANH */}
      {activeTab === 'mcq' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-5">
          {pack.mcqQuestions.map((q, idx) => {
            const qKey = 'w1-mcq-' + (q.id ?? idx);
            const picked = mcqSelected[qKey];
            const checked = mcqChecked[qKey];
            return (
              <div
                key={qKey}
                className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="text-[11px] font-bold text-[#E6C24A]">
                  {q.label || 'Câu ' + (idx + 1)}
                </div>
                <div className="text-[13px] text-white">
                  <MathLatexView content={q.prompt} compact richMode={false} />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        setMcqSelected((prev) => ({ ...prev, [qKey]: oIdx }))
                      }
                      className={
                        'rounded-lg border px-3 py-2 text-left transition ' +
                        (picked === oIdx
                          ? 'border-[#E6C24A] bg-[#E6C24A]/15 text-white'
                          : 'border-[#24324A] bg-[#131D2E] text-[#F1ECE1]/90 hover:border-[#E6C24A]/50')
                      }
                    >
                      <span className="mr-1.5 font-bold text-[#E6C24A]">
                        {String.fromCharCode(65 + oIdx)}.
                      </span>
                      <span className="inline-block align-middle">
                        <MathLatexView content={opt} compact richMode={false} />
                      </span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={picked === undefined}
                  onClick={() =>
                    setMcqChecked((prev) => ({ ...prev, [qKey]: true }))
                  }
                  className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                >
                  Chấm câu này
                </button>
                {checked && (
                  <div
                    className={
                      'rounded-lg border p-3 text-xs ' +
                      (picked === q.correctIndex
                        ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                        : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                    }
                  >
                    <div className="mb-1 font-bold">
                      {picked === q.correctIndex ? 'Chính xác!' : 'Chưa đúng — lời giải:'}
                    </div>
                    <MathLatexView content={q.explanation} compact richMode={false} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: ĐÚNG / SAI CHUẨN BỘ GD (4 MỆNH ĐỀ / CÂU) */}
      {activeTab === 'tf' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-5">
          {pack.trueFalseQuestions.map((tf) => {
            const isChecked = Boolean(tfChecked[tf.id]);
            return (
              <div
                key={tf.id}
                onPaste={(e) => handlePasteIntoKey(e, tf.id)}
                className="space-y-4 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="text-[11px] font-bold text-[#E6C24A]">{tf.label}</div>
                <div className="text-[13px] text-white">
                  <MathLatexView content={tf.stem} compact richMode={false} />
                </div>

                {tf.svgVisualId && <MathSvgVisual visualId={tf.svgVisualId} />}

                {tf.needsCtrlVImage && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[#E6C24A]/50 bg-[#E6C24A]/8 px-3 py-2 text-[11px] text-[#F1ECE1]/90">
                    <span>{tf.ctrlVPromptText}</span>
                    <button
                      type="button"
                      onClick={() => {
                        activeAttachTargetRef.current = tf.id;
                        fileInputRef.current?.click();
                      }}
                      className="rounded border border-[#E6C24A]/60 bg-[#131D2E] px-2 py-0.5 font-semibold text-[#E6C24A]"
                    >
                      Chọn ảnh
                    </button>
                  </div>
                )}

                {attachedImages[tf.id] && (
                  <div className="overflow-hidden rounded-lg border border-[#24324A] bg-[#08101C] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={attachedImages[tf.id]}
                      alt={tf.label}
                      className="mx-auto max-h-56 rounded object-contain"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  {tf.statements.map((st) => {
                    const sKey = tf.id + ':' + st.key;
                    const chosen = tfAnswers[sKey];
                    const correct = chosen === st.isTrue;
                    return (
                      <div
                        key={sKey}
                        className="space-y-2 rounded-lg border border-[#24324A] bg-[#131D2E] p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0 flex-1 text-[#F1ECE1]">
                            <span className="mr-1.5 font-bold text-[#E6C24A]">{st.key})</span>
                            <span className="inline-block align-top">
                              <MathLatexView content={st.text} compact richMode={false} />
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setTfAnswers((prev) => ({ ...prev, [sKey]: true }))
                              }
                              className={
                                'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                (chosen === true
                                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                  : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
                              }
                            >
                              Đúng
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setTfAnswers((prev) => ({ ...prev, [sKey]: false }))
                              }
                              className={
                                'rounded-md border px-2.5 py-1 text-[11px] font-bold ' +
                                (chosen === false
                                  ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                                  : 'border-[#24324A] bg-[#0B1320] text-[#94A3B8]')
                              }
                            >
                              Sai
                            </button>
                          </div>
                        </div>

                        {isChecked && (
                          <div
                            className={
                              'rounded border px-2.5 py-1.5 text-[11px] ' +
                              (correct
                                ? 'border-emerald-400/40 bg-emerald-950/30 text-emerald-200'
                                : 'border-rose-400/40 bg-rose-950/30 text-rose-200')
                            }
                          >
                            <span className="mr-1.5 font-bold">
                              Đáp án: {st.isTrue ? 'ĐÚNG' : 'SAI'} ·
                            </span>
                            <span className="inline-block align-middle">
                              <MathLatexView content={st.explanation} compact richMode={false} />
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTfChecked((prev) => ({ ...prev, [tf.id]: true }))
                  }
                  className="rounded-lg bg-[#E6C24A] px-4 py-1.5 text-xs font-bold text-[#0B1320]"
                >
                  Chấm 4 mệnh đề Đúng / Sai
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: TRẢ LỜI NGẮN (NHẬP SỐ THẬP PHÂN) */}
      {activeTab === 'sa' && (
        <div className="space-y-4 rounded-2xl border border-[#24324A] bg-[#131D2E] p-5">
          {pack.shortAnswerQuestions.map((sa) => {
            const val = saInputs[sa.id] || '';
            const checked = Boolean(saChecked[sa.id]);
            const ok = isShortAnswerCorrect(val, sa.expectedValue, sa.tolerance);
            return (
              <div
                key={sa.id}
                className="space-y-3 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-4 text-xs"
              >
                <div className="text-[11px] font-bold text-[#E6C24A]">{sa.label}</div>
                <div className="text-[13px] text-white">
                  <MathLatexView content={sa.prompt} compact richMode={false} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={val}
                    onChange={(e) =>
                      setSaInputs((prev) => ({ ...prev, [sa.id]: e.target.value }))
                    }
                    placeholder="Nhập đáp số (ví dụ: 19,25 hoặc -1)..."
                    className="w-60 rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
                  />
                  {sa.unit && <span className="text-[#94A3B8]">{sa.unit}</span>}
                  <button
                    type="button"
                    disabled={!val.trim()}
                    onClick={() =>
                      setSaChecked((prev) => ({ ...prev, [sa.id]: true }))
                    }
                    className="rounded-lg bg-[#E6C24A] px-3.5 py-1.5 text-xs font-bold text-[#0B1320] disabled:opacity-50"
                  >
                    Kiểm tra đáp số
                  </button>
                </div>

                {checked && (
                  <div
                    className={
                      'rounded-lg border p-3 text-xs ' +
                      (ok
                        ? 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200'
                        : 'border-rose-400/50 bg-rose-950/35 text-rose-200')
                    }
                  >
                    <div className="mb-1 font-bold">
                      {ok
                        ? 'Chính xác! Đáp số: ' + sa.displayAnswer
                        : 'Chưa khớp — Đáp số chuẩn: ' + sa.displayAnswer}
                    </div>
                    <MathLatexView content={sa.explanation} compact richMode={false} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 4. WIRE WeeklyChallengeArena INTO KnowledgeTreeHubClient.tsx
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('WeeklyChallengeArena')) {
        src = src.replace(
            "import { MathLatexView } from '@/components/math/MathLatexView';",
            "import { MathLatexView } from '@/components/math/MathLatexView';\nimport { buildGrade12Week1Challenge } from '@/modules/knowledge-tree/grade12-week1-challenge';\nimport { WeeklyChallengeArena } from '@/components/lyceum/WeeklyChallengeArena';"
        );
    }

    // Add memoized weekly pack inside KnowledgeTreeHubClient
    if (!src.includes('grade12Week1Pack')) {
        src = src.replace(
            '  const activeMilestone = useMemo(',
            '  const grade12Week1Pack = useMemo(() => buildGrade12Week1Challenge(), []);\n\n  const activeMilestone = useMemo('
        );
    }

    // Render full WeeklyChallengeArena when clicking "Tuần" on Grade 12
    const milestoneRenderRegex = /\{activeMilestone \? \(\s*<div className="space-y-4 rounded-2xl border border-\[#E6C24A\]\/45 bg-\[#131D2E\] p-6">/;
    if (milestoneRenderRegex.test(src) && !src.includes("activeMilestone.code === 'week'")) {
        src = src.replace(
            milestoneRenderRegex,
            `{activeMilestone && activeMilestone.code === 'week' && activeGrade.gradeCode === '12' ? (
            <WeeklyChallengeArena
              pack={grade12Week1Pack}
              initialTab="essay"
              onBackToLesson={() => setActivePeriod(null)}
            />
          ) : activeMilestone ? (
            <div className="space-y-4 rounded-2xl border border-[#E6C24A]/45 bg-[#131D2E] p-6">`
        );
    }

    // Add shortcut button inside Thử thách cuối Bài 1 to open full Tự luận 1.1 -> 1.9 in Thử thách Tuần 1
    if (!src.includes('Mở trọn bộ Tự luận 1.1 → 1.9 (Thử thách Tuần 1)')) {
        src = src.replace(
            'Quay lại Bài học\n                      </button>',
            `Quay lại Bài học
                      </button>
                      {activeLesson.id === 'c12-b1' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChallengeScope('none');
                            setActivePeriod('week');
                          }}
                          className="rounded-lg bg-[#E6C24A] px-3 py-1 text-xs font-bold text-[#0B1320] hover:brightness-105"
                        >
                          Mở trọn bộ Tự luận 1.1 → 1.9 (Thử thách Tuần 1)
                        </button>
                      )}`
        );
    }

    writeFile(rel, src);
}

// ============================================================================
// 5. VITEST UNIT TESTS FOR STEP 21 (ALL 9 ESSAYS + TF + SHORT ANSWER GRADING)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step21-weekly-challenge.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildGrade12Week1Challenge,
  isShortAnswerCorrect,
} from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 21 — Grade 12 Week 1 Challenge (Full Essay 1.1-1.9 + TF + SA + MCQ)', () => {
  it('covers all 9 end-of-lesson exercises (Bài 1.1 through Bài 1.9) with hints, solutions, and SVGs', () => {
    const pack = buildGrade12Week1Challenge();
    expect(pack.essayExercises).toHaveLength(9);
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.1',
      'Bài 1.2',
      'Bài 1.3',
      'Bài 1.4',
      'Bài 1.5',
      'Bài 1.6',
      'Bài 1.7',
      'Bài 1.8',
      'Bài 1.9',
    ]);

    for (const ex of pack.essayExercises) {
      expect(ex.promptLines.length).toBeGreaterThanOrEqual(2);
      expect(ex.hints.length).toBeGreaterThanOrEqual(2);
      expect(ex.solutionLines.length).toBeGreaterThanOrEqual(4);
      expect((ex.svgVisualIds ?? []).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('flags real-world and freehand-graph exercises (1.5, 1.6, 1.9) with Ctrl+V reminders', () => {
    const pack = buildGrade12Week1Challenge();
    const flaggedCodes = pack.essayExercises
      .filter((e) => e.needsCtrlVImage)
      .map((e) => e.code);
    expect(flaggedCodes).toEqual(['Bài 1.5', 'Bài 1.6', 'Bài 1.9']);
  });

  it('includes 2 True/False questions (4 statements each) and 4 Short Answer questions with decimal grading', () => {
    const pack = buildGrade12Week1Challenge();
    expect(pack.trueFalseQuestions).toHaveLength(2);
    for (const tf of pack.trueFalseQuestions) {
      expect(tf.statements).toHaveLength(4);
    }
    expect(pack.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('19,25', 19.25)).toBe(true);
    expect(isShortAnswerCorrect('19.25', 19.25)).toBe(true);
    expect(isShortAnswerCorrect('1,61', 1.61, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('2.0', 1.61, 0.02)).toBe(false);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in the Week 1 pack', () => {
    const serialized = JSON.stringify(buildGrade12Week1Challenge());
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 21 (THU THACH TUAN 1: TRON BO TU LUAN 1.1->1.9 + DUNG/SAI + TRA LOI NGAN + CTRL+V) ===');