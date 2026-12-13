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
// 1. ADD CHAPTER I REVIEW SVG VISUALS (1.37 BBT, H.1.37, H.1.38, H.1.39 LENS, H.1.40 CABLE, 1.43-1.46)
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes('function ConvergingLensH139Svg')) {
        const extraHelpers = String.raw`
function ConvergingLensH139Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.39 (Tr.44) · Thấu kính hội tụ tiêu cự f — Hệ thức 1/p + 1/q = 1/f
      </div>
      <svg viewBox="0 0 460 175" className="mx-auto w-full max-w-[460px] select-none">
        {/* Principal optical axis */}
        <line x1="24" y1="86" x2="436" y2="86" stroke="#64748B" strokeDasharray="5 3" strokeWidth="1.2" />

        {/* Converging lens body */}
        <path
          d="M 230 34 Q 246 86 230 138 Q 214 86 230 34 Z"
          fill="#38BDF8"
          fillOpacity="0.28"
          stroke="#38BDF8"
          strokeWidth="1.8"
        />

        {/* Light rays from object M(58, 86) to image M'(402, 86) */}
        <polyline points="58,86 230,44 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.6" />
        <polyline points="58,86 230,64 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.2" strokeOpacity="0.8" />
        <polyline points="58,86 230,108 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.2" strokeOpacity="0.8" />
        <polyline points="58,86 230,128 402,86" fill="none" stroke="#E6C24A" strokeWidth="1.6" />

        {/* Key points: M, F, F', M' */}
        <circle cx="58" cy="86" r="4" fill="#34D399" />
        <text x="44" y="90" textAnchor="end" fill="#34D399" fontSize="12" fontWeight="700">M</text>

        <circle cx="148" cy="86" r="3.5" fill="#FB7185" />
        <text x="148" y="76" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">F</text>

        <circle cx="312" cy="86" r="3.5" fill="#FB7185" />
        <text x="312" y="76" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">F&#39;</text>

        <circle cx="402" cy="86" r="4" fill="#34D399" />
        <text x="414" y="90" fill="#34D399" fontSize="12" fontWeight="700">M&#39;</text>

        {/* Focal length brackets (top) */}
        <line x1="148" y1="22" x2="230" y2="22" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="230" y1="22" x2="312" y2="22" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="148" y1="18" x2="148" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="230" y1="18" x2="230" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <line x1="312" y1="18" x2="312" y2="26" stroke="#38BDF8" strokeWidth="1.2" />
        <text x="189" y="16" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">f</text>
        <text x="271" y="16" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">f</text>

        {/* Distance p and q brackets (bottom) */}
        <line x1="58" y1="154" x2="230" y2="154" stroke="#E6C24A" strokeWidth="1.3" />
        <line x1="230" y1="154" x2="402" y2="154" stroke="#34D399" strokeWidth="1.3" />
        <line x1="58" y1="149" x2="58" y2="159" stroke="#E6C24A" strokeWidth="1.3" />
        <line x1="230" y1="149" x2="230" y2="159" stroke="#94A3B8" strokeWidth="1.3" />
        <line x1="402" y1="149" x2="402" y2="159" stroke="#34D399" strokeWidth="1.3" />
        <text x="144" y="168" textAnchor="middle" fill="#E6C24A" fontSize="11.5" fontStyle="italic" fontWeight="700">p</text>
        <text x="316" y="168" textAnchor="middle" fill="#34D399" fontSize="11.5" fontStyle="italic" fontWeight="700">q</text>
      </svg>
    </div>
  );
}

function PowerCableH140Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.40 (Tr.44) · Lắp dây điện từ nhà máy A (đất liền) ra đảo C (trên biển)
      </div>
      <svg viewBox="0 0 430 190" className="mx-auto w-full max-w-[430px] select-none">
        {/* Sea region */}
        <rect x="20" y="14" width="390" height="128" rx="8" fill="#0EA5E9" fillOpacity="0.14" />
        {/* Shoreline B - M - A */}
        <line x1="68" y1="142" x2="388" y2="142" stroke="#38BDF8" strokeWidth="2.4" />
        {/* CB perpendicular */}
        <line x1="68" y1="36" x2="68" y2="142" stroke="#94A3B8" strokeDasharray="4 3" strokeWidth="1.5" />
        <rect x="68" y="130" width="12" height="12" fill="none" stroke="#94A3B8" strokeWidth="1.2" />

        {/* Optimal cable path: Sea CM (50 tr/km) + Land MA (30 tr/km) */}
        <line x1="68" y1="36" x2="164" y2="142" stroke="#FB7185" strokeWidth="2.6" />
        <line x1="164" y1="142" x2="388" y2="142" stroke="#E6C24A" strokeWidth="3" />

        {/* Points C, B, M, A */}
        <circle cx="68" cy="36" r="5" fill="#FB7185" />
        <text x="54" y="40" textAnchor="end" fill="#FB7185" fontSize="12" fontWeight="700">C (Đảo)</text>

        <circle cx="68" cy="142" r="4" fill="#38BDF8" />
        <text x="68" y="160" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">B</text>

        <circle cx="164" cy="142" r="5" fill="#E6C24A" />
        <text x="164" y="160" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700">M</text>

        <circle cx="388" cy="142" r="5" fill="#34D399" />
        <text x="388" y="160" textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="700">A (Nhà máy)</text>

        {/* Dimensions & costs */}
        <text x="54" y="94" textAnchor="end" fill="#F1ECE1" fontSize="11" fontWeight="700">4 km</text>
        <text x="116" y="134" textAnchor="middle" fill="#38BDF8" fontSize="11" fontStyle="italic" fontWeight="700">x</text>
        <text x="276" y="134" textAnchor="middle" fill="#E6C24A" fontSize="11" fontWeight="700">10 - x (30 tr/km)</text>
        <text x="148" y="78" fill="#FB7185" fontSize="10.5" fontWeight="600">Trên biển: 50 tr/km</text>
        <text x="228" y="180" textAnchor="middle" fill="#94A3B8" fontSize="10.5">Bờ biển AB = 10 km</text>
      </svg>
    </div>
  );
}

export function MathSvgVisual`;

        src = src.replace('export function MathSvgVisual', extraHelpers);
    }

    if (!src.includes("case 'g12-c1-bbt-137':")) {
        const ch1ReviewCases = String.raw`    case 'g12-c1-bbt-137':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Câu 1.37 (SGK Tr.43) · Hàm số xác định trên ℝ \\ {1; 3}',
            points: [
              { xLabel: '-∞', yTop: '1' },
              { xLabel: '1', dyMark: '||', yLeftBottom: '-1', yRightTop: '7' },
              { xLabel: '2', dyMark: '0', yBottom: '5' },
              { xLabel: '3', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-4' },
              { xLabel: '+∞', yTop: '-1' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-c1-h137-138':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.37 · Câu 1.38 (SGK Tr.43)',
            xMin: -4.8,
            xMax: 3.6,
            yMin: -2.6,
            yMax: 5.8,
            fn: (x) => (Math.abs(x + 1) > 0.1 ? (2 * x + 1) / (x + 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3],
            yTicks: [-2, 1, 2, 4],
            horizontalAsymptote: { y: 2, label: 'y = 2' },
            verticalAsymptotes: [{ x: -1, label: 'x = -1', labelSide: 'left' }],
            keyPoints: [{ x: 0, y: 1, label: '(0; 1)', dx: 8, dy: 12 }],
          }}
        />
      );

    case 'g12-c1-h138-139':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.38 · Câu 1.39 (SGK Tr.43)',
            xMin: -4.8,
            xMax: 3.8,
            yMin: -5.4,
            yMax: 4.8,
            fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x + x + 1) / (x + 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3],
            yTicks: [-4, -3, -2, -1, 1, 2, 3],
            verticalAsymptotes: [{ x: -1, label: 'x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: 0, label: 'y = x' },
            keyPoints: [
              { x: -2, y: -3, label: '(-2; -3)', dx: -46, dy: -8, guide: true },
              { x: 0, y: 1, label: '(0; 1)', dx: 8, dy: -6 },
            ],
          }}
        />
      );

    case 'g12-c1-143abc':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43a · y = -x³ + 6x² - 9x + 12 (CT(1; 8), CĐ(3; 12), Tâm I(2; 10))',
              xMin: -0.6,
              xMax: 4.5,
              yMin: 4,
              yMax: 15,
              fn: (x) => -x * x * x + 6 * x * x - 9 * x + 12,
              xTicks: [0, 1, 2, 3, 4],
              yTicks: [6, 8, 10, 12, 14],
              keyPoints: [
                { x: 1, y: 8, label: 'CT(1; 8)', dx: -16, dy: 14, guide: true },
                { x: 2, y: 10, label: 'I(2; 10)', dx: 8, dy: 4 },
                { x: 3, y: 12, label: 'CĐ(3; 12)', dx: -12, dy: -10, guide: true },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43b · y = (2x - 1)/(x + 1) (TCĐ x = -1, TCN y = 2, Tâm I(-1; 2))',
              xMin: -5.5,
              xMax: 4.5,
              yMin: -4.0,
              yMax: 7.5,
              fn: (x) => (Math.abs(x + 1) > 0.14 ? (2 * x - 1) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3],
              yTicks: [-2, -1, 2, 4, 6],
              horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              keyPoints: [
                { x: 0, y: -1, label: '(0; -1)', dx: 8, dy: 8 },
                { x: 0.5, y: 0, label: '(1/2; 0)', dx: 8, dy: -6 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.43c · y = (x² - 2x)/(x - 1) (TCĐ x = 1, TCX y = x - 1, Tâm I(1; 0))',
              xMin: -4.0,
              xMax: 6.0,
              yMin: -6.0,
              yMax: 6.0,
              fn: (x) => (Math.abs(x - 1) > 0.12 ? (x * x - 2 * x) / (x - 1) : null),
              xTicks: [-3, -1, 0, 1, 2, 4, 5],
              yTicks: [-4, -2, 2, 4],
              verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
              keyPoints: [
                { x: 0, y: 0, label: 'O(0; 0)', dx: -38, dy: -8 },
                { x: 1, y: 0, label: 'I(1; 0)', dx: 6, dy: 14 },
                { x: 2, y: 0, label: '(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-c1-h139-lens-only':
      return <ConvergingLensH139Svg />;

    case 'g12-c1-144-bbt':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.44c · Khoảng cách ảnh q = g(p) = fp / (p - f) trên (f; +∞)',
            points: [
              { xLabel: 'f', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '+∞', yBottom: 'f' },
            ],
            intervals: [{ sign: '-', trend: 'down' }],
          }}
        />
      );

    case 'g12-c1-145-pop':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.45 (Tr.44) · Dân số N(t) = 100·e⁰·⁰¹²ᵗ (triệu người, 0 ≤ t ≤ 50 năm kể từ 2023)',
            xMin: -3,
            xMax: 54,
            yMin: 80,
            yMax: 196,
            xLabel: 't (năm)',
            yLabel: 'N (tr)',
            fn: (t) => (t >= 0 && t <= 50 ? 100 * Math.exp(0.012 * t) : null),
            xTicks: [0, 7, 12, 24, 35, 50],
            yTicks: [100, 120, 140, 160, 180],
            keyPoints: [
              { x: 7, y: 108.763, label: '2030: 108,763', dx: 6, dy: 14, guide: true },
              { x: 24, y: 133.33, label: '2047: v = 1,6 tr/năm', dx: -44, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-c1-h140-cable-only':
      return <PowerCableH140Svg />;

    case 'g12-c1-146-cost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.46 (Tr.44) · Tổng chi phí C(x) = 50√(x² + 16) + 30(10 - x) (triệu đồng, x ∈ [0; 10])',
            xMin: -0.5,
            xMax: 10.6,
            yMin: 440,
            yMax: 555,
            xLabel: 'x (km)',
            yLabel: 'C (tr)',
            fn: (x) => (x >= 0 && x <= 10 ? 50 * Math.sqrt(x * x + 16) + 30 * (10 - x) : null),
            xTicks: [0, 2, 3, 5, 7, 10],
            yTicks: [460, 480, 500, 520, 540],
            keyPoints: [
              { x: 0, y: 500, label: '(0; 500)', dx: 6, dy: -6 },
              { x: 3, y: 460, label: 'Min (BM = 3 km; 460 tr)', dx: 8, dy: 14, guide: true },
              { x: 10, y: 538.52, label: '(10; 538,5)', dx: -56, dy: -6 },
            ],
          }}
        />
      );

    default:`;

        src = src.replace('    default:', ch1ReviewCases);
    }

    writeFile(rel, src);
}

// ============================================================================
// 2. DEDICATED MODULE FOR END-OF-CHAPTER I REVIEW (1.30 -> 1.46 + TF + SA)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-review.ts',
    String.raw`import type { ChallengeSpec, PracticeItem } from './learning-path-engine';
import type {
  EssayExerciseItem,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WeeklyChallengePack,
} from './grade12-week1-challenge';

export function buildGrade12Chapter1McqQuestions(): PracticeItem[] {
  return [
    {
      id: 'c1-rev-130',
      label: 'Bài 1.30 (SGK Tr.42)',
      prompt: 'Cho hàm số $y = f(x)$ có đạo hàm trên khoảng $(a; b)$. Phát biểu nào sau đây là đúng?',
      options: [
        "Nếu $f'(x) \\ge 0$ với mọi $x$ thuộc $(a; b)$ thì hàm số $y = f(x)$ đồng biến trên $(a; b)$.",
        "Nếu $f'(x) > 0$ với mọi $x$ thuộc $(a; b)$ thì hàm số $y = f(x)$ đồng biến trên $(a; b)$.",
        "Hàm số $y = f(x)$ đồng biến trên $(a; b)$ khi và chỉ khi $f'(x) \\ge 0$ với mọi $x$ thuộc $(a; b)$.",
        "Hàm số $y = f(x)$ đồng biến trên $(a; b)$ khi và chỉ khi $f'(x) > 0$ với mọi $x$ thuộc $(a; b)$.",
      ],
      correctIndex: 1,
      explanation: "Theo định lý dấu đạo hàm, nếu $f'(x) > 0$ với mọi $x \\in (a; b)$ thì $f(x)$ đồng biến trên $(a; b)$ (câu A và C sai vì có thể là hàm hằng; câu D sai vì ví dụ $y = x^3$ đồng biến nhưng $f'(0) = 0$).",
    },
    {
      id: 'c1-rev-131',
      label: 'Bài 1.31 (SGK Tr.42)',
      prompt: 'Hàm số nào sau đây nghịch biến trên $\\mathbb{R}$?',
      options: [
        '$y = -x^3 + 3x^2 - 9x$',
        '$y = -x^3 + x + 1$',
        '$y = \\frac{x - 1}{x - 2}$',
        '$y = 2x^2 + 3x + 2$',
      ],
      correctIndex: 0,
      explanation: "Với $y = -x^3 + 3x^2 - 9x$ (TXĐ $\\mathbb{R}$), ta có $y' = -3x^2 + 6x - 9 = -3[(x - 1)^2 + 2] < 0$ với mọi $x \\in \\mathbb{R}$. Hàm ở câu C không xác định tại $x = 2$.",
    },
    {
      id: 'c1-rev-132',
      label: 'Bài 1.32 (SGK Tr.42)',
      prompt: 'Hàm số nào dưới đây không có cực trị?',
      options: [
        '$y = |x|$',
        '$y = x^4$',
        '$y = -x^3 + x$',
        '$y = \\frac{2x - 1}{x + 1}$',
      ],
      correctIndex: 3,
      explanation: "Hàm nhất biến $y = \\frac{2x - 1}{x + 1}$ có $y' = \\frac{3}{(x + 1)^2} > 0$ với mọi $x \\neq -1$ nên không đổi dấu và không có cực trị.",
    },
    {
      id: 'c1-rev-133',
      label: 'Bài 1.33 (SGK Tr.42)',
      prompt: 'Giá trị cực tiểu của hàm số $y = x^2 \\ln x$ là:',
      options: ['$\\frac{1}{e}$', '$-\\frac{1}{e}$', '$-\\frac{1}{2e}$', '$\\frac{1}{2e}$'],
      correctIndex: 2,
      explanation: "TXĐ $(0; +\\infty)$. Đạo hàm $y' = 2x \\ln x + x = x(2\\ln x + 1) = 0 \\Leftrightarrow x = e^{-1/2}$. Đổi dấu $-$ sang $+$ nên $y_{\\text{CT}} = (e^{-1/2})^2 \\ln(e^{-1/2}) = -\\frac{1}{2e}$.",
    },
    {
      id: 'c1-rev-134',
      label: 'Bài 1.34 (SGK Tr.42)',
      prompt: 'Giá trị lớn nhất của hàm số $y = (x - 2)^2 \\cdot e^x$ trên đoạn $[1; 3]$ là:',
      options: ['$0$', '$e^3$', '$e^4$', '$e$'],
      correctIndex: 1,
      explanation: "Đạo hàm $y' = x(x - 2)e^x = 0 \\Rightarrow x = 2 \\in (1; 3)$. So sánh $y(1) = e$, $y(2) = 0$, $y(3) = e^3$ suy ra $\\max_{[1;3]} y = e^3$.",
    },
    {
      id: 'c1-rev-135',
      label: 'Bài 1.35 (SGK Tr.42)',
      prompt: 'Cho hàm số $y = f(x)$ thỏa mãn: $\\lim_{x \\to 2^+} f(x) = 1$; $\\lim_{x \\to 2^-} f(x) = 1$; $\\lim_{x \\to -\\infty} f(x) = 2$ và $\\lim_{x \\to +\\infty} f(x) = 2$. Khẳng định nào sau đây là đúng?',
      options: [
        'Đường thẳng $x = 2$ là tiệm cận đứng của đồ thị hàm số.',
        'Đường thẳng $y = 2$ là tiệm cận ngang của đồ thị hàm số.',
        'Đường thẳng $y = 1$ là tiệm cận ngang của đồ thị hàm số.',
        'Đường thẳng $x = 2$ là tiệm cận ngang của đồ thị hàm số.',
      ],
      correctIndex: 1,
      explanation: 'Vì $\\lim_{x \\to \\pm\\infty} f(x) = 2$, đường thẳng $y = 2$ là tiệm cận ngang của đồ thị hàm số. Tại $x = 2$, hai giới hạn một bên hữu hạn nên $x = 2$ không là TCĐ.',
    },
    {
      id: 'c1-rev-136',
      label: 'Bài 1.36 (SGK Tr.42)',
      prompt: 'Tiệm cận xiên của đồ thị hàm số $y = \\frac{x^2 + 2x - 2}{x + 2}$ là:',
      options: ['$y = -2$', '$y = 1$', '$y = x + 2$', '$y = x$'],
      correctIndex: 3,
      explanation: 'Viết $y = \\frac{x(x + 2) - 2}{x + 2} = x - \\frac{2}{x + 2}$. Vì $\\lim_{x \\to \\pm\\infty} (y - x) = 0$, tiệm cận xiên là đường thẳng $y = x$.',
    },
    {
      id: 'c1-rev-137',
      label: 'Bài 1.37 (SGK Tr.43)',
      prompt: 'Cho hàm số $y = f(x)$ xác định trên $\\mathbb{R} \\setminus \\{1; 3\\}$, liên tục trên mỗi khoảng xác định và có bảng biến thiên như hình bên. Khẳng định nào sau đây là SAI?',
      promptSvgVisualId: 'g12-c1-bbt-137',
      options: [
        'Đường thẳng $y = 1$ là tiệm cận ngang của đồ thị hàm số đã cho.',
        'Đường thẳng $y = -1$ là tiệm cận ngang của đồ thị hàm số đã cho.',
        'Đường thẳng $x = 3$ là tiệm cận đứng của đồ thị hàm số đã cho.',
        'Đường thẳng $x = 1$ là tiệm cận đứng của đồ thị hàm số đã cho.',
      ],
      correctIndex: 3,
      explanation: 'Từ bảng biến thiên: $\\lim_{x \\to 1^-} f(x) = -1$ và $\\lim_{x \\to 1^+} f(x) = 7$ đều hữu hạn nên $x = 1$ KHÔNG phải tiệm cận đứng (khẳng định D sai).',
    },
    {
      id: 'c1-rev-138',
      label: 'Bài 1.38 (SGK Tr.43)',
      prompt: 'Đồ thị trong Hình 1.37 (bên cạnh) là đồ thị của hàm số nào sau đây?',
      promptSvgVisualId: 'g12-c1-h137-138',
      options: [
        '$y = \\frac{x + 2}{x + 1}$',
        '$y = \\frac{2x + 1}{x + 1}$',
        '$y = \\frac{x - 1}{x + 1}$',
        '$y = \\frac{x + 3}{1 - x}$',
      ],
      correctIndex: 1,
      explanation: 'Hình 1.37 có tiệm cận đứng $x = -1$, tiệm cận ngang $y = 2$ và đi qua điểm $(0; 1)$. Chỉ có hàm $y = \\frac{2x + 1}{x + 1}$ thỏa mãn đồng thời cả ba tính chất.',
    },
    {
      id: 'c1-rev-139',
      label: 'Bài 1.39 (SGK Tr.43)',
      prompt: 'Đồ thị trong Hình 1.38 (bên cạnh) là đồ thị của hàm số nào sau đây?',
      promptSvgVisualId: 'g12-c1-h138-139',
      options: [
        '$y = x - \\frac{1}{x + 1}$',
        '$y = \\frac{2x + 1}{x + 1}$',
        '$y = \\frac{x^2 - x + 1}{x + 1}$',
        '$y = \\frac{x^2 + x + 1}{x + 1}$',
      ],
      correctIndex: 3,
      explanation: 'Hình 1.38 có TCĐ $x = -1$, TCX $y = x$, đạt cực tiểu tại $(0; 1)$ và cực đại tại $(-2; -3)$. Xét $y = \\frac{x^2 + x + 1}{x + 1} = x + \\frac{1}{x + 1}$ khớp hoàn toàn.',
    },
  ];
}

export function buildGrade12Chapter1ChallengeSpec(): ChallengeSpec {
  return {
    id: 'ch-test-c12-ch1',
    title: 'Bài tập & Thử thách cuối Chương I: Ứng dụng đạo hàm khảo sát hàm số',
    durationMinutes: 45,
    questions: buildGrade12Chapter1McqQuestions(),
  };
}

export function buildGrade12Chapter1ReviewPack(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Chapter1McqQuestions();

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'c1-rev-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.43 (SGK Tr.44)',
      stem: 'Xét ba hàm số của Bài 1.43: $f(x) = -x^3 + 6x^2 - 9x + 12$, $g(x) = \\frac{2x - 1}{x + 1}$ và $h(x) = \\frac{x^2 - 2x}{x - 1}$. Kiểm tra tính đúng sai của các nhận định sau:',
      svgVisualId: 'g12-c1-143abc',
      statements: [
        {
          key: 'a',
          text: 'Đồ thị hàm số $f(x)$ đạt cực tiểu tại $(1; 8)$, cực đại tại $(3; 12)$ và nhận $I(2; 10)$ làm tâm đối xứng.',
          isTrue: true,
          explanation: "Ta có $f'(x) = -3(x - 1)(x - 3)$, $f(1) = 8$, $f(3) = 12$ và $f''(x) = -6x + 12 = 0 \\Leftrightarrow x = 2 \\Rightarrow I(2; 10)$.",
        },
        {
          key: 'b',
          text: 'Hàm số $g(x) = \\frac{2x - 1}{x + 1}$ nghịch biến trên các khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$.',
          isTrue: false,
          explanation: "Sai: $g'(x) = \\frac{3}{(x + 1)^2} > 0$ với mọi $x \\neq -1$, nên hàm số ĐỒNG biến trên từng khoảng xác định.",
        },
        {
          key: 'c',
          text: 'Hàm số $h(x) = \\frac{x^2 - 2x}{x - 1}$ không có cực trị và đồ thị có tiệm cận xiên là đường thẳng $y = x - 1$.',
          isTrue: true,
          explanation: "Viết $h(x) = x - 1 - \\frac{1}{x - 1} \\Rightarrow h'(x) = 1 + \\frac{1}{(x - 1)^2} > 0, \\forall x \\neq 1$ nên không có cực trị và có TCX $y = x - 1$.",
        },
        {
          key: 'd',
          text: 'Tâm đối xứng của đồ thị hàm số $h(x)$ là điểm $I(1; 0)$.',
          isTrue: true,
          explanation: 'Giao điểm của tiệm cận đứng $x = 1$ và tiệm cận xiên $y = x - 1$ là điểm $I(1; 0)$.',
        },
      ],
    },
    {
      id: 'c1-rev-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.44 & 1.45 (SGK Tr.44)',
      stem: 'Xét hai mô hình thực tế: hệ thức thấu kính hội tụ $q = g(p) = \\frac{fp}{p - f}$ ($p > f$, Hình 1.39) và dân số quốc gia $N(t) = 100e^{0{,}012t}$ (triệu người, $0 \\le t \\le 50$, tính từ năm 2023).',
      svgVisualId: 'g12-c1-h139-lens-only',
      statements: [
        {
          key: 'a',
          text: 'Trên khoảng $(f; +\\infty)$, hàm số $q = g(p)$ luôn nghịch biến — nghĩa là đưa vật càng ra xa thấu kính thì ảnh thật càng tiến lại gần thấu kính.',
          isTrue: true,
          explanation: "Ta có $g'(p) = \\frac{-f^2}{(p - f)^2} < 0$ với mọi $p > f$, nên $g(p)$ nghịch biến trên $(f; +\\infty)$.",
        },
        {
          key: 'b',
          text: 'Giới hạn $\\lim_{p \\to +\\infty} g(p) = 0$ cho thấy khi vật ở rất xa thì ảnh hội tụ tại tâm thấu kính.',
          isTrue: false,
          explanation: 'Sai: $\\lim_{p \\to +\\infty} \\frac{fp}{p - f} = f$ (tiệm cận ngang $q = f$), ảnh tiến sát tiêu diện ảnh cách thấu kính một khoảng $f$.',
        },
        {
          key: 'c',
          text: 'Dân số ước tính của quốc gia ở Bài 1.45 vào năm 2030 (ứng với $t = 7$) là khoảng $108{,}763$ triệu người.',
          isTrue: true,
          explanation: 'Thay $t = 2030 - 2023 = 7$: $N(7) = 100e^{0{,}084} \\approx 108{,}763$ triệu người.',
        },
        {
          key: 'd',
          text: 'Tốc độ tăng dân số $N\'(t)$ đạt mức $1{,}6$ triệu người/năm vào khoảng năm 2047.',
          isTrue: true,
          explanation: "Giải $N'(t) = 1{,}2e^{0{,}012t} = 1{,}6 \\Leftrightarrow t = \\frac{\\ln(4/3)}{0{,}012} \\approx 23{,}97$ năm $\\Rightarrow 2023 + 24 = 2047$.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'c1-rev-sa-1',
      label: 'Câu 1 · Bài 1.41a (SGK Tr.44)',
      prompt: 'Tìm giá trị lớn nhất của hàm số $y = \\frac{2x + 1}{3x - 2}$ trên nửa khoảng $[2; +\\infty)$ (viết dưới dạng số thập phân).',
      expectedValue: 1.25,
      tolerance: 0.01,
      displayAnswer: '1,25',
      explanation: "Vì $y' = \\frac{-7}{(3x - 2)^2} < 0$ trên $[2; +\\infty)$, hàm nghịch biến nên $\\max_{[2;+\\infty)} y = y(2) = \\frac{5}{4} = 1{,}25$.",
    },
    {
      id: 'c1-rev-sa-2',
      label: 'Câu 2 · Bài 1.43a (SGK Tr.44)',
      prompt: 'Biết tâm đối xứng của đồ thị hàm số $y = -x^3 + 6x^2 - 9x + 12$ là điểm $I(a; b)$. Tính tổng $a + b$.',
      expectedValue: 12,
      tolerance: 0.01,
      displayAnswer: '12',
      explanation: "Giải $y'' = -6x + 12 = 0 \\Leftrightarrow x = 2$; tính $y(2) = 10 \\Rightarrow I(2; 10) \\Rightarrow a + b = 12$.",
    },
    {
      id: 'c1-rev-sa-3',
      label: 'Câu 3 · Bài 1.45c (SGK Tr.44)',
      prompt: 'Với mô hình dân số $N(t) = 100e^{0{,}012t}$ (triệu người, tính từ năm 2023), vào năm nào thì tốc độ tăng dân số của quốc gia đó đạt $1{,}6$ triệu người/năm? (Làm tròn đến năm gần nhất).',
      expectedValue: 2047,
      tolerance: 0.5,
      displayAnswer: '2047',
      explanation: "Giải $1{,}2e^{0{,}012t} = 1{,}6 \\Rightarrow t = \\frac{\\ln(4/3)}{0{,}012} \\approx 23{,}97$ năm $\\Rightarrow$ năm $2023 + 24 = 2047$.",
    },
    {
      id: 'c1-rev-sa-4',
      label: 'Câu 4 · Bài 1.46 (SGK Tr.44)',
      prompt: 'Trong bài toán kéo đường dây điện từ nhà máy $A$ ra đảo $C$ (Hình 1.40, $CB = 4\\text{ km}$, $AB = 10\\text{ km}$, giá biển $50$ tr/km, đất liền $30$ tr/km), tổng chi phí lắp đặt nhỏ nhất bằng bao nhiêu triệu đồng?',
      expectedValue: 460,
      tolerance: 0.01,
      displayAnswer: '460',
      unit: 'triệu đồng',
      explanation: 'Chi phí $C(x) = 50\\sqrt{x^2 + 16} + 30(10 - x)$ đạt giá trị nhỏ nhất tại $x = BM = 3\\text{ km}$ với $C(3) = 50 \\cdot 5 + 30 \\cdot 7 = 460$ triệu đồng.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-40',
      code: 'Bài 1.40',
      sourceRef: 'SGK Tr.43',
      title: 'Xét chiều biến thiên và tìm cực trị của 4 dạng hàm số tổng hợp',
      level: 'TH',
      promptLines: [
        'Xét chiều biến thiên và tìm các cực trị (nếu có) của các hàm số sau:',
        'a) $y = x^3 - 3x^2 + 3x - 1$;',
        'b) $y = x^4 - 2x^2 - 1$;',
        'c) $y = \\frac{2x - 1}{3x + 1}$;',
        'd) $y = \\frac{x^2 + 2x + 2}{x + 1}$.',
      ],
      hints: [
        'Câu a) chú ý hằng đẳng thức $y\' = 3(x - 1)^2 \\ge 0$ (nghiệm kép không đổi dấu nên không có cực trị).',
        'Câu d) tách nhanh $y = x + 1 + \\frac{1}{x + 1}$ để tính đạo hàm $y\' = 1 - \\frac{1}{(x + 1)^2}$ rất gọn.',
      ],
      solutionLines: [
        "1. Câu a) $y = x^3 - 3x^2 + 3x - 1$ (TXĐ $\\mathbb{R}$): $y' = 3x^2 - 6x + 3 = 3(x - 1)^2 \\ge 0$ với mọi $x \\in \\mathbb{R}$ (chỉ bằng $0$ tại $x = 1$). Hàm số đồng biến trên $\\mathbb{R}$ và không có cực trị.",
        "2. Câu b) $y = x^4 - 2x^2 - 1$ (TXĐ $\\mathbb{R}$): $y' = 4x(x^2 - 1) = 0 \\Leftrightarrow x = -1, 0, 1$. Hàm nghịch biến trên $(-\\infty; -1)$ và $(0; 1)$; đồng biến trên $(-1; 0)$ và $(1; +\\infty)$. Đạt CĐ tại $x = 0$ ($y_{\\text{CĐ}} = -1$) và CT tại $x = \\pm 1$ ($y_{\\text{CT}} = -2$).",
        "3. Câu c) $y = \\frac{2x - 1}{3x + 1}$ (TXĐ $\\mathbb{R} \\setminus \\left\\{-\\frac{1}{3}\\right\\}$): $y' = \\frac{5}{(3x + 1)^2} > 0$. Hàm đồng biến trên $\\left(-\\infty; -\\frac{1}{3}\\right)$ và $\\left(-\\frac{1}{3}; +\\infty\\right)$, không có cực trị.",
        "4. Câu d) $y = \\frac{x^2 + 2x + 2}{x + 1} = x + 1 + \\frac{1}{x + 1}$ (TXĐ $\\mathbb{R} \\setminus \\{-1\\}$): $y' = 1 - \\frac{1}{(x + 1)^2} = \\frac{x(x + 2)}{(x + 1)^2} = 0 \\Leftrightarrow x = -2$ hoặc $x = 0$. Đồng biến trên $(-\\infty; -2)$ và $(0; +\\infty)$; nghịch biến trên $(-2; -1)$ và $(-1; 0)$. Đạt CĐ tại $x = -2$ ($y_{\\text{CĐ}} = -2$) và CT tại $x = 0$ ($y_{\\text{CT}} = 2$).",
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-41',
      code: 'Bài 1.41',
      sourceRef: 'SGK Tr.44',
      title: 'Tìm GTLN và GTNN (nếu có) trên nửa khoảng và tập xác định căn thức',
      level: 'TH',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của các hàm số sau:',
        'a) $y = \\frac{2x + 1}{3x - 2}$ trên nửa khoảng $[2; +\\infty)$;',
        'b) $y = \\sqrt{2 - x^2}$.',
      ],
      hints: [
        'Câu a) xét trên nửa khoảng $[2; +\\infty)$ nên cần tính thêm giới hạn $\\lim_{x \\to +\\infty} y$ để kiểm tra xem có GTNN hay không.',
        'Câu b) tìm đúng tập xác định $[-\\sqrt{2}; \\sqrt{2}]$, có thể giải bằng đạo hàm hoặc đánh giá trực tiếp $0 \\le 2 - x^2 \\le 2$.',
      ],
      solutionLines: [
        "1. Câu a) Trên nửa khoảng $[2; +\\infty)$, đạo hàm $y' = \\frac{-7}{(3x - 2)^2} < 0$ nên hàm số luôn nghịch biến trên $[2; +\\infty)$.",
        '- Tính $y(2) = \\frac{5}{4}$ và $\\lim_{x \\to +\\infty} y = \\frac{2}{3}$. Suy ra $\\max_{[2; +\\infty)} y = y(2) = \\frac{5}{4}$; hàm số KHÔNG có giá trị nhỏ nhất trên $[2; +\\infty)$.',
        '2. Câu b) Điều kiện $2 - x^2 \\ge 0 \\Leftrightarrow x \\in [-\\sqrt{2}; \\sqrt{2}]$.',
        "- Với $x \\in (-\\sqrt{2}; \\sqrt{2})$, $y' = \\frac{-x}{\\sqrt{2 - x^2}} = 0 \\Leftrightarrow x = 0$. Tính $y(-\\sqrt{2}) = y(\\sqrt{2}) = 0$ và $y(0) = \\sqrt{2}$.",
        '- Kết luận: $\\max_{[-\\sqrt{2}; \\sqrt{2}]} y = \\sqrt{2}$ (tại $x = 0$); $\\min_{[-\\sqrt{2}; \\sqrt{2}]} y = 0$ (tại $x = -\\sqrt{2}$ và $x = \\sqrt{2}$).',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-42',
      code: 'Bài 1.42',
      sourceRef: 'SGK Tr.44',
      title: 'Tìm tất cả đường tiệm cận của hai hàm phân thức hữu tỉ',
      level: 'TH',
      promptLines: [
        'Tìm các tiệm cận của đồ thị các hàm số sau:',
        'a) $y = \\frac{3x - 2}{x + 1}$;',
        'b) $y = \\frac{x^2 + 2x - 1}{2x - 1}$.',
      ],
      hints: [
        'Câu b) thực hiện chia đa thức cẩn thận hệ số phân số: $(x^2 + 2x - 1) = \\left(\\frac{1}{2}x + \\frac{5}{4}\\right)(2x - 1) + \\frac{1}{4}$.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{3x - 2}{x + 1}$ (TXĐ $\\mathbb{R} \\setminus \\{-1\\}$):',
        '- Tiệm cận ngang: $\\lim_{x \\to \\pm\\infty} y = 3 \\Rightarrow$ TCN là $y = 3$.',
        '- Tiệm cận đứng: $\\lim_{x \\to -1^+} y = -\\infty$, $\\lim_{x \\to -1^-} y = +\\infty \\Rightarrow$ TCĐ là $x = -1$.',
        '2. Câu b) $y = \\frac{x^2 + 2x - 1}{2x - 1}$ (TXĐ $\\mathbb{R} \\setminus \\left\\{\\frac{1}{2}\\right\\}$):',
        '- Chia đa thức: $y = \\frac{1}{2}x + \\frac{5}{4} + \\frac{1}{4(2x - 1)}$.',
        '- Tiệm cận đứng: $\\lim_{x \\to (\\frac{1}{2})^+} y = +\\infty$, $\\lim_{x \\to (\\frac{1}{2})^-} y = -\\infty \\Rightarrow$ TCĐ là $x = \\frac{1}{2}$.',
        '- Tiệm cận xiên: $\\lim_{x \\to \\pm\\infty} \\left[y - \\left(\\frac{1}{2}x + \\frac{5}{4}\\right)\\right] = \\lim_{x \\to \\pm\\infty} \\frac{1}{4(2x - 1)} = 0 \\Rightarrow$ TCX là $y = \\frac{1}{2}x + \\frac{5}{4}$ (không có TCN).',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-43',
      code: 'Bài 1.43',
      sourceRef: 'SGK Tr.44',
      title: 'Khảo sát sự biến thiên và vẽ đồ thị 3 họ hàm số trọng tâm Chương I',
      level: 'VD',
      promptLines: [
        'Khảo sát sự biến thiên và vẽ đồ thị của các hàm số sau:',
        'a) $y = -x^3 + 6x^2 - 9x + 12$;',
        'b) $y = \\frac{2x - 1}{x + 1}$;',
        'c) $y = \\frac{x^2 - 2x}{x - 1}$.',
      ],
      hints: [
        'Trình bày đủ 3 bước khảo sát cho từng câu và luôn xác định tâm đối xứng $I$ để vẽ đồ thị cân đối.',
        'Câu c) chia đa thức viết $y = x - 1 - \\frac{1}{x - 1}$ thấy ngay hàm luôn đồng biến, không cực trị.',
      ],
      solutionLines: [
        "1. Câu a) $y = -x^3 + 6x^2 - 9x + 12$ (TXĐ $\\mathbb{R}$): $y' = -3(x - 1)(x - 3) = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$. Nghịch biến trên $(-\\infty; 1)$ và $(3; +\\infty)$; đồng biến trên $(1; 3)$. CT tại $(1; 8)$, CĐ tại $(3; 12)$, giao $Oy$ tại $(0; 12)$, tâm đối xứng $I(2; 10)$.",
        "2. Câu b) $y = \\frac{2x - 1}{x + 1}$ (TXĐ $\\mathbb{R} \\setminus \\{-1\\}$): $y' = \\frac{3}{(x + 1)^2} > 0$. Đồng biến trên $(-\\infty; -1)$ và $(-1; +\\infty)$, không có cực trị. TCĐ $x = -1$, TCN $y = 2$, tâm đối xứng $I(-1; 2)$, giao trục tại $(0; -1)$ và $\\left(\\frac{1}{2}; 0\\right)$.",
        "3. Câu c) $y = \\frac{x^2 - 2x}{x - 1} = x - 1 - \\frac{1}{x - 1}$ (TXĐ $\\mathbb{R} \\setminus \\{1\\}$): $y' = 1 + \\frac{1}{(x - 1)^2} > 0$. Đồng biến trên $(-\\infty; 1)$ và $(1; +\\infty)$, không có cực trị. TCĐ $x = 1$, TCX $y = x - 1$, tâm đối xứng $I(1; 0)$, cắt $Ox$ tại $O(0; 0)$ và $(2; 0)$.",
      ],
      svgVisualIds: ['g12-c1-143abc'],
    },
    {
      id: 'essay-1-44',
      code: 'Bài 1.44',
      sourceRef: 'SGK Tr.44',
      title: 'Vật lý quang học: Hệ thức thấu kính hội tụ $\\frac{1}{p} + \\frac{1}{q} = \\frac{1}{f}$ (Hình 1.39)',
      level: 'VD',
      promptLines: [
        'Xét một thấu kính hội tụ có tiêu cự $f$ (Hình 1.39). Khoảng cách $p$ từ vật đến thấu kính liên hệ với khoảng cách $q$ từ ảnh đến thấu kính bởi hệ thức $\\frac{1}{p} + \\frac{1}{q} = \\frac{1}{f}$.',
        'a) Viết công thức tính $q = g(p)$ như một hàm số của biến $p \\in (f; +\\infty)$.',
        'b) Tính các giới hạn $\\lim_{p \\to +\\infty} g(p)$; $\\lim_{p \\to f^+} g(p)$ và giải thích ý nghĩa các kết quả này.',
        'c) Lập bảng biến thiên của hàm số $q = g(p)$ trên khoảng $(f; +\\infty)$.',
      ],
      hints: [
        'Chuyển vế $\\frac{1}{q} = \\frac{1}{f} - \\frac{1}{p} = \\frac{p - f}{fp}$ rồi nghịch đảo.',
        'Đạo hàm theo biến $p$ (xem $f > 0$ là hằng số): $g\'(p) = \\frac{-f^2}{(p - f)^2} < 0$.',
      ],
      solutionLines: [
        '1. Câu a) Từ $\\frac{1}{q} = \\frac{1}{f} - \\frac{1}{p} = \\frac{p - f}{fp}$ với $p > f > 0$, ta rút được $q = g(p) = \\frac{fp}{p - f}$, $p \\in (f; +\\infty)$.',
        '2. Câu b) Tính hai giới hạn tại biên:',
        '- $\\lim_{p \\to +\\infty} g(p) = \\lim_{p \\to +\\infty} \\frac{f}{1 - \\frac{f}{p}} = f$ (TCN $q = f$). Ý nghĩa: Khi vật đặt càng xa thấu kính thì ảnh thật càng tiến sát về tiêu diện ảnh (cách thấu kính một khoảng bằng tiêu cự $f$).',
        '- $\\lim_{p \\to f^+} g(p) = \\lim_{p \\to f^+} \\frac{fp}{p - f} = +\\infty$ (TCĐ $p = f$). Ý nghĩa: Khi đưa vật tiến sát về tiêu điểm $F$ (từ phía ngoài) thì khoảng cách ảnh tăng ra vô cực.',
        "3. Câu c) Đạo hàm $g'(p) = \\frac{f(p - f) - fp}{(p - f)^2} = \\frac{-f^2}{(p - f)^2} < 0$ với mọi $p \\in (f; +\\infty)$. Vậy $q = g(p)$ nghịch biến trên $(f; +\\infty)$ (xem bảng biến thiên bên cạnh).",
      ],
      promptSvgVisualIds: ['g12-c1-h139-lens-only'],
      svgVisualIds: ['g12-c1-144-bbt'],
    },
    {
      id: 'essay-1-45',
      code: 'Bài 1.45',
      sourceRef: 'SGK Tr.44',
      title: 'Dân số học: Hàm tăng trưởng mũ $N(t) = 100e^{0{,}012t}$ và tốc độ tăng dân số',
      level: 'VD',
      promptLines: [
        'Dân số của một quốc gia sau $t$ (năm) kể từ năm 2023 được ước tính bởi $N(t) = 100e^{0{,}012t}$ (triệu người, $0 \\le t \\le 50$).',
        'a) Ước tính dân số vào các năm 2030 và 2035 (làm tròn đến chữ số thập phân thứ ba).',
        'b) Xét chiều biến thiên của hàm số $N(t)$ trên đoạn $[0; 50]$.',
        "c) Đạo hàm $N'(t)$ biểu thị tốc độ tăng dân số (triệu người/năm). Vào năm nào tốc độ tăng dân số là $1{,}6$ triệu người/năm?",
      ],
      hints: [
        'Năm 2030 ứng với $t = 7$; năm 2035 ứng với $t = 12$.',
        'Câu c) tính $N\'(t) = 1{,}2e^{0{,}012t}$ rồi giải phương trình mũ $1{,}2e^{0{,}012t} = 1{,}6$ bằng lôgarit tự nhiên $\\ln$.',
      ],
      solutionLines: [
        '1. Câu a) Dân số năm 2030 ($t = 7$): $N(7) = 100e^{0{,}012 \\cdot 7} = 100e^{0{,}084} \\approx 108{,}763$ (triệu người).',
        '- Dân số năm 2035 ($t = 12$): $N(12) = 100e^{0{,}012 \\cdot 12} = 100e^{0{,}144} \\approx 115{,}488$ (triệu người).',
        "2. Câu b) Đạo hàm trên $[0; 50]$: $N'(t) = 100 \\cdot 0{,}012 e^{0{,}012t} = 1{,}2 e^{0{,}012t} > 0$ với mọi $t \\in [0; 50]$. Do đó hàm số $N(t)$ luôn đồng biến trên đoạn $[0; 50]$ (dân số tăng liên tục từ $100$ triệu đến khoảng $182{,}212$ triệu người).",
        "3. Câu c) Giải $N'(t) = 1{,}6 \\Leftrightarrow 1{,}2 e^{0{,}012t} = 1{,}6 \\Leftrightarrow e^{0{,}012t} = \\frac{4}{3} \\Leftrightarrow t = \\frac{\\ln(4/3)}{0{,}012} \\approx 23{,}97 \\approx 24$ (năm, thỏa mãn $0 \\le t \\le 50$).",
        '- Kết luận: Vào năm $2023 + 24 = 2047$ thì tốc độ tăng dân số của quốc gia đó đạt $1{,}6$ triệu người/năm.',
      ],
      svgVisualIds: ['g12-c1-145-pop'],
    },
    {
      id: 'essay-1-46',
      code: 'Bài 1.46',
      sourceRef: 'SGK Tr.44',
      title: 'Tối ưu hóa kỹ thuật: Kéo đường dây điện từ đất liền ra đảo chi phí nhỏ nhất (Hình 1.40)',
      level: 'VDC',
      promptLines: [
        'Một đường dây điện được nối từ nhà máy điện ở $A$ đến một hòn đảo ở $C$ như Hình 1.40. Khoảng cách $CB = 4\\text{ km}$, bờ biển chạy thẳng từ $A$ đến $B$ dài $10\\text{ km}$.',
        'Chi phí lắp đặt $1\\text{ km}$ dây điện trên biển là $50$ triệu đồng, trên đất liền là $30$ triệu đồng. Xác định vị trí điểm $M$ trên đoạn $AB$ để tổng chi phí lắp đặt nhỏ nhất.',
      ],
      hints: [
        'Đặt $BM = x$ ($0 \\le x \\le 10$): khi đó đoạn trên đất liền là $AM = 10 - x$ và đoạn trên biển là $CM = \\sqrt{x^2 + 16}$.',
        'Lập hàm tổng chi phí $C(x) = 50\\sqrt{x^2 + 16} + 30(10 - x)$ rồi áp dụng quy tắc 3 bước trên đoạn $[0; 10]$.',
      ],
      solutionLines: [
        '1. Đặt $BM = x$ (km), điều kiện $0 \\le x \\le 10$. Chiều dài dây trên đất liền là $AM = 10 - x$ (km) và chiều dài dây trên biển là $CM = \\sqrt{CB^2 + BM^2} = \\sqrt{x^2 + 16}$ (km).',
        '2. Hàm tổng chi phí lắp đặt (triệu đồng): $C(x) = 50\\sqrt{x^2 + 16} + 30(10 - x)$ trên đoạn $[0; 10]$.',
        "3. Đạo hàm: $C'(x) = \\frac{50x}{\\sqrt{x^2 + 16}} - 30 = 0 \\Leftrightarrow 5x = 3\\sqrt{x^2 + 16} \\Leftrightarrow 25x^2 = 9x^2 + 144 \\Leftrightarrow 16x^2 = 144 \\Leftrightarrow x = 3$ (thỏa mãn $x \\in (0; 10)$).",
        '4. So sánh các giá trị trên $[0; 10]$: $C(0) = 500$ (triệu đồng), $C(3) = 50 \\cdot 5 + 30 \\cdot 7 = 460$ (triệu đồng), $C(10) = 50\\sqrt{116} \\approx 538{,}52$ (triệu đồng).',
        '5. Kết luận: Chọn điểm nối $M$ trên đoạn $AB$ cách $B$ đúng $3\\text{ km}$ (tức cách nhà máy $A$ một khoảng $7\\text{ km}$) để tổng chi phí lắp đặt nhỏ nhất bằng $460$ triệu đồng.',
      ],
      promptSvgVisualIds: ['g12-c1-h140-cable-only'],
      svgVisualIds: ['g12-c1-146-cost'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Sơ đồ đảo C và bờ biển Hình 1.40 đã dựng trực tiếp bằng SVG bên trên; bạn có thể Ctrl + V thêm ảnh gốc hoặc ảnh công trình điện biển nếu muốn.',
    },
  ];

  return {
    id: 'chapter-review-c12-ch1',
    gradeCode: '12',
    weekNumber: 0,
    title: 'Bài tập cuối Chương I — Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số',
    subtitle:
      'Trọn bộ Bài tập cuối Chương I (SGK Tr.42–44): 10 câu Trắc nghiệm (1.30 → 1.39) · 7 bài Tự luận (1.40 → 1.46) · 2 Đúng/Sai · 4 Trả lời ngắn.',
    durationMinutes: 60,
    linkedLessonLabel: 'Tổng ôn Chương I (Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
`
);

// ============================================================================
// 3. WIRE CHAPTER I REVIEW INTO learning-path-engine.ts & adaptive-sprint-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-review'")) {
        src = src.replace(
            `} from './grade12-ch1-lesson5';`,
            `} from './grade12-ch1-lesson5';\nimport {\n  buildGrade12Chapter1ChallengeSpec,\n  buildGrade12Chapter1ReviewPack,\n} from './grade12-ch1-review';`
        );

        src = src.replace(
            '  buildGrade12Lesson5Units,\n};',
            '  buildGrade12Lesson5Units,\n  buildGrade12Chapter1ChallengeSpec,\n  buildGrade12Chapter1ReviewPack,\n};'
        );

        src = src.replace(
            `      chapterChallenge: {
        id: 'ch-test-' + ch.id,
        title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
        durationMinutes: 25,
        questions: [buildDefaultPractice(ch.title)],
      },`,
            `      chapterChallenge:
        toc.grade === 12 && ch.id === 'c12-ch1'
          ? buildGrade12Chapter1ChallengeSpec()
          : {
              id: 'ch-test-' + ch.id,
              title: 'Thử thách cuối ' + ch.code + ': ' + ch.title,
              durationMinutes: 25,
              questions: [buildDefaultPractice(ch.title)],
            },`
        );

        writeFile(rel, src);
    }
}

{
    const rel = 'src/modules/knowledge-tree/adaptive-sprint-engine.ts';
    let src = readClean(rel);

    if (!src.includes('getRichChapterReviewPack')) {
        src = src.replace(
            "import { buildGrade12Lesson5PracticePack } from './grade12-ch1-lesson5';",
            "import { buildGrade12Lesson5PracticePack } from './grade12-ch1-lesson5';\nimport { buildGrade12Chapter1ReviewPack } from './grade12-ch1-review';"
        );

        src = src.replace(
            'export function getLessonPracticeCounts(',
            `export function getRichChapterReviewPack(chapterId: string): WeeklyChallengePack | null {
  if (chapterId === 'c12-ch1') {
    return buildGrade12Chapter1ReviewPack();
  }
  return null;
}

export function getLessonPracticeCounts(`
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 4. WIRE FULL 4-TAB CHAPTER REVIEW ARENA INTO KnowledgeTreeHubClient.tsx
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    if (!src.includes('getRichChapterReviewPack')) {
        src = src.replace(
            `import {
  getLessonPracticeCounts,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';`,
            `import {
  getLessonPracticeCounts,
  getRichChapterReviewPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';`
        );

        src = src.replace('aurelia_knowledge_tree_paths_v9', 'aurelia_knowledge_tree_paths_v10');

        // Add memo for activeChapterRichPack
        src = src.replace(
            '  const activeLessonRichPack = useMemo(',
            `  const activeChapterRichPack = useMemo(
    () => (activeChapter ? getRichChapterReviewPack(activeChapter.id) : null),
    [activeChapter]
  );

  const activeLessonRichPack = useMemo(`
        );

        // Upgrade Chapter Challenge render block to use full WeeklyChallengeArena when rich review pack exists
        src = src.replace(
            `) : chapterChallengeOpen && activeChapter ? (
          <div className="space-y-4 rounded-2xl border border-amber-400/45 bg-[#131D2E] p-5">`,
            `) : chapterChallengeOpen && activeChapter && activeChapterRichPack ? (
          <WeeklyChallengeArena
            key={activeChapterRichPack.id}
            pack={activeChapterRichPack}
            initialTab="mcq"
            onBackToLesson={() => setChapterChallengeOpen(false)}
            backLabel="Quay lại Bài học"
            badgeText={activeGrade.label + ' · Bài tập cuối ' + activeChapter.code}
          />
        ) : chapterChallengeOpen && activeChapter ? (
          <div className="space-y-4 rounded-2xl border border-amber-400/45 bg-[#131D2E] p-5">`
        );

        // Show rich count badge in Đấu trường Định kỳ dropdown & Mục lục drawer
        src = src.replace(
            `                    <span>Thử thách cuối {activeChapter.code}</span>
                    <span className="font-mono text-[10px] opacity-75">25p</span>`,
            `                    <span>Bài tập cuối {activeChapter.code}</span>
                    <span className="font-mono text-[10px] opacity-75">
                      {activeChapterRichPack
                        ? activeChapterRichPack.mcqQuestions.length + 'TN · ' + activeChapterRichPack.essayExercises.length + 'TL'
                        : '25p'}
                    </span>`
        );

        src = src.replace(
            '<span>Thử thách cuối {ch.code}</span>',
            '<span>Bài tập &amp; Thử thách cuối {ch.code}</span>'
        );

        writeFile(rel, src);
    }
}

// ============================================================================
// 5. VITEST UNIT TESTS FOR STEP 29 (COMPLETE CHAPTER I REVIEW 1.30 -> 1.46)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step29-grade12-ch1-review.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import { buildFullCurriculumCatalog } from '@/modules/knowledge-tree/learning-path-engine';
import { getRichChapterReviewPack } from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 29 — Complete Grade 12 End-of-Chapter I Review (Bài 1.30 -> 1.46)', () => {
  it('contains all 10 textbook MCQ items (1.30 -> 1.39) with verified answers and SVG figures', () => {
    const pack = getRichChapterReviewPack('c12-ch1');
    expect(pack).not.toBeNull();
    expect(pack!.mcqQuestions).toHaveLength(10);
    expect(pack!.mcqQuestions.map((q) => q.id)).toEqual([
      'c1-rev-130',
      'c1-rev-131',
      'c1-rev-132',
      'c1-rev-133',
      'c1-rev-134',
      'c1-rev-135',
      'c1-rev-136',
      'c1-rev-137',
      'c1-rev-138',
      'c1-rev-139',
    ]);

    // Verify exact answer keys for 1.30 -> 1.39 (B, A, D, C, B, B, D, D, B, D)
    expect(pack!.mcqQuestions.map((q) => q.correctIndex)).toEqual([
      1, 0, 3, 2, 1, 1, 3, 3, 1, 3,
    ]);

    // Verify SVG figures attached directly beside prompts of 1.37, 1.38, 1.39
    expect(pack!.mcqQuestions[7].promptSvgVisualId).toBe('g12-c1-bbt-137');
    expect(pack!.mcqQuestions[8].promptSvgVisualId).toBe('g12-c1-h137-138');
    expect(pack!.mcqQuestions[9].promptSvgVisualId).toBe('g12-c1-h138-139');
  });

  it('contains all 7 textbook Essay exercises (1.40 -> 1.46) with prompt/solution SVG split', () => {
    const pack = getRichChapterReviewPack('c12-ch1')!;
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.40',
      'Bài 1.41',
      'Bài 1.42',
      'Bài 1.43',
      'Bài 1.44',
      'Bài 1.45',
      'Bài 1.46',
    ]);

    const b144 = pack.essayExercises.find((e) => e.code === 'Bài 1.44');
    const b146 = pack.essayExercises.find((e) => e.code === 'Bài 1.46');
    expect(b144?.promptSvgVisualIds).toEqual(['g12-c1-h139-lens-only']);
    expect(b144?.svgVisualIds).toEqual(['g12-c1-144-bbt']);
    expect(b146?.promptSvgVisualIds).toEqual(['g12-c1-h140-cable-only']);
    expect(b146?.svgVisualIds).toEqual(['g12-c1-146-cost']);
  });

  it('wires Chapter I challenge into the full catalog and grades short answers accurately', () => {
    const catalog = buildFullCurriculumCatalog();
    const ch1 = catalog.find((g) => g.gradeCode === '12')!.chapters[0];
    expect(ch1.chapterChallenge.questions).toHaveLength(10);

    expect(isShortAnswerCorrect('1,25', 1.25, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('12', 12, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2047', 2047, 0.5)).toBe(true);
    expect(isShortAnswerCorrect('460', 460, 0.01)).toBe(true);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Chapter I review', () => {
    const serialized = JSON.stringify(getRichChapterReviewPack('c12-ch1'));
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 29 (TRON BO BAI TAP CUOI CHUONG I: 1.30->1.46 + 9 BO SVG + KHEP KIN CHUONG I) ===');