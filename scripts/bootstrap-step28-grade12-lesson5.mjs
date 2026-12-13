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
// 1. ADD LESSON 5 SVG PLOTS, RIVER DIAGRAM H.1.35 & VARIATION TABLES
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes('function RiverCrossingH135Svg')) {
        const helpers = String.raw`
function RiverCrossingH135Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.35 (Tr.38) · Sơ đồ chèo thuyền từ A sang D (6 km/h) rồi chạy bộ đến B (8 km/h)
      </div>
      <svg viewBox="0 0 360 220" className="mx-auto w-full max-w-[360px] select-none">
        {/* River water band */}
        <rect x="86" y="16" width="114" height="188" fill="#0EA5E9" fillOpacity="0.18" />
        {/* Left & Right River Banks */}
        <line x1="86" y1="16" x2="86" y2="204" stroke="#38BDF8" strokeWidth="2.2" />
        <line x1="200" y1="16" x2="200" y2="204" stroke="#38BDF8" strokeWidth="2.2" />

        {/* Width indicator 3 km */}
        <line x1="86" y1="30" x2="200" y2="30" stroke="#94A3B8" strokeDasharray="3 3" strokeWidth="1.2" />
        <text x="143" y="25" textAnchor="middle" fill="#F1ECE1" fontSize="11" fontWeight="700">3 km</text>

        {/* Reference AC, AB, and optimal path AD -> DB */}
        <line x1="86" y1="54" x2="200" y2="54" stroke="#34D399" strokeDasharray="4 3" strokeWidth="1.4" />
        <line x1="86" y1="54" x2="200" y2="188" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1.2" />
        <line x1="86" y1="54" x2="200" y2="112" stroke="#E6C24A" strokeWidth="2.5" />
        <line x1="200" y1="112" x2="200" y2="188" stroke="#FB7185" strokeWidth="2.8" />

        {/* Points A, C, D, B */}
        <circle cx="86" cy="54" r="4.5" fill="#E6C24A" />
        <text x="72" y="58" textAnchor="end" fill="#E6C24A" fontSize="12" fontWeight="700">A</text>

        <circle cx="200" cy="54" r="4" fill="#34D399" />
        <text x="212" y="58" fill="#34D399" fontSize="12" fontWeight="700">C</text>

        <circle cx="200" cy="112" r="4.5" fill="#E6C24A" />
        <text x="212" y="116" fill="#E6C24A" fontSize="12" fontWeight="700">D</text>

        <circle cx="200" cy="188" r="4.5" fill="#FB7185" />
        <text x="212" y="192" fill="#FB7185" fontSize="12" fontWeight="700">B</text>

        {/* Dimension labels x and 8 km */}
        <text x="214" y="87" fill="#38BDF8" fontSize="11" fontWeight="700" fontStyle="italic">x</text>
        <line x1="248" y1="54" x2="248" y2="188" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="242" y1="54" x2="254" y2="54" stroke="#94A3B8" strokeWidth="1.2" />
        <line x1="242" y1="188" x2="254" y2="188" stroke="#94A3B8" strokeWidth="1.2" />
        <text x="260" y="125" fill="#F1ECE1" fontSize="11" fontWeight="700">8 km</text>

        {/* Legend */}
        <text x="143" y="96" textAnchor="middle" fill="#E6C24A" fontSize="10" fontWeight="600">Chèo: 6 km/h</text>
        <text x="292" y="160" textAnchor="middle" fill="#FB7185" fontSize="10" fontWeight="600">Chạy: 8 km/h</text>
        <text x="292" y="176" textAnchor="middle" fill="#94A3B8" fontSize="9.5">Tối ưu: x ≈ 3,40 km</text>
      </svg>
    </div>
  );
}

function Cylinder1LiterVd5Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Ví dụ 5 (Tr.37) · Hộp hình trụ thể tích 1 lít = 1 000 cm³ (Diện tích toàn phần nhỏ nhất khi h = 2r)
      </div>
      <svg viewBox="0 0 380 196" className="mx-auto w-full max-w-[380px] select-none">
        <path d="M 118 44 L 118 148 A 62 18 0 0 0 242 148 L 242 44" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        <path d="M 118 148 A 62 18 0 0 1 242 148" fill="none" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <ellipse cx="180" cy="44" rx="62" ry="18" fill="#E6C24A" fillOpacity="0.22" stroke="#E6C24A" strokeWidth="1.8" />
        <circle cx="180" cy="44" r="3" fill="#E6C24A" />
        <line x1="180" y1="44" x2="242" y2="44" stroke="#E6C24A" strokeWidth="1.6" />
        <text x="211" y="37" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700">r ≈ 5,42 cm</text>
        <line x1="268" y1="44" x2="268" y2="148" stroke="#34D399" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="262" y1="44" x2="274" y2="44" stroke="#34D399" strokeWidth="1.4" />
        <line x1="262" y1="148" x2="274" y2="148" stroke="#34D399" strokeWidth="1.4" />
        <text x="280" y="100" fill="#34D399" fontSize="11.5" fontWeight="700">h ≈ 10,84 cm</text>
        <text x="180" y="102" textAnchor="middle" fill="#F1ECE1" fontSize="11">V = πr²h = 1 000 cm³</text>
        <text x="180" y="184" textAnchor="middle" fill="#94A3B8" fontSize="10.5">S_min đạt khi chiều cao bằng đường kính đáy (h = 2r)</text>
      </svg>
    </div>
  );
}

export function MathSvgVisual`;

        src = src.replace('export function MathSvgVisual', helpers);
    }

    if (!src.includes("case 'g12-b5-vd1-projectile':")) {
        const lesson5Cases = String.raw`    case 'g12-b5-vd1-projectile':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 1 (Tr.34) · Quỹ đạo độ cao h(t) = 2 + 24,5t - 4,9t² (Chạm đất tại t ≈ 5,08 s)',
            xMin: -0.3,
            xMax: 5.6,
            yMin: -2.5,
            yMax: 38,
            xLabel: 't (s)',
            yLabel: 'h (m)',
            fn: (t) => (t >= 0 && t <= 5.085 ? 2 + 24.5 * t - 4.9 * t * t : null),
            xTicks: [0, 1, 2, 3, 4, 5],
            yTicks: [10, 20, 30],
            keyPoints: [
              { x: 0, y: 2, label: 'h(0)=2m', dx: 6, dy: -6 },
              { x: 2.5, y: 32.625, label: 'Đỉnh (2,5 s; 32,625 m)', dx: -48, dy: -10, guide: true },
              { x: 5.08, y: 0, label: 'Chạm đất (5,08 s)', dx: -72, dy: -10 },
            ],
          }}
        />
      );

    case 'g12-b5-vd2-yeast':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 2 (Tr.34–35) · Quần thể nấm men P(t) = 25 / (0,25 + e⁻⁰·⁷⁵ᵗ) (t ≥ 0 giờ)',
            xMin: -0.4,
            xMax: 8.5,
            yMin: -6,
            yMax: 112,
            xLabel: 't (giờ)',
            yLabel: 'P(t)',
            fn: (t) => (t >= 0 ? 25 / (0.25 + Math.exp(-0.75 * t)) : null),
            xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            yTicks: [20, 40, 60, 80, 100],
            horizontalAsymptote: { y: 100, label: 'Ngưỡng bão hòa TCN: P = 100 tế bào' },
            keyPoints: [{ x: 0, y: 20, label: 'P(0) = 20 tế bào', dx: 8, dy: 4 }],
          }}
        />
      );

    case 'g12-b5-h134-pollution':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 4 (Tr.35–36) · C(x) = 300x / (100 - x) trên [0; 100)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '100', dyMark: '||', yLeftTop: '+∞' },
              ],
              intervals: [{ sign: '+', trend: 'up' }],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.34 (Tr.36) · Chi phí xử lý khí thải C(x) = 300x / (100 - x) (triệu đồng)',
              xMin: -8,
              xMax: 115,
              yMin: -40,
              yMax: 950,
              xLabel: 'x (%)',
              yLabel: 'C (tr)',
              fn: (x) => (x >= 0 && x < 98.5 ? (300 * x) / (100 - x) : null),
              xTicks: [0, 20, 40, 60, 80, 100],
              yTicks: [200, 400, 600, 800],
              verticalAsymptotes: [{ x: 100, label: 'TCĐ: x = 100%', labelSide: 'left' }],
              keyPoints: [
                { x: 50, y: 300, label: '(50%; 300 tr)', dx: -26, dy: -12, guide: true },
                { x: 75, y: 900, label: '(75%; 900 tr)', dx: -72, dy: 14, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-lt1-bp':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Luyện tập 1 (Tr.36) · Huyết áp tâm thu P(t) = (25t² + 125) / (t² + 1) (mmHg, 0 ≤ t ≤ 10)',
            xMin: -0.5,
            xMax: 10.6,
            yMin: 10,
            yMax: 135,
            xLabel: 't (s)',
            yLabel: 'P (mmHg)',
            fn: (t) => (t >= 0 && t <= 10 ? (25 * t * t + 125) / (t * t + 1) : null),
            xTicks: [0, 2, 4, 5, 6, 8, 10],
            yTicks: [25, 50, 75, 100, 125],
            horizontalAsymptote: { y: 25, label: 'y = 25 mmHg' },
            keyPoints: [
              { x: 0, y: 125, label: 'P(0) = 125', dx: 8, dy: 4 },
              { x: 5, y: 750 / 26, label: "t = 5 s: P'(5) ≈ -1,48", dx: -16, dy: -14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-vd5-cylinder':
      return (
        <div className="space-y-3">
          <Cylinder1LiterVd5Svg />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 5 (Tr.37) · S(r) = 2πr² + 2000/r trên (0; +∞)',
              points: [
                { xLabel: '0', yTop: '+∞' },
                { xLabel: '∛(500/π)', dyMark: '0', yBottom: 'S_min ≈ 553,6' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-h135-river-only':
      return <RiverCrossingH135Svg />;

    case 'g12-b5-h135-river':
      return (
        <div className="space-y-3">
          <RiverCrossingH135Svg />
          <FunctionPlotSvg
            config={{
              title: 'Đồ thị thời gian T(x) = √(x² + 9)/6 + (8 - x)/8 (giờ) trên [0; 8]',
              xMin: -0.4,
              xMax: 8.6,
              yMin: 1.25,
              yMax: 1.56,
              xLabel: 'x (km)',
              yLabel: 'T (h)',
              fn: (x) => (x >= 0 && x <= 8 ? Math.sqrt(x * x + 9) / 6 + (8 - x) / 8 : null),
              xTicks: [0, 2, 4, 6, 8],
              yTicks: [1.3, 1.4, 1.5],
              keyPoints: [
                { x: 9 / Math.sqrt(7), y: 1 + Math.sqrt(7) / 8, label: 'Min (3,40 km; 1,33 h)', dx: -36, dy: -14, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-vd6-stadium':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 6 (Tr.38–39) · Doanh thu R(p) = -300p² + 57 000p (nghìn đồng)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '95', dyMark: '0', yTop: '2 707 500' },
                { xLabel: '190', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Đồ thị doanh thu bán vé R(p) (triệu đồng) theo giá vé p (nghìn đồng)',
              xMin: -10,
              xMax: 200,
              yMin: -150,
              yMax: 3100,
              xLabel: 'p (k)',
              yLabel: 'R (tr)',
              fn: (p) => (p >= 0 && p <= 190 ? (-300 * p * p + 57000 * p) / 1000 : null),
              xTicks: [0, 50, 95, 150, 190],
              yTicks: [1000, 2000, 2707],
              keyPoints: [
                { x: 95, y: 2707.5, label: 'Max (95k; 2 707,5 tr)', dx: -44, dy: -12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-h136-blender':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 7 (Tr.39) · Lợi nhuận P(x) = -0,3x³ + 36x² + 1800x - 48000',
              points: [
                { xLabel: '0', yBottom: '-48 000' },
                { xLabel: '100', dyMark: '0', yTop: '192 000' },
                { xLabel: '+∞', yBottom: '-∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.36 (Tr.40) · Đồ thị lợi nhuận máy xay sinh tố P(x) (triệu đồng, x ≥ 0)',
              xMin: -10,
              xMax: 180,
              yMin: -65,
              yMax: 220,
              xLabel: 'x (chiếc)',
              yLabel: 'P (tr)',
              fn: (x) => (x >= 0 && x <= 165 ? (-0.3 * x * x * x + 36 * x * x + 1800 * x - 48000) / 1000 : null),
              xTicks: [0, 20, 60, 100, 140, 160],
              yTicks: [-48, 50, 100, 150, 192],
              keyPoints: [
                { x: 0, y: -48, label: '(0; -48 tr)', dx: 8, dy: 4 },
                { x: 20, y: 0, label: 'Hòa vốn x = 20', dx: 8, dy: -8 },
                { x: 100, y: 192, label: 'Max (100; 192 tr)', dx: -36, dy: -12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b5-126-particle':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.26 (Tr.40) · Tọa độ hạt y(t) = t³ - 12t + 3 trên [0; 3,5] (Đổi chiều tại t = 2 s)',
            xMin: -0.2,
            xMax: 3.8,
            yMin: -16,
            yMax: 6,
            xLabel: 't (s)',
            yLabel: 'y (m)',
            fn: (t) => (t >= 0 ? t * t * t - 12 * t + 3 : null),
            xTicks: [0, 1, 2, 3],
            yTicks: [-13, -6, 3],
            keyPoints: [
              { x: 0, y: 3, label: 'y(0) = 3', dx: 6, dy: -6 },
              { x: 2, y: -13, label: 'Đổi chiều (2; -13)', dx: -26, dy: 14, guide: true },
              { x: 3, y: -6, label: 'y(3) = -6', dx: 6, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-128-apartment':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.28 (Tr.41) · Doanh thu cho thuê chung cư R(p) = -10p² + 180p (triệu đồng)',
            xMin: 7.5,
            xMax: 18.5,
            yMin: -40,
            yMax: 890,
            xLabel: 'p (tr)',
            yLabel: 'R (tr)',
            fn: (p) => (p >= 8 && p <= 18 ? -10 * p * p + 180 * p : null),
            xTicks: [8, 9, 12, 15, 18],
            yTicks: [200, 400, 600, 810],
            keyPoints: [
              { x: 8, y: 800, label: '(8 tr; 800 tr)', dx: 6, dy: 16 },
              { x: 9, y: 810, label: 'Max (9 tr; 810 tr)', dx: 8, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b5-129-demand':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.29 (Tr.41) · Đồ thị sản lượng bán x(p) = 35 400/p - 100 trên (0; 354]',
            xMin: -20,
            xMax: 390,
            yMin: -30,
            yMax: 520,
            xLabel: 'p (k)',
            yLabel: 'x (sp)',
            fn: (p) => (p >= 58 && p <= 354 ? 35400 / p - 100 : null),
            xTicks: [0, 100, 200, 240, 300, 354],
            yTicks: [100, 200, 300, 400, 500],
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: p = 0' }],
            keyPoints: [
              { x: 240, y: 47.5, label: '(240k; 47,5 sp)', dx: -20, dy: -14, guide: true },
              { x: 354, y: 0, label: '(354k; 0)', dx: -36, dy: -10 },
            ],
          }}
        />
      );

    default:`;

        src = src.replace('    default:', lesson5Cases);
    }

    writeFile(rel, src);
}

// ============================================================================
// 2. DEDICATED MODULE FOR GRADE 12 LESSON 5 (4 UNITS + FULL END-OF-LESSON PACK)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-lesson5.ts',
    String.raw`import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';
import type {
  EssayExerciseItem,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WeeklyChallengePack,
} from './grade12-week1-challenge';

export function buildGrade12Lesson5Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d1-p1',
      label: 'Ví dụ 1c (SGK Tr.34)',
      prompt: 'Một vật phóng thẳng đứng lên trên có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ (m, $t \\ge 0$ giây). Vận tốc của vật sau $2$ giây là:',
      promptSvgVisualId: 'g12-b5-vd1-projectile',
      options: ['$4{,}9\\text{ m/s}$', '$19{,}6\\text{ m/s}$', '$-4{,}9\\text{ m/s}$', '$31{,}4\\text{ m/s}$'],
      correctIndex: 0,
      explanation: "Vận tốc tức thời là $v(t) = h'(t) = 24{,}5 - 9{,}8t$. Tại $t = 2$, ta có $v(2) = 24{,}5 - 9{,}8 \\cdot 2 = 4{,}9\\text{ m/s}$.",
    },
    {
      id: 'g12-b5-d1-p2',
      label: 'Luyện tập 1 (SGK Tr.36)',
      prompt: 'Huyết áp tâm thu của một người được cho bởi $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$ (mmHg, $0 \\le t \\le 10$ giây). Tốc độ thay đổi của huyết áp sau $5$ giây kể từ khi máu rời tim là:',
      options: [
        '$-\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$',
        '$\\frac{250}{169} \\approx 1{,}48\\text{ mmHg/giây}$',
        '$-\\frac{1000}{26} \\approx -38{,}46\\text{ mmHg/giây}$',
        '$28{,}85\\text{ mmHg/giây}$',
      ],
      correctIndex: 0,
      explanation: "Viết $P(t) = 25 + \\frac{100}{t^2 + 1} \\Rightarrow P'(t) = \\frac{-200t}{(t^2 + 1)^2}$. Thay $t = 5$: $P'(5) = \\frac{-1000}{676} = -\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$.",
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d2-p1',
      label: 'Ví dụ 3 (SGK Tr.35)',
      prompt: 'Hàm chi phí sản xuất $x$ đơn vị hàng hóa là $C(x) = 30\\,000 + 300x - 2{,}5x^2 + 0{,}125x^3$ (nghìn đồng). Chi phí biên tại $x = 200$ bằng bao nhiêu và mang ý nghĩa gì?',
      options: [
        '$14\\,300$ nghìn đồng — xấp xỉ chi phí sản xuất thêm đơn vị hàng hóa thứ $201$',
        '$14\\,300$ nghìn đồng — tổng chi phí sản xuất $200$ đơn vị hàng hóa',
        '$14\\,372{,}625$ nghìn đồng — chi phí trung bình của mỗi sản phẩm',
        '$990\\,000$ nghìn đồng — chi phí sản xuất đơn vị thứ $200$',
      ],
      correctIndex: 0,
      explanation: "Hàm chi phí biên là $C'(x) = 300 - 5x + 0{,}375x^2 \\Rightarrow C'(200) = 14\\,300$ nghìn đồng, xấp xỉ chi phí sản xuất thêm sản phẩm thứ $201$.",
    },
    {
      id: 'g12-b5-d2-p2',
      label: 'Ví dụ 7 (SGK Tr.39–40)',
      prompt: 'Quan sát đồ thị lợi nhuận máy xay sinh tố $P(x) = -0{,}3x^3 + 36x^2 + 1800x - 48000$ (Hình 1.36). Sản lượng tối thiểu để hòa vốn và sản lượng cho lợi nhuận lớn nhất lần lượt là:',
      promptSvgVisualId: 'g12-b5-h136-blender',
      options: [
        'Hòa vốn: $20$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 100$ chiếc',
        'Hòa vốn: $48$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 100$ chiếc',
        'Hòa vốn: $20$ chiếc; lợi nhuận tối đa tại $x = 200$ chiếc',
        'Hòa vốn: $100$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 150$ chiếc',
      ],
      correctIndex: 0,
      explanation: 'Từ Hình 1.36: $P(20) = 0$ (cần ít nhất $20$ chiếc để hòa vốn) và cực đại tại $x = 100$ cho $P(100) = 192\\,000$ nghìn đồng ($192$ triệu đồng).',
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d3-p1',
      label: 'Chú ý Ví dụ 5 (SGK Tr.37)',
      prompt: 'Để sản xuất một chiếc hộp hình trụ kín hai đáy có thể tích $V$ không đổi sao cho diện tích bề mặt (chi phí vật liệu) nhỏ nhất, tỉ số giữa chiều cao $h$ và bán kính đáy $r$ phải bằng:',
      options: ['$\\frac{h}{r} = 2$ (chiều cao bằng đường kính đáy)', '$\\frac{h}{r} = 1$ (chiều cao bằng bán kính đáy)', '$\\frac{h}{r} = \\pi$', '$\\frac{h}{r} = \\frac{1}{2}$'],
      correctIndex: 0,
      explanation: "Diện tích $S(r) = 2\\pi r^2 + \\frac{2V}{r}$ đạt cực tiểu khi $S'(r) = 4\\pi r - \\frac{2V}{r^2} = 0 \\Leftrightarrow V = 2\\pi r^3$. Vì $V = \\pi r^2 h$ nên $h = 2r$.",
    },
    {
      id: 'g12-b5-d3-p2',
      label: 'Luyện tập 2 (SGK Tr.38 — Hình 1.35)',
      prompt: 'Anh An chèo thuyền từ $A$ trên bờ sông thẳng rộng $3\\text{ km}$ (vận tốc $6\\text{ km/h}$) đến điểm $D$ giữa $C$ và $B$ ($CB = 8\\text{ km}$, đặt $CD = x$) rồi chạy bộ đến $B$ (vận tốc $8\\text{ km/h}$). Vị trí $D$ để đến $B$ sớm nhất cách $C$ một khoảng bằng:',
      promptSvgVisualId: 'g12-b5-h135-river-only',
      options: ['$x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$', '$x = 4\\text{ km}$', '$x = 0\\text{ km}$ (chèo thẳng sang $C$)', '$x = 8\\text{ km}$ (chèo thẳng tới $B$)'],
      correctIndex: 0,
      explanation: "Thời gian $T(x) = \\frac{\\sqrt{x^2 + 9}}{6} + \\frac{8 - x}{8}$ có $T'(x) = 0 \\Leftrightarrow 4x = 3\\sqrt{x^2 + 9} \\Leftrightarrow 7x^2 = 81 \\Leftrightarrow x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$.",
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d4-p1',
      label: 'Ví dụ 6 (SGK Tr.33 & 38)',
      prompt: 'Sân vận động sức chứa $55\\,000$ khán giả: giá $100$ nghìn/vé có $27\\,000$ khán giả; cứ giảm $10$ nghìn/vé tăng thêm $3\\,000$ khán giả. Giá vé tối ưu để doanh thu bán vé lớn nhất là:',
      options: ['$95$ nghìn đồng/vé', '$90$ nghìn đồng/vé', '$85$ nghìn đồng/vé', '$100$ nghìn đồng/vé'],
      correctIndex: 0,
      explanation: "Số khán giả theo giá vé $p$ là $x = -300p + 57\\,000$. Doanh thu $R(p) = -300p^2 + 57\\,000p$ đạt cực đại tại $p = 95$ nghìn đồng ($R_{\\max} = 2\\,707{,}5$ triệu đồng).",
    },
    {
      id: 'g12-b5-d4-p2',
      label: 'Vận dụng Ti vi (SGK Tr.40)',
      prompt: 'Bán $1\\,000$ ti vi/tuần với giá $14$ triệu/chiếc; cứ giảm $500$ nghìn đồng bán thêm $100$ ti vi/tuần. Với hàm chi phí $C(x) = 12\\,000 - 3x$ (triệu đồng), nhà sản xuất nên đặt giá bán bao nhiêu để lợi nhuận hằng tuần lớn nhất?',
      options: ['$8$ triệu đồng/chiếc', '$9{,}5$ triệu đồng/chiếc', '$11$ triệu đồng/chiếc', '$10{,}5$ triệu đồng/chiếc'],
      correctIndex: 0,
      explanation: "Hàm cầu $p(x) = 19 - 0{,}005x$. Lợi nhuận $P(x) = x(19 - 0{,}005x) - (12\\,000 - 3x) = -0{,}005x^2 + 22x - 12\\,000$ đạt cực đại tại $x = 2\\,200 \\Rightarrow p = 19 - 0{,}005(2200) = 8$ triệu đồng.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b5-d1',
    problemTypeTitle: 'Dạng 1: Tốc độ thay đổi tức thời trong Vật lý, Sinh học và Y học',
    theoryContent: 'Ý nghĩa thực tiễn của đạo hàm như tốc độ thay đổi tức thời của một đại lượng.',
    methodSections: [
      {
        heading: '1. Tốc độ thay đổi trung bình và tốc độ thay đổi tức thời (SGK Tr.33)',
        lines: [
          'Với đại lượng $y = f(x)$, khi $x$ thay đổi từ $x_1$ đến $x_2$ ($\\Delta x = x_2 - x_1$, $\\Delta y = f(x_2) - f(x_1)$):',
          '- Tốc độ thay đổi trung bình trên $[x_1; x_2]$ là $\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_2) - f(x_1)}{x_2 - x_1}$.',
          "- Tốc độ thay đổi tức thời tại $x_1$ chính là đạo hàm $f'(x_1) = \\lim_{\\Delta x \\to 0} \\frac{\\Delta y}{\\Delta x}$.",
        ],
        calloutTitle: 'Bốn ứng dụng kinh điển của đạo hàm trong khoa học tự nhiên',
        calloutLines: [
          "- Vật lý: Vận tốc tức thời $v(t) = s'(t)$; gia tốc tức thời $a(t) = v'(t) = s''(t)$.",
          "- Hóa học: Với nồng độ $C(t)$ của chất phản ứng, $C'(t)$ là tốc độ phản ứng tức thời.",
          "- Sinh học: Với số cá thể $P(t)$ của quần thể, $P'(t)$ là tốc độ tăng trưởng tức thời.",
          '- Chú ý dấu: $f\'(t) > 0$ nghĩa là đại lượng đang tăng; $f\'(t) < 0$ nghĩa là đại lượng đang giảm (hay chuyển động ngược chiều dương).',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ liên môn chuẩn SGK Trang 34–36 (Ví dụ 1 vật phóng, Ví dụ 2 nấm men, Luyện tập 1 huyết áp).',
    examples: [
      {
        id: 'g12-b5-d1-ex1',
        label: 'Ví dụ 1 · VD1 SGK (Tr.34)',
        title: 'Vật lý: Vận tốc, độ cao cực đại và thời điểm chạm đất của vật phóng thẳng đứng',
        prompt: 'Độ cao (mét) của vật phóng thẳng đứng từ độ cao $2\\text{ m}$ với vận tốc đầu $24{,}5\\text{ m/s}$ là $h(t) = 2 + 24{,}5t - 4{,}9t^2$. a) Tìm vận tốc sau $2\\text{ s}$. b) Khi nào đạt độ cao lớn nhất? c) Khi nào chạm đất và vận tốc lúc chạm đất?',
        solutionLines: [
          "1. Câu a) Vận tốc tức thời là $v(t) = h'(t) = 24{,}5 - 9{,}8t$ (m/s). Sau $2$ giây: $v(2) = 24{,}5 - 9{,}8 \\cdot 2 = 4{,}9\\text{ m/s}$.",
          '2. Câu b) Hàm bậc hai $h(t)$ có $a = -4{,}9 < 0$ đạt cực đại tại $t = -\\frac{b}{2a} = 2{,}5\\text{ s}$ với độ cao cực đại $h(2{,}5) = 32{,}625\\text{ m}$.',
          '3. Câu c) Vật chạm đất khi $h(t) = 0 \\Leftrightarrow -4{,}9t^2 + 24{,}5t + 2 = 0 \\Rightarrow t \\approx 5{,}08\\text{ s}$ (vì $t > 0$).',
          '4. Vận tốc lúc chạm đất: $v(5{,}08) = 24{,}5 - 9{,}8 \\cdot 5{,}08 = -25{,}284\\text{ m/s}$ (dấu âm chứng tỏ vật chuyển động hướng xuống, ngược chiều dương đã chọn).',
        ],
        svgVisualId: 'g12-b5-vd1-projectile',
      },
      {
        id: 'g12-b5-d1-ex2',
        label: 'Ví dụ 2 · VD2 SGK (Tr.34–35)',
        title: 'Sinh học: Xác định tham số và xu hướng dài hạn của quần thể nấm men',
        prompt: 'Số lượng quần thể nấm men mô hình hóa bởi $P(t) = \\frac{a}{b + e^{-0{,}75t}}$ ($t$ giờ). Tại $t = 0$, quần thể có $20$ tế bào và tăng với tốc độ $12$ tế bào/giờ. Tìm $a, b$ và nêu điều gì xảy ra về lâu dài.',
        solutionLines: [
          "1. Tính đạo hàm tốc độ tăng trưởng: $P'(t) = \\frac{0{,}75a e^{-0{,}75t}}{(b + e^{-0{,}75t})^2}$ ($t \\ge 0$).",
          '2. Từ $P(0) = 20$ và $P\'(0) = 12$ lập hệ: $\\frac{a}{b + 1} = 20$ và $\\frac{0{,}75a}{(b + 1)^2} = 12$.',
          '3. Thay $a = 20(b + 1)$ vào phương trình dưới: $\\frac{15}{b + 1} = 12 \\Rightarrow b = \\frac{1}{4}$ và $a = 25$.',
          "4. Với $a = 25, b = \\frac{1}{4}$, luôn có $P'(t) > 0$ và $\\lim_{t \\to +\\infty} P(t) = \\frac{25}{1/4} = 100$. Vậy quần thể luôn tăng nhưng không vượt quá ngưỡng $100$ tế bào.",
        ],
        svgVisualId: 'g12-b5-vd2-yeast',
      },
      {
        id: 'g12-b5-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.36)',
        title: 'Y học: Tính tốc độ thay đổi huyết áp tâm thu $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$',
        prompt: 'Huyết áp tâm thu $P$ (mmHg) được cho bởi $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$ ($0 \\le t \\le 10$ giây). Tính tốc độ thay đổi của huyết áp sau $5$ giây kể từ khi máu rời tim.',
        solutionLines: [
          '1. Tách gọn biểu thức: $P(t) = \\frac{25(t^2 + 1) + 100}{t^2 + 1} = 25 + \\frac{100}{t^2 + 1}$.',
          "2. Tốc độ thay đổi tức thời là $P'(t) = \\frac{-200t}{(t^2 + 1)^2}$ (mmHg/giây).",
          "3. Thay $t = 5$: $P'(5) = \\frac{-200 \\cdot 5}{(25 + 1)^2} = -\\frac{1000}{676} = -\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$.",
          '4. Kết luận: Tại thời điểm $t = 5$ giây, huyết áp tâm thu đang giảm với tốc độ khoảng $1{,}48\\text{ mmHg/giây}$.',
        ],
        svgVisualId: 'g12-b5-lt1-bp',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b5-d2',
    problemTypeTitle: 'Dạng 2: Chi phí biên, Doanh thu & Lợi nhuận biên trong Kinh tế và Môi trường',
    theoryContent: 'Khái niệm chi phí biên C\'(x), doanh thu biên R\'(x), lợi nhuận biên P\'(x) và khảo sát đồ thị kinh tế.',
    methodSections: [
      {
        heading: '1. Bốn hàm số nền tảng trong Kinh tế học vi mô (SGK Tr.34 & 38)',
        lines: [
          '- Hàm chi phí $C(x)$: tổng chi phí sản xuất $x$ đơn vị hàng hóa. Đạo hàm $C\'(x)$ gọi là chi phí biên — xấp xỉ chi phí sản xuất thêm đơn vị thứ $x + 1$ (tức $C\'(x) \\approx C(x + 1) - C(x)$).',
          '- Hàm cầu (hàm giá) $p(x)$: giá bán mỗi đơn vị khi bán $x$ đơn vị (thường là hàm giảm theo $x$).',
          '- Hàm doanh thu $R(x) = x \\cdot p(x)$ và doanh thu biên $R\'(x)$.',
          '- Hàm lợi nhuận $P(x) = R(x) - C(x)$ và lợi nhuận biên $P\'(x)$.',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ chuẩn SGK Trang 35–40 (Ví dụ 3 chi phí biên, Ví dụ 4 khí thải, Ví dụ 7 máy xay sinh tố).',
    examples: [
      {
        id: 'g12-b5-d2-ex1',
        label: 'Ví dụ 1 · VD3 SGK (Tr.35)',
        title: 'Chi phí biên $C\'(200)$ và so sánh với chi phí sản xuất đơn vị thứ $201$',
        prompt: 'Chi phí sản xuất $x$ đơn vị hàng hóa là $C(x) = 30\\,000 + 300x - 2{,}5x^2 + 0{,}125x^3$ (nghìn đồng). a) Tìm hàm chi phí biên. b) Tính $C\'(200)$ và nêu ý nghĩa. c) So sánh $C\'(200)$ với $C(201) - C(200)$.',
        solutionLines: [
          "1. Câu a) Hàm chi phí biên là $C'(x) = 300 - 5x + 0{,}375x^2$.",
          "2. Câu b) $C'(200) = 300 - 5 \\cdot 200 + 0{,}375 \\cdot 200^2 = 14\\,300$ (nghìn đồng). Ý nghĩa: chi phí để sản xuất thêm đơn vị hàng hóa thứ $201$ xấp xỉ $14\\,300$ nghìn đồng ($14{,}3$ triệu đồng).",
          '3. Câu c) Chi phí thực tế sản xuất đơn vị thứ $201$: $C(201) - C(200) = 1\\,004\\,372{,}625 - 990\\,000 = 14\\,372{,}625$ (nghìn đồng), rất xấp xỉ giá trị $C\'(200) = 14\\,300$.',
        ],
      },
      {
        id: 'g12-b5-d2-ex2',
        label: 'Ví dụ 2 · VD4 SGK (Tr.35–36)',
        title: 'Môi trường: Khảo sát chi phí xử lý $x\\%$ khí thải $C(x) = \\frac{300x}{100 - x}$ (Hình 1.34)',
        prompt: 'Chi phí loại bỏ $x\\%$ chất gây ô nhiễm không khí từ khí thải nhà máy là $C(x) = \\frac{300x}{100 - x}$ (triệu đồng, $0 \\le x < 100$). Khảo sát sự biến thiên, vẽ đồ thị và giải thích vì sao không thể loại bỏ $100\\%$ chất ô nhiễm.',
        solutionLines: [
          "1. Với $x \\in [0; 100)$, ta có $C'(x) = \\frac{30\\,000}{(100 - x)^2} > 0 \\Rightarrow$ hàm số luôn đồng biến trên $[0; 100)$.",
          '2. Tiệm cận đứng: $\\lim_{x \\to 100^-} C(x) = +\\infty \\Rightarrow$ TCĐ là $x = 100$.',
          '3. Câu a) Khi $x$ tăng, chi phí cần bỏ ra $C(x)$ luôn tăng.',
          '4. Câu b) Vì $\\lim_{x \\to 100^-} C(x) = +\\infty$ (và $C(x)$ không xác định tại $x = 100$), nhà máy không thể loại bỏ $100\\%$ chất gây ô nhiễm dù bỏ ra bao nhiêu chi phí đi nữa.',
        ],
        svgVisualId: 'g12-b5-h134-pollution',
      },
      {
        id: 'g12-b5-d2-ex3',
        label: 'Ví dụ 3 · VD7 SGK (Tr.39–40)',
        title: 'Phân tích điểm hòa vốn và đỉnh lợi nhuận máy xay sinh tố (Hình 1.36)',
        prompt: 'Lợi nhuận hằng tháng khi bán $x$ chiếc máy xay sinh tố là $P(x) = -0{,}3x^3 + 36x^2 + 1800x - 48000$ (nghìn đồng, $x \\ge 0$). a) Cần sản xuất ít nhất bao nhiêu chiếc để hòa vốn? b) Tìm lợi nhuận lớn nhất và trả lời có nên sản xuất $200$ chiếc/tháng không?',
        solutionLines: [
          "1. Đạo hàm: $P'(x) = -0{,}9x^2 + 72x + 1800 = 0 \\Leftrightarrow x = 100$ (vì $x \\ge 0$). Hàm đồng biến trên $[0; 100)$, nghịch biến trên $(100; +\\infty)$.",
          '2. Cực đại tại $x = 100$ với $P(100) = 192\\,000$ nghìn đồng ($192$ triệu đồng).',
          '3. Câu a) Đồ thị xuất phát tại $(0; -48\\,000)$ (đang lỗ) và cắt trục $Ox$ lần đầu tại $x = 20$ ($P(20) = 0$). Vậy cần sản xuất ít nhất $20$ chiếc/tháng để hòa vốn.',
          '4. Câu b) Lợi nhuận lớn nhất là $192$ triệu đồng/tháng khi sản xuất đúng $100$ chiếc. Không nên sản xuất $200$ chiếc vì khi $x > 100$ lợi nhuận giảm mạnh (tại $x = 200$ bị lỗ $648$ triệu đồng).',
        ],
        svgVisualId: 'g12-b5-h136-blender',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b5-d3',
    problemTypeTitle: 'Dạng 3: Bài toán Tối ưu hóa Hình học & Chuyển động (Quy trình 3 bước)',
    theoryContent: 'Quy trình 3 bước giải bài toán tối ưu hóa đại lượng hình học, thời gian và khoảng cách.',
    methodSections: [
      {
        heading: '1. Quy trình 3 bước giải bài toán tối ưu hóa (SGK Tr.36–37)',
        lines: [
          '1. Bước 1: Xác định đại lượng $Q$ cần làm cho lớn nhất hoặc nhỏ nhất và biểu diễn $Q$ qua các đại lượng khác trong bài toán.',
          '2. Bước 2: Chọn một ẩn thích hợp $x$, biểu diễn tất cả các đại lượng còn lại theo $x$ để đưa về hàm một biến $Q = Q(x)$ và tìm tập xác định (miền điều kiện thực tế) của $Q(x)$.',
          '3. Bước 3: Tìm giá trị lớn nhất hoặc giá trị nhỏ nhất của $Q(x)$ bằng đạo hàm (lập BBT hoặc quy tắc 3 bước trên đoạn) rồi kết luận rõ ràng kèm đơn vị.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán tối ưu kinh điển SGK Trang 37–38 (Ví dụ 5 hộp hình trụ 1 lít & Luyện tập 2 chèo thuyền qua sông).',
    examples: [
      {
        id: 'g12-b5-d3-ex1',
        label: 'Ví dụ 1 · VD5 SGK (Tr.37)',
        title: 'Hình học không gian: Hộp hình trụ thể tích $1$ lít tốn ít vật liệu nhất',
        prompt: 'Một nhà sản xuất cần làm những hộp đựng hình trụ có thể tích $1\\text{ lít}$ ($1\\,000\\text{ cm}^3$). Tìm bán kính đáy $r$ và chiều cao $h$ (cm, làm tròn đến 2 chữ số thập phân) để diện tích toàn phần (chi phí vật liệu) nhỏ nhất.',
        solutionLines: [
          '1. Đổi $1\\text{ lít} = 1\\,000\\text{ cm}^3$. Từ $V = \\pi r^2 h = 1\\,000 \\Rightarrow h = \\frac{1\\,000}{\\pi r^2}$ ($r > 0$).',
          '2. Hàm diện tích toàn phần: $S(r) = 2\\pi r^2 + 2\\pi rh = 2\\pi r^2 + \\frac{2\\,000}{r}$ ($r > 0$).',
          "3. Đạo hàm: $S'(r) = 4\\pi r - \\frac{2\\,000}{r^2} = 0 \\Leftrightarrow \\pi r^3 = 500 \\Leftrightarrow r = \\sqrt[3]{\\frac{500}{\\pi}} \\approx 5{,}42\\text{ cm}$.",
          '4. Từ bảng biến thiên, $S(r)$ nhỏ nhất khi $r \\approx 5{,}42\\text{ cm}$ và $h = \\frac{1\\,000}{\\pi r^2} = 2r \\approx 10{,}84\\text{ cm}$ (chiều cao bằng đường kính đáy).',
        ],
        svgVisualId: 'g12-b5-vd5-cylinder',
        needsIllustration: true,
        illustrationHint: 'Hình trụ 3D và BBT đã dựng sẵn bằng SVG; bạn có thể Ctrl + V ảnh hộp/lon thực tế nếu muốn.',
      },
      {
        id: 'g12-b5-d3-ex2',
        label: 'Ví dụ 2 · Luyện tập 2 (Tr.38)',
        title: 'Chuyển động tối ưu thời gian: Anh An chèo thuyền qua sông và chạy bộ (Hình 1.35)',
        prompt: 'Anh An chèo thuyền từ $A$ trên bờ sông thẳng rộng $3\\text{ km}$ (vận tốc $6\\text{ km/h}$) tới điểm $D$ nằm giữa $C$ và $B$ ($CB = 8\\text{ km}$) rồi chạy bộ tới $B$ (vận tốc $8\\text{ km/h}$). Tìm vị trí $D$ để đến $B$ sớm nhất.',
        solutionLines: [
          '1. Đặt $CD = x$ (km), điều kiện $0 \\le x \\le 8$. Khi đó quãng đường chèo thuyền là $AD = \\sqrt{x^2 + 9}$ và quãng đường chạy bộ là $DB = 8 - x$.',
          '2. Tổng thời gian di chuyển: $T(x) = \\frac{\\sqrt{x^2 + 9}}{6} + \\frac{8 - x}{8}$ (giờ) trên đoạn $[0; 8]$.',
          "3. Đạo hàm: $T'(x) = \\frac{x}{6\\sqrt{x^2 + 9}} - \\frac{1}{8} = 0 \\Leftrightarrow 4x = 3\\sqrt{x^2 + 9} \\Leftrightarrow 7x^2 = 81 \\Leftrightarrow x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$ (thuộc $(0; 8)$).",
          '4. So sánh: $T(0) = 1{,}5\\text{ h}$, $T(8) \\approx 1{,}424\\text{ h}$, $T\\left(\\frac{9\\sqrt{7}}{7}\\right) = 1 + \\frac{\\sqrt{7}}{8} \\approx 1{,}33\\text{ h}$. Vậy anh An nên cập bờ tại điểm $D$ cách $C$ khoảng $3{,}40\\text{ km}$ về phía hạ lưu.',
        ],
        svgVisualId: 'g12-b5-h135-river',
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b5-d4',
    problemTypeTitle: 'Dạng 4: Bài toán Tối ưu hóa Doanh thu & Lợi nhuận từ Hàm cầu tuyến tính',
    theoryContent: 'Phương pháp lập hàm cầu bậc nhất từ khảo sát tăng/giảm giá để tối ưu doanh thu và lợi nhuận.',
    methodSections: [
      {
        heading: '1. Kỹ thuật lập hàm cầu bậc nhất p = ax + b (SGK Tr.38 & 40)',
        lines: [
          'Khi bài toán cho biết ở mức giá $p_1$ bán được $x_1$ sản phẩm, và cứ thay đổi giá $\\Delta p$ thì lượng bán đổi $\\Delta x$:',
          '1. Viết phương trình đường thẳng đi qua hai điểm $(x_1; p_1)$ và $(x_2; p_2)$: $p - p_1 = \\frac{p_2 - p_1}{x_2 - x_1}(x - x_1)$ (hoặc đặt số lần tăng/giảm giá làm ẩn phụ).',
          '2. Lập hàm doanh thu $R = p \\cdot x$ và hàm lợi nhuận $P = R - C(x)$ theo đúng một biến ($x$ hoặc $p$), kiểm tra điều kiện ràng buộc (như sức chứa sân vận động, số căn hộ tối đa).',
          '3. Tìm cực đại của hàm bậc hai/bậc ba vừa lập rồi suy ngược ra mức giá tối ưu.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán kinh tế kinh điển SGK (Ví dụ 6 giá vé sân vận động & Vận dụng bán ti vi màn hình phẳng).',
    examples: [
      {
        id: 'g12-b5-d4-ex1',
        label: 'Ví dụ 1 · Mở đầu & VD6 (Tr.33 & 38–39)',
        title: 'Đặt giá vé bóng đá tối ưu doanh thu cho sân vận động $55\\,000$ chỗ',
        prompt: 'Sân vận động có sức chứa $55\\,000$ khán giả. Giá vé $100$ nghìn đồng thì có $27\\,000$ khán giả; cứ giảm thêm $10$ nghìn đồng có thêm $3\\,000$ khán giả. Nên đặt giá vé bao nhiêu để doanh thu lớn nhất?',
        solutionLines: [
          '1. Gọi $p$ (nghìn đồng) là giá vé và $x$ là số khán giả. Đường thẳng hàm cầu đi qua $(27\\,000; 100)$ và $(30\\,000; 90)$:',
          '- $p - 100 = -\\frac{1}{300}(x - 27\\,000) \\Rightarrow x = -300p + 57\\,000$ (với $0 < x \\le 55\\,000 \\Leftrightarrow \\frac{20}{3} \\le p < 190$).',
          '2. Hàm doanh thu: $R(p) = p \\cdot x = -300p^2 + 57\\,000p$ (nghìn đồng).',
          "3. Đạo hàm: $R'(p) = -600p + 57\\,000 = 0 \\Leftrightarrow p = 95$ (nghìn đồng, lúc đó $x = 28\\,500 \\le 55\\,000$ thỏa mãn sức chứa).",
          '4. Kết luận: Đặt giá vé $95$ nghìn đồng/vé thì doanh thu lớn nhất đạt $2\\,707{,}5$ triệu đồng.',
        ],
        svgVisualId: 'g12-b5-vd6-stadium',
        needsIllustration: true,
        illustrationHint: 'Đồ thị doanh thu & BBT đã dựng sẵn bằng SVG; bạn có thể Ctrl + V ảnh sân vận động bóng đá (Tr.33) ngay kế bên.',
      },
      {
        id: 'g12-b5-d4-ex2',
        label: 'Ví dụ 2 · Vận dụng Ti vi (Tr.40)',
        title: 'Tối ưu doanh thu và lợi nhuận khi giảm giá bán ti vi màn hình phẳng',
        prompt: 'Bán $1\\,000$ ti vi/tuần với giá $14$ triệu đồng/chiếc; cứ giảm $500$ nghìn đồng bán thêm $100$ ti vi/tuần. a) Tìm hàm cầu. b) Cần giảm giá bao nhiêu để doanh thu lớn nhất? c) Với chi phí $C(x) = 12\\,000 - 3x$ (triệu đồng), đặt giá bao nhiêu để lợi nhuận lớn nhất?',
        solutionLines: [
          '1. Câu a) Đường thẳng hàm cầu $p(x)$ (triệu đồng) qua $(1\\,000; 14)$ và $(1\\,100; 13{,}5)$ có hệ số góc $\\frac{-0{,}5}{100} = -0{,}005$: $p(x) = 14 - 0{,}005(x - 1\\,000) = 19 - 0{,}005x$ ($0 \\le x \\le 3\\,800$).',
          "2. Câu b) Doanh thu $R(x) = x(19 - 0{,}005x) = 19x - 0{,}005x^2$; $R'(x) = 19 - 0{,}01x = 0 \\Leftrightarrow x = 1\\,900$ chiếc. Giá bán tối ưu là $p(1\\,900) = 9{,}5$ triệu đồng $\\Rightarrow$ cần giảm $14 - 9{,}5 = 4{,}5$ triệu đồng/chiếc.",
          "3. Câu c) Lợi nhuận $P(x) = R(x) - C(x) = (19x - 0{,}005x^2) - (12\\,000 - 3x) = -0{,}005x^2 + 22x - 12\\,000$.",
          "4. Đạo hàm $P'(x) = -0{,}01x + 22 = 0 \\Leftrightarrow x = 2\\,200$ chiếc. Giá bán tương ứng để lợi nhuận lớn nhất là $p(2\\,200) = 19 - 0{,}005 \\cdot 2\\,200 = 8$ triệu đồng/chiếc (lợi nhuận $12\\,200$ triệu đồng/tuần).",
        ],
        needsIllustration: true,
        illustrationHint: 'Bạn có thể Ctrl + V thêm hình minh họa ti vi hoặc biểu đồ lợi nhuận vào khung này nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson5Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b5',
    title: 'Thử thách cuối Bài 5: Ứng dụng đạo hàm vào thực tiễn (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b5-q1',
        label: 'Câu 1 · Bài 1.26c (Tr.40)',
        prompt: 'Một hạt chuyển động trên trục thẳng đứng có tọa độ $y(t) = t^3 - 12t + 3$ (mét, $t \\ge 0$ giây). Tổng quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$ bằng:',
        options: ['$23\\text{ m}$', '$9\\text{ m}$', '$16\\text{ m}$', '$7\\text{ m}$'],
        correctIndex: 0,
        explanation: "Vì $v(t) = 3t^2 - 12 = 0 \\Leftrightarrow t = 2 \\in (0; 3)$, hạt đổi chiều tại $t = 2$. Quãng đường $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.",
      },
      {
        id: 'ch-b5-q2',
        label: 'Câu 2 · Bài 1.26d (Tr.40)',
        prompt: 'Với chuyển động $y(t) = t^3 - 12t + 3$ ($t \\ge 0$), trong khoảng thời gian nào hạt tăng tốc (tốc độ $|v(t)|$ tăng)?',
        options: ['$(2; +\\infty)$', '$(0; 2)$', '$(0; +\\infty)$', '$(0; 3)$'],
        correctIndex: 0,
        explanation: 'Hạt tăng tốc khi vận tốc $v(t) = 3t^2 - 12$ và gia tốc $a(t) = 6t$ cùng dấu. Do $a(t) > 0$ với mọi $t > 0$, hạt tăng tốc khi $v(t) > 0 \\Leftrightarrow t > 2$.',
      },
      {
        id: 'ch-b5-q3',
        label: 'Câu 3 · Bài 1.27b (Tr.41)',
        prompt: 'Hàm chi phí sản xuất (trăm nghìn đồng) là $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$. Giá trị chi phí biên $C\'(100)$ bằng:',
        options: ['$2{,}5$ trăm nghìn đồng', '$52{,}5$ trăm nghìn đồng', '$2{,}53$ triệu đồng', '$102{,}5$ trăm nghìn đồng'],
        correctIndex: 0,
        explanation: "Hàm chi phí biên $C'(x) = 50 - x + 0{,}00525x^2 \\Rightarrow C'(100) = 50 - 100 + 52{,}5 = 2{,}5$ trăm nghìn đồng ($250\\,000$ đồng).",
      },
      {
        id: 'ch-b5-q4',
        label: 'Câu 4 · Bài 1.28 (Tr.41)',
        prompt: 'Khu chung cư có $100$ căn hộ: giá thuê $8$ triệu/tháng kín phòng; cứ tăng giá thêm $100$ nghìn đồng thì có thêm $1$ căn bị bỏ trống. Giá thuê mỗi căn để doanh thu lớn nhất là:',
        options: ['$9$ triệu đồng/tháng', '$8{,}5$ triệu đồng/tháng', '$10$ triệu đồng/tháng', '$9{,}5$ triệu đồng/tháng'],
        correctIndex: 0,
        explanation: "Số căn thuê theo giá $p$ (triệu đồng) là $180 - 10p$. Doanh thu $R(p) = -10p^2 + 180p$ đạt cực đại $810$ triệu/tháng tại $p = 9$ triệu đồng.",
      },
      {
        id: 'ch-b5-q5',
        label: 'Câu 5 · Bài 1.29a (Tr.41)',
        prompt: 'Cho hàm cầu $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$, $p$ tính bằng nghìn đồng). Tập xác định của hàm số ngược $x = x(p)$ là:',
        options: ['$(0; 354]$', '$(0; +\\infty)$', '$[0; 354]$', '$(100; 354]$'],
        correctIndex: 0,
        explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100 \\ge 0$ và $p > 0$ suy ra $0 < p \\le 354$, tức tập xác định là $(0; 354]$.',
      },
    ],
  };
}

export function buildGrade12Lesson5PracticePack(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson5Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'b5-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.26 (SGK Tr.40)',
      stem: 'Một hạt chuyển động trên một trục thẳng đứng chiều dương hướng lên trên có tọa độ $y(t) = t^3 - 12t + 3$ (mét, $t \\ge 0$ giây). Xét tính đúng sai của bốn mệnh đề sau:',
      svgVisualId: 'g12-b5-126-particle',
      statements: [
        {
          key: 'a',
          text: 'Hàm vận tốc và hàm gia tốc của hạt lần lượt là $v(t) = 3t^2 - 12$ (m/s) và $a(t) = 6t$ (m/s²).',
          isTrue: true,
          explanation: "Ta có $v(t) = y'(t) = 3t^2 - 12$ và $a(t) = v'(t) = 6t$.",
        },
        {
          key: 'b',
          text: 'Hạt chuyển động đi xuống trong khoảng thời gian $0 \\le t < 2$ và đi lên khi $t > 2$.',
          isTrue: true,
          explanation: 'Trên $[0; 2)$ có $v(t) < 0$ (ngược chiều dương, đi xuống); trên $(2; +\\infty)$ có $v(t) > 0$ (đi lên).',
        },
        {
          key: 'c',
          text: 'Tổng quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$ bằng $9\\text{ m}$.',
          isTrue: false,
          explanation: 'Sai: $9\\text{ m}$ chỉ là độ lớn độ dịch chuyển $|y(3) - y(0)|$. Do hạt đổi chiều tại $t = 2$, quãng đường thực tế là $16 + 7 = 23\\text{ m}$.',
        },
        {
          key: 'd',
          text: 'Hạt giảm tốc trên khoảng $(0; 2)$ và tăng tốc trên khoảng $(2; +\\infty)$.',
          isTrue: true,
          explanation: 'Trên $(0; 2)$, $v(t) < 0$ và $a(t) > 0$ trái dấu nên giảm tốc; trên $(2; +\\infty)$, $v(t) > 0$ và $a(t) > 0$ cùng dấu nên tăng tốc.',
        },
      ],
    },
    {
      id: 'b5-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.28 & 1.29 (SGK Tr.41)',
      stem: 'Xét hai mô hình kinh tế: quản lý cho thuê $100$ căn hộ chung cư (Bài 1.28) và hàm cầu sản phẩm $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$, Bài 1.29). Kiểm tra tính đúng sai:',
      svgVisualId: 'g12-b5-128-apartment',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị doanh thu chung cư đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh minh họa tòa nhà chung cư kế bên.',
      statements: [
        {
          key: 'a',
          text: 'Ở Bài 1.28, nếu đặt giá thuê $9$ triệu đồng/tháng thì có $10$ căn hộ bị bỏ trống và doanh thu đạt cực đại $810$ triệu đồng/tháng.',
          isTrue: true,
          explanation: 'Tăng từ $8$ lên $9$ triệu là tăng $10$ lần $100$ nghìn nên có $10$ căn trống, còn $90$ căn thuê: $90 \\cdot 9 = 810$ triệu đồng.',
        },
        {
          key: 'b',
          text: 'Ở Bài 1.28, cho thuê kín cả $100$ căn hộ ở mức $8$ triệu đồng sẽ đem lại doanh thu cao nhất.',
          isTrue: false,
          explanation: 'Sai: ở mức $8$ triệu doanh thu chỉ là $800$ triệu đồng/tháng, thấp hơn mức tối ưu $810$ triệu đồng/tháng tại $9$ triệu.',
        },
        {
          key: 'c',
          text: 'Ở Bài 1.29, khi giá bán $p = 240$ nghìn đồng thì số lượng đơn vị sản phẩm bán được là $x(240) = 47{,}5$.',
          isTrue: true,
          explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100$, thay $p = 240$ thu được $147{,}5 - 100 = 47{,}5$.',
        },
        {
          key: 'd',
          text: 'Ở Bài 1.29, hàm $x(p)$ đồng biến trên $(0; 354]$ nghĩa là giá càng cao thì bán càng nhiều sản phẩm.',
          isTrue: false,
          explanation: "Sai: $x'(p) = -\\frac{35\\,400}{p^2} < 0$ nên hàm $x(p)$ nghịch biến — giá tăng thì sản lượng bán giảm.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'b5-sa-1',
      label: 'Câu 1 · Bài 1.26c (SGK Tr.40)',
      prompt: 'Tính tổng quãng đường (mét) hạt chuyển động theo phương trình $y(t) = t^3 - 12t + 3$ đi được trong khoảng thời gian $0 \\le t \\le 3$.',
      expectedValue: 23,
      tolerance: 0.01,
      displayAnswer: '23',
      unit: 'm',
      explanation: 'Hạt đổi chiều tại $t = 2$: $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.',
    },
    {
      id: 'b5-sa-2',
      label: 'Câu 2 · Bài 1.27b (SGK Tr.41)',
      prompt: 'Cho hàm chi phí $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$ (trăm nghìn đồng). Tính giá trị chi phí biên $C\'(100)$ (đơn vị: trăm nghìn đồng).',
      expectedValue: 2.5,
      tolerance: 0.01,
      displayAnswer: '2,5',
      unit: 'trăm nghìn đồng',
      explanation: "Ta có $C'(x) = 50 - x + 0{,}00525x^2 \\Rightarrow C'(100) = 50 - 100 + 52{,}5 = 2{,}5$ trăm nghìn đồng.",
    },
    {
      id: 'b5-sa-3',
      label: 'Câu 3 · Bài 1.28 (SGK Tr.41)',
      prompt: 'Với khu chung cư $100$ căn hộ (giá $8$ triệu kín phòng, tăng mỗi $100$ nghìn thêm $1$ phòng trống), doanh thu lớn nhất mỗi tháng đạt bao nhiêu triệu đồng?',
      expectedValue: 810,
      tolerance: 0.01,
      displayAnswer: '810',
      unit: 'triệu đồng',
      explanation: 'Đặt giá tối ưu $p = 9$ triệu đồng thì có $90$ căn được thuê, doanh thu tối đa là $90 \\cdot 9 = 810$ triệu đồng/tháng.',
    },
    {
      id: 'b5-sa-4',
      label: 'Câu 4 · Bài 1.29a (SGK Tr.41)',
      prompt: 'Với hàm cầu $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$), tính số đơn vị sản phẩm $x$ bán được khi giá bán $p = 240$ nghìn đồng.',
      expectedValue: 47.5,
      tolerance: 0.01,
      displayAnswer: '47,5',
      unit: 'đơn vị sản phẩm',
      explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100$, thay $p = 240$ ta được $x(240) = 147{,}5 - 100 = 47{,}5$.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-26',
      code: 'Bài 1.26',
      sourceRef: 'SGK Tr.40',
      title: 'Chuyển động thẳng đứng của hạt: Vận tốc, gia tốc, quãng đường & tăng/giảm tốc',
      level: 'VD',
      promptLines: [
        'Giả sử một hạt chuyển động trên một trục thẳng đứng chiều dương hướng lên trên sao cho tọa độ của hạt (đơn vị: mét) tại thời điểm $t$ (giây) là $y = t^3 - 12t + 3$, $t \\ge 0$.',
        'a) Tìm các hàm vận tốc và gia tốc.',
        'b) Khi nào hạt chuyển động lên trên và khi nào hạt chuyển động xuống dưới?',
        'c) Tìm quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$.',
        'd) Khi nào hạt tăng tốc? Khi nào hạt giảm tốc?',
      ],
      hints: [
        'Câu c) cẩn thận bẫy đổi chiều: giải $v(t) = 0$ tìm mốc $t = 2 \\in (0; 3)$ rồi cộng riêng quãng đường trên $[0; 2]$ và $[2; 3]$.',
        'Câu d) nhớ tiêu chuẩn tăng tốc khi $v(t) \\cdot a(t) > 0$ (cùng dấu) và giảm tốc khi $v(t) \\cdot a(t) < 0$ (trái dấu).',
      ],
      solutionLines: [
        "1. Câu a) Hàm vận tốc là $v(t) = y'(t) = 3t^2 - 12$ (m/s); hàm gia tốc là $a(t) = v'(t) = 6t$ (m/s²).",
        '2. Câu b) Với $t \\ge 0$, giải $v(t) = 0 \\Leftrightarrow t = 2$. Hạt chuyển động lên trên ($v(t) > 0$) khi $t > 2$; chuyển động xuống dưới ($v(t) < 0$) khi $0 \\le t < 2$.',
        '3. Câu c) Tính tọa độ tại các mốc: $y(0) = 3$, $y(2) = -13$, $y(3) = -6$.',
        '- Do hạt đổi chiều tại $t = 2$, tổng quãng đường đi được trên $[0; 3]$ là $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.',
        '4. Câu d) Với $t > 0$ luôn có $a(t) = 6t > 0$. Trên $(0; 2)$ có $v(t) < 0$ và $a(t) > 0$ (trái dấu) $\\Rightarrow$ hạt giảm tốc. Trên $(2; +\\infty)$ có $v(t) > 0$ và $a(t) > 0$ (cùng dấu) $\\Rightarrow$ hạt tăng tốc.',
      ],
      svgVisualIds: ['g12-b5-126-particle'],
    },
    {
      id: 'essay-1-27',
      code: 'Bài 1.27',
      sourceRef: 'SGK Tr.41',
      title: 'Kinh tế: Hàm chi phí biên $C\'(100)$ và đối chiếu đơn vị hàng hóa thứ $101$',
      level: 'TH',
      promptLines: [
        'Giả sử chi phí (tính bằng trăm nghìn đồng) để sản xuất $x$ đơn vị của một loại hàng hóa là $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$.',
        'a) Tìm hàm chi phí biên.',
        "b) Tìm $C'(100)$ và giải thích ý nghĩa của nó.",
        "c) So sánh $C'(100)$ với chi phí sản xuất đơn vị hàng hóa thứ $101$.",
      ],
      hints: [
        'Chi phí biên là đạo hàm $C\'(x)$; chi phí thực tế sản xuất đơn vị hàng hóa thứ $101$ là hiệu $C(101) - C(100)$.',
        'Chú ý đơn vị của $C(x)$ là trăm nghìn đồng ($1$ trăm nghìn đồng $= 100\\,000$ đồng).',
      ],
      solutionLines: [
        "1. Câu a) Hàm chi phí biên là $C'(x) = 50 - x + 0{,}00525x^2$ (trăm nghìn đồng).",
        "2. Câu b) Thay $x = 100$: $C'(100) = 50 - 100 + 0{,}00525 \\cdot 100^2 = 50 - 100 + 52{,}5 = 2{,}5$ (trăm nghìn đồng, tức $250\\,000$ đồng).",
        '- Ý nghĩa: Chi phí để sản xuất thêm một đơn vị hàng hóa tiếp theo (đơn vị thứ $101$) xấp xỉ $250\\,000$ đồng.',
        '3. Câu c) Tính trực tiếp $C(100) = 24\\,750$ và $C(101) = 24\\,752{,}52675$ (trăm nghìn đồng).',
        '- Chi phí thực tế sản xuất đơn vị hàng hóa thứ $101$ là $C(101) - C(100) = 2{,}52675$ trăm nghìn đồng ($252\\,675$ đồng), rất xấp xỉ với giá trị chi phí biên $C\'(100) = 2{,}5$ trăm nghìn đồng.',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-28',
      code: 'Bài 1.28',
      sourceRef: 'SGK Tr.41',
      title: 'Tối ưu doanh thu cho thuê $100$ căn hộ chung cư',
      level: 'VD',
      promptLines: [
        'Người quản lí một khu chung cư có $100$ căn hộ cho thuê nhận thấy rằng tất cả các căn hộ sẽ có người thuê nếu giá thuê một căn hộ là $8$ triệu đồng/tháng.',
        'Khảo sát thị trường cho thấy cứ mỗi lần tăng giá thuê thêm $100$ nghìn đồng thì có thêm $1$ căn hộ bị bỏ trống. Người quản lí nên đặt giá thuê mỗi căn hộ là bao nhiêu để doanh thu lớn nhất?',
      ],
      hints: [
        'Đặt giá thuê là $p$ (triệu đồng, $8 \\le p \\le 18$) hoặc đặt số lần tăng $100$ nghìn đồng là $k$ ($0 \\le k \\le 100$).',
        'Biểu diễn doanh thu $R = (\\text{số căn thuê}) \\times (\\text{giá thuê})$ thành hàm bậc hai rồi tìm cực đại.',
      ],
      solutionLines: [
        '1. Gọi $p$ (triệu đồng) là giá thuê mỗi căn hộ mỗi tháng ($8 \\le p \\le 18$).',
        '2. Số lần tăng $0{,}1$ triệu đồng là $\\frac{p - 8}{0{,}1} = 10(p - 8)$, nên số căn hộ bị bỏ trống là $10(p - 8)$ và số căn hộ được thuê là $100 - 10(p - 8) = 180 - 10p$.',
        '3. Hàm doanh thu hằng tháng (triệu đồng): $R(p) = p(180 - 10p) = -10p^2 + 180p$ trên đoạn $[8; 18]$.',
        "4. Đạo hàm: $R'(p) = -20p + 180 = 0 \\Leftrightarrow p = 9 \\in (8; 18)$. Tính $R(8) = 800$, $R(9) = 810$, $R(18) = 0$.",
        '5. Kết luận: Người quản lí nên đặt giá thuê $9$ triệu đồng/tháng (khi đó có $90$ căn được thuê) để đạt doanh thu lớn nhất là $810$ triệu đồng/tháng.',
      ],
      svgVisualIds: ['g12-b5-128-apartment'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị doanh thu R(p) đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh tòa nhà chung cư minh họa nếu muốn.',
    },
    {
      id: 'essay-1-29',
      code: 'Bài 1.29',
      sourceRef: 'SGK Tr.41',
      title: 'Hàm cầu ngược $x = x(p)$: Khảo sát đồ thị và ý nghĩa giới hạn $\\lim_{p \\to 0^+} x(p)$',
      level: 'VD',
      promptLines: [
        'Giả sử hàm cầu đối với một loại hàng hóa được cho bởi $p = \\frac{354}{1 + 0{,}01x}$, $x \\ge 0$, trong đó $p$ là giá bán (nghìn đồng) và $x$ là số lượng đơn vị sản phẩm đã bán.',
        'a) Tìm công thức tính $x$ như là hàm số của $p$. Tìm tập xác định của hàm số này. Tính số đơn vị sản phẩm đã bán khi giá bán là $240$ nghìn đồng.',
        'b) Khảo sát sự biến thiên và vẽ đồ thị của $x = x(p)$. Từ đồ thị, cho biết số sản phẩm bán được thay đổi thế nào khi $p$ tăng và ý nghĩa thực tiễn của $\\lim_{p \\to 0^+} x(p)$.',
      ],
      hints: [
        'Câu a) rút $1 + 0{,}01x = \\frac{354}{p}$ rồi dùng điều kiện $x \\ge 0$ và $p > 0$ để tìm đúng miền $(0; 354]$.',
        'Câu b) tính $x\'(p) = -\\frac{35\\,400}{p^2} < 0$ và nhận diện tiệm cận đứng $p = 0$.',
      ],
      solutionLines: [
        '1. Câu a) Từ $p = \\frac{354}{1 + 0{,}01x} \\Rightarrow 1 + 0{,}01x = \\frac{354}{p} \\Rightarrow x(p) = \\frac{35\\,400}{p} - 100$.',
        '- Điều kiện $x \\ge 0$ và $p > 0 \\Leftrightarrow \\frac{35\\,400}{p} \\ge 100 \\Leftrightarrow 0 < p \\le 354$. Vậy tập xác định là $D = (0; 354]$.',
        '- Khi giá bán $p = 240$ nghìn đồng: $x(240) = \\frac{35\\,400}{240} - 100 = 147{,}5 - 100 = 47{,}5$ (đơn vị sản phẩm).',
        "2. Câu b) Khảo sát trên $(0; 354]$: $x'(p) = -\\frac{35\\,400}{p^2} < 0$ với mọi $p \\in (0; 354]$ $\\Rightarrow$ hàm nghịch biến trên $(0; 354]$.",
        '- Tiệm cận đứng: $\\lim_{p \\to 0^+} x(p) = +\\infty$ (TCĐ là trục tung $p = 0$); điểm cuối tại $x(354) = 0$.',
        '- Nhận xét thực tiễn: Khi giá bán $p$ tăng thì số lượng sản phẩm bán ra giảm dần (tới $354$ nghìn đồng thì không bán được đơn vị nào). Giới hạn $\\lim_{p \\to 0^+} x(p) = +\\infty$ cho thấy nếu giá bán giảm tiến sát về $0$ (gần như miễn phí) thì lượng cầu sản phẩm tăng vọt không giới hạn.',
      ],
      svgVisualIds: ['g12-b5-129-demand'],
    },
  ];

  return {
    id: 'lesson-pack-c12-b5',
    gradeCode: '12',
    weekNumber: 5,
    title: 'Luyện tập cuối Bài 5: Ứng dụng đạo hàm giải quyết vấn đề thực tiễn',
    subtitle:
      'Trọn bộ Bài tập cuối Bài 5 (SGK Tr.40–41: Bài 1.26 → 1.29) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 5 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
`
);

// ============================================================================
// 3. WIRE LESSON 5 INTO learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-lesson5'")) {
        src = src.replace(
            `} from './grade12-ch1-lesson4';`,
            `} from './grade12-ch1-lesson4';\nimport {\n  buildGrade12Lesson5Challenge,\n  buildGrade12Lesson5Units,\n} from './grade12-ch1-lesson5';`
        );

        src = src.replace(
            '  buildGrade12Lesson4Units,\n};',
            '  buildGrade12Lesson4Units,\n  buildGrade12Lesson5Challenge,\n  buildGrade12Lesson5Units,\n};'
        );
    }

    if (!src.includes('isGrade12Lesson5')) {
        src = src.replace(
            `        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
        const isGrade12Lesson2 = toc.grade === 12 && ls.id === 'c12-b2';
        const isGrade12Lesson3 = toc.grade === 12 && ls.id === 'c12-b3';
        const isGrade12Lesson4 = toc.grade === 12 && ls.id === 'c12-b4';
        const units = isGrade12Lesson1
          ? buildGrade12Lesson1Units()
          : isGrade12Lesson2
            ? buildGrade12Lesson2Units()
            : isGrade12Lesson3
              ? buildGrade12Lesson3Units()
              : isGrade12Lesson4
                ? buildGrade12Lesson4Units()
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
                  : {
                      id: 'ls-test-' + ls.id,
                      title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
                      durationMinutes: 10,
                      questions: [units[0]?.practice ?? buildDefaultPractice(ls.title)],
                    },
          units,
        };`,
            `        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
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
        };`
        );
    }

    writeFile(rel, src);
}

// ============================================================================
// 4. WIRE LESSON 5 INTO adaptive-sprint-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/adaptive-sprint-engine.ts';
    let src = readClean(rel);

    if (!src.includes('buildGrade12Lesson5PracticePack')) {
        src = src.replace(
            "import { buildGrade12Lesson4PracticePack } from './grade12-ch1-lesson4';",
            "import { buildGrade12Lesson4PracticePack } from './grade12-ch1-lesson4';\nimport { buildGrade12Lesson5PracticePack } from './grade12-ch1-lesson5';"
        );

        src = src.replace(
            "  if (lessonId === 'c12-b4') {\n    return buildGrade12Lesson4PracticePack();\n  }",
            "  if (lessonId === 'c12-b4') {\n    return buildGrade12Lesson4PracticePack();\n  }\n  if (lessonId === 'c12-b5') {\n    return buildGrade12Lesson5PracticePack();\n  }"
        );

        writeFile(rel, src);
    } else {
        console.log('[OK] adaptive-sprint-engine.ts da noi Bai 5');
    }
}

// ============================================================================
// 5. BUMP STORAGE KEY TO v9 IN KnowledgeTreeHubClient.tsx
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);
    if (src.includes('aurelia_knowledge_tree_paths_v8')) {
        src = src.replace('aurelia_knowledge_tree_paths_v8', 'aurelia_knowledge_tree_paths_v9');
        writeFile(rel, src);
    }
}

// ============================================================================
// 6. UPDATE STEP 23 FALLBACK TEST TO CHAPTER II LESSON 1 (CHAPTER I IS 100% FULL)
// ============================================================================
{
    const rel = 'tests/knowledge-tree/step23-fullwidth-adaptive-sprint.test.ts';
    if (fs.existsSync(path.join(ROOT, rel))) {
        let src = readClean(rel);
        src = src
            .replace(
                "expect(getRichLessonPracticePack('c12-b5')).toBeNull();",
                "expect(getRichLessonPracticePack('c12-b6')).toBeNull();"
            )
            .replace(
                'const lesson5 = grade12.chapters[0].lessons[4];',
                'const ch2Lesson1 = grade12.chapters[1].lessons[0];'
            )
            .replace(
                'const counts = getLessonPracticeCounts(lesson5);',
                'const counts = getLessonPracticeCounts(ch2Lesson1);'
            )
            .replace(
                "buildAdaptiveSprintPack(grade12, [lesson5.id], 'week', 'all')",
                "buildAdaptiveSprintPack(grade12, [ch2Lesson1.id], 'week', 'all')"
            )
            .replace('Grade 12 Lesson 5', 'Grade 12 Chapter II Lesson 1');
        writeFile(rel, src);
    }
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 28 (LESSON 5 + FULL 5-LESSON CHAPTER I SPRINT)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step28-grade12-lesson5.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson5Challenge,
  buildGrade12Lesson5Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 28 — Grade 12 Lesson 5 (Real-World Applications, Pages 33-41) & Full Chapter I', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 5', () => {
    const units = buildGrade12Lesson5Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[1].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(2);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(2);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson5 = grade12.chapters[0].lessons[4];
    expect(lesson5.id).toBe('c12-b5');
    expect(lesson5.units).toHaveLength(4);
    expect(lesson5.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 4 end-of-lesson exercises (Bài 1.26 -> 1.29) with 4 formats and exact decimal checks', () => {
    const pack = getRichLessonPracticePack('c12-b5');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.26',
      'Bài 1.27',
      'Bài 1.28',
      'Bài 1.29',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('23', 23, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2,5', 2.5, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('810', 810, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('47,5', 47.5, 0.01)).toBe(true);
  });

  it('merges all 5 lessons of Chapter I into one complete deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const fullChapter1 = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3', 'c12-b4', 'c12-b5'],
      'month',
      'all'
    );
    expect(fullChapter1.essayExercises).toHaveLength(29);
    expect(fullChapter1.mcqQuestions).toHaveLength(25);
    expect(fullChapter1.trueFalseQuestions).toHaveLength(10);
    expect(fullChapter1.shortAnswerQuestions).toHaveLength(20);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 5', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson5Units(),
      challenge: buildGrade12Lesson5Challenge(),
      pack: getRichLessonPracticePack('c12-b5'),
    });
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 28 (BAI 5 LOP 12: UNG DUNG THUC TIEN + 10 BO SVG + LUYEN TAP 1.26->1.29 + DU 5/5 BAI CHUONG I) ===');