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
// 1. ADD SVG DIAGRAMS, PLOTS & VARIATION TABLES FOR GRADE 12 LESSON 2 & WEEK 2
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes('function BoxCutDiagramH114Svg')) {
        const extraHelpers = String.raw`
function BoxCutDiagramH114Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.14 · Cắt 4 góc tấm bìa vuông 60 cm để gập hộp không nắp (Vẽ trực tiếp bằng SVG)
      </div>
      <svg viewBox="0 0 500 200" className="mx-auto w-full max-w-[500px] select-none">
        <defs>
          <pattern id="hatch-cut" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#FB7185" strokeWidth="1.5" />
          </pattern>
          <marker id="fold-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <polygon points="0 0, 8 4, 0 8" fill="#E6C24A" />
          </marker>
        </defs>

        {/* Left: 60x60 Cardboard with 4 cut corners */}
        <rect x="34" y="24" width="144" height="144" fill="#131D2E" stroke="#F1ECE1" strokeWidth="1.6" />
        {/* 4 hatched corner squares (x by x) */}
        <rect x="34" y="24" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="146" y="24" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="34" y="136" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        <rect x="146" y="136" width="32" height="32" fill="url(#hatch-cut)" stroke="#FB7185" strokeWidth="1.3" />
        {/* Fold dashed lines */}
        <rect x="66" y="56" width="80" height="80" fill="#E6C24A" fillOpacity="0.1" stroke="#38BDF8" strokeDasharray="4 3" strokeWidth="1.3" />
        <text x="106" y="100" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="600">60 - 2x</text>
        <text x="196" y="100" fill="#E6C24A" fontSize="11" fontWeight="700">60 cm</text>
        <text x="162" y="184" textAnchor="middle" fill="#FB7185" fontSize="11" fontWeight="700">x</text>

        {/* Arrow */}
        <line x1="232" y1="96" x2="280" y2="96" stroke="#E6C24A" strokeWidth="2" markerEnd="url(#fold-arrow)" />
        <text x="256" y="86" textAnchor="middle" fill="#94A3B8" fontSize="10">Gập lên</text>

        {/* Right: Isometric 3D open-top box */}
        {/* Back face */}
        <polygon points="348,58 448,58 448,108 348,108" fill="#1E293B" fillOpacity="0.6" stroke="#64748B" strokeDasharray="3 3" strokeWidth="1.1" />
        {/* Base */}
        <polygon points="304,142 404,142 448,108 348,108" fill="#0B1320" stroke="#38BDF8" strokeWidth="1.3" />
        {/* Front face */}
        <polygon points="304,92 404,92 404,142 304,142" fill="#131D2E" fillOpacity="0.88" stroke="#E6C24A" strokeWidth="1.6" />
        {/* Right face */}
        <polygon points="404,92 448,58 448,108 404,142" fill="#1A2740" fillOpacity="0.88" stroke="#E6C24A" strokeWidth="1.6" />
        {/* Left top rim */}
        <line x1="304" y1="92" x2="348" y2="58" stroke="#E6C24A" strokeWidth="1.6" />

        <text x="354" y="160" textAnchor="middle" fill="#38BDF8" fontSize="11" fontWeight="600">60 - 2x</text>
        <text x="462" y="88" fill="#FB7185" fontSize="11" fontWeight="700">x</text>
      </svg>
    </div>
  );
}

function OpenBoxH117Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.17 · Hộp không nắp đáy vuông cạnh x, chiều cao h (Diện tích bề mặt 108 cm²)
      </div>
      <svg viewBox="0 0 360 190" className="mx-auto w-full max-w-[360px] select-none">
        {/* Back dashed edges */}
        <line x1="138" y1="36" x2="138" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <line x1="84" y1="152" x2="138" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        <line x1="138" y1="112" x2="266" y2="112" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />

        {/* Front face */}
        <polygon points="84,76 212,76 212,152 84,152" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Right face */}
        <polygon points="212,76 266,36 266,112 212,152" fill="#38BDF8" fillOpacity="0.26" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Top open rim */}
        <polygon points="84,76 138,36 266,36 212,76" fill="#08101C" fillOpacity="0.45" stroke="#E6C24A" strokeWidth="1.8" />

        <text x="148" y="172" textAnchor="middle" fill="#E6C24A" fontSize="13" fontWeight="700" fontStyle="italic">x</text>
        <text x="252" y="142" fill="#E6C24A" fontSize="13" fontWeight="700" fontStyle="italic">x</text>
        <text x="280" y="78" fill="#34D399" fontSize="13" fontWeight="700" fontStyle="italic">h</text>
      </svg>
    </div>
  );
}

function Cylinder115Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Bài 1.15 · Bình hình trụ dung tích 1000 cm³ (2 đáy: 1,2k/cm² · Mặt bên: 0,75k/cm²)
      </div>
      <svg viewBox="0 0 380 205" className="mx-auto w-full max-w-[380px] select-none">
        {/* Cylinder body */}
        <path d="M 110 46 L 110 156 A 70 20 0 0 0 250 156 L 250 46" fill="#38BDF8" fillOpacity="0.16" stroke="#38BDF8" strokeWidth="1.8" />
        {/* Bottom hidden arc */}
        <path d="M 110 156 A 70 20 0 0 1 250 156" fill="none" stroke="#64748B" strokeDasharray="4 3" strokeWidth="1.2" />
        {/* Top ellipse */}
        <ellipse cx="180" cy="46" rx="70" ry="20" fill="#E6C24A" fillOpacity="0.22" stroke="#E6C24A" strokeWidth="1.8" />
        {/* Radius line */}
        <circle cx="180" cy="46" r="3" fill="#E6C24A" />
        <line x1="180" y1="46" x2="250" y2="46" stroke="#E6C24A" strokeWidth="1.6" />
        <text x="215" y="38" textAnchor="middle" fill="#E6C24A" fontSize="12" fontWeight="700" fontStyle="italic">r</text>
        {/* Height indicator */}
        <line x1="274" y1="46" x2="274" y2="156" stroke="#34D399" strokeWidth="1.4" strokeDasharray="3 3" />
        <line x1="268" y1="46" x2="280" y2="46" stroke="#34D399" strokeWidth="1.4" />
        <line x1="268" y1="156" x2="280" y2="156" stroke="#34D399" strokeWidth="1.4" />
        <text x="290" y="105" fill="#34D399" fontSize="13" fontWeight="700" fontStyle="italic">h</text>
        <text x="180" y="106" textAnchor="middle" fill="#F1ECE1" fontSize="11">V = πr²h = 1000 cm³</text>
        <text x="180" y="192" textAnchor="middle" fill="#94A3B8" fontSize="10.5">Tối ưu: r ≈ 4,63 cm · h ≈ 14,83 cm</text>
      </svg>
    </div>
  );
}

export function MathSvgVisual`;

        src = src.replace('export function MathSvgVisual', extraHelpers);
    }

    if (!src.includes("case 'g12-b2-h114-box':")) {
        const extraCases = String.raw`    case 'g12-b2-h114-box':
      return (
        <div className="space-y-3">
          <BoxCutDiagramH114Svg />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên thể tích V(x) = 4x³ - 240x² + 3600x trên (0; 30)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '10', dyMark: '0', yTop: '16 000' },
                { xLabel: '30', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b2-h115-quad':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.15 · Đồ thị y = x² - 2x trên đoạn [0; 3]',
            xMin: -0.8,
            xMax: 3.6,
            yMin: -1.6,
            yMax: 3.6,
            fn: (x) => (x >= 0 && x <= 3 ? x * x - 2 * x : null),
            xTicks: [0, 1, 2, 3],
            yTicks: [-1, 1, 2, 3],
            keyPoints: [
              { x: 1, y: -1, label: 'Min (1; -1)', dx: 8, dy: 4, guide: true },
              { x: 3, y: 3, label: 'Max (3; 3)', dx: -52, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-vd1-semi':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 1 (Tr.16) · y = √(1 - x²) trên [-1; 1]',
            points: [
              { xLabel: '-1', dyMark: '||', yBottom: '0' },
              { xLabel: '0', dyMark: '0', yTop: '1' },
              { xLabel: '1', dyMark: '||', yBottom: '0' },
            ],
            intervals: [
              { sign: '+', trend: 'up' },
              { sign: '-', trend: 'down' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-vd2':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Ví dụ 2 (Tr.16–17) · y = x - 2 + 1/x trên (0; +∞)',
            points: [
              { xLabel: '0', yTop: '+∞' },
              { xLabel: '1', dyMark: '0', yBottom: '0' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-lt1b':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Luyện tập 1b · y = -x + 1/(x - 1) trên (1; +∞) — Không có Max/Min',
            points: [
              { xLabel: '1', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '+∞', yBottom: '-∞' },
            ],
            intervals: [{ sign: '-', trend: 'down' }],
          }}
        />
      );

    case 'g12-b2-h116-cubic':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.16 · Đồ thị y = x³ - 2x² + 1 trên đoạn [-1; 2]',
            xMin: -1.4,
            xMax: 2.5,
            yMin: -2.4,
            yMax: 1.8,
            fn: (x) => (x >= -1 && x <= 2 ? x * x * x - 2 * x * x + 1 : null),
            xTicks: [-1, 0, 1, 2],
            yTicks: [-2, -1, 1],
            keyPoints: [
              { x: -1, y: -2, label: 'Min (-1; -2)', dx: 8, dy: 4, guide: true },
              { x: 0, y: 1, label: 'Max (0; 1)', dx: 6, dy: -8 },
              { x: 4 / 3, y: -5 / 27, label: '(4/3; -5/27)', dx: -26, dy: 16 },
              { x: 2, y: 1, label: 'Max (2; 1)', dx: -44, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-vd5-trig':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 5 (Tr.18) · Đồ thị y = sin x + cos x trên đoạn [0; 2π]',
            xMin: -0.3,
            xMax: 6.6,
            yMin: -1.9,
            yMax: 1.9,
            fn: (x) => (x >= 0 && x <= Math.PI * 2 ? Math.sin(x) + Math.cos(x) : null),
            xTicks: [0, 1, 2, 3, 4, 5, 6],
            yTicks: [-1, 1],
            keyPoints: [
              { x: Math.PI / 4, y: Math.SQRT2, label: 'Max (π/4; √2)', dx: 8, dy: -4, guide: true },
              { x: (5 * Math.PI) / 4, y: -Math.SQRT2, label: 'Min (5π/4; -√2)', dx: -48, dy: 14, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-virus':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng (Tr.18) · Mô hình lây lan virus N(t) = -t³ + 12t² (trăm người, 0 ≤ t ≤ 12 tuần)',
            xMin: -0.5,
            xMax: 12.8,
            yMin: -20,
            yMax: 295,
            xLabel: 't (tuần)',
            yLabel: 'N(t)',
            fn: (t) => (t >= 0 && t <= 12 ? -t * t * t + 12 * t * t : null),
            xTicks: [0, 2, 4, 6, 8, 10, 12],
            yTicks: [64, 128, 192, 256],
            keyPoints: [
              { x: 4, y: 128, label: 'Lây nhanh nhất: t = 4', dx: -48, dy: -10, guide: true },
              { x: 8, y: 256, label: 'Đỉnh dịch (8; 256 trăm)', dx: -52, dy: -10, guide: true },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-110c':
      return (
        <VariationTableSvg
          config={{
            title: 'Bảng biến thiên Bài 1.10c · y = (x² - 2x + 3) / (x - 1) trên (1; +∞)',
            points: [
              { xLabel: '1', dyMark: '||', yRightTop: '+∞' },
              { xLabel: '1+√2', dyMark: '0', yBottom: '2√2' },
              { xLabel: '+∞', yTop: '+∞' },
            ],
            intervals: [
              { sign: '-', trend: 'down' },
              { sign: '+', trend: 'up' },
            ],
          }}
        />
      );

    case 'g12-b2-bbt-111bc':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.11b · y = x·e⁻ˣ trên ℝ',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '1', dyMark: '0', yTop: '1/e' },
                { xLabel: '+∞', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Bài 1.11c · y = x·ln(x) trên (0; +∞)',
              points: [
                { xLabel: '0', yTop: '0' },
                { xLabel: '1/e', dyMark: '0', yBottom: '-1/e' },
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

    case 'g12-b2-h117-box':
      return (
        <div className="space-y-3">
          <OpenBoxH117Svg />
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên thể tích V(x) = 27x - (1/4)x³ trên (0; 6√3)',
              points: [
                { xLabel: '0', yBottom: '0' },
                { xLabel: '6', dyMark: '0', yTop: '108' },
                { xLabel: '6√3', yBottom: '0' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
        </div>
      );

    case 'g12-b2-115-cylinder':
      return (
        <div className="space-y-3">
          <Cylinder115Svg />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.15 · Đường cong chi phí C(r) = 2,4πr² + 1500/r (nghìn đồng)',
              xMin: 1.5,
              xMax: 10.5,
              yMin: 350,
              yMax: 1150,
              xLabel: 'r (cm)',
              yLabel: 'C (k)',
              fn: (r) => (r >= 2 ? 2.4 * Math.PI * r * r + 1500 / r : null),
              xTicks: [2, 4, 6, 8, 10],
              yTicks: [500, 700, 900, 1100],
              keyPoints: [
                { x: 4.633, y: 485.6, label: 'Min (r ≈ 4,63; C ≈ 485,6k)', dx: 10, dy: 14, guide: true },
              ],
            }}
          />
        </div>
      );

    default:`;

        src = src.replace('    default:', extraCases);
        writeFile(rel, src);
    } else {
        console.log('[OK] MathSvgVisuals.tsx da co du SVG Bai 2');
    }
}

// ============================================================================
// 2. DEDICATED MODULE FOR GRADE 12 LESSON 2 (4 PROBLEM TYPES + LESSON CHALLENGE)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-lesson2.ts',
    String.raw`import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';

export function buildGrade12Lesson2Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d1-p1',
      label: 'HĐ1 (SGK Tr.15)',
      prompt: 'Cho hàm số $y = f(x) = x^2 - 2x$ trên đoạn $[0; 3]$ (Hình 1.15). Giá trị lớn nhất $M$ và giá trị nhỏ nhất $m$ của hàm số trên $[0; 3]$ lần lượt là:',
      options: ['$M = 3$ và $m = -1$', '$M = 0$ và $m = -1$', '$M = 3$ và $m = 0$', '$M = 2$ và $m = -1$'],
      correctIndex: 0,
      explanation: 'Trên đoạn $[0; 3]$, đỉnh parabol tại $(1; -1)$ cho $m = -1$ và đầu mút $x = 3$ cho $M = f(3) = 3$.',
    },
    {
      id: 'g12-b2-d1-p2',
      label: 'Luyện tập 1a (SGK Tr.17)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sqrt{2x - x^2}$.',
      options: [
        '$\\max y = 1$ (tại $x = 1$); $\\min y = 0$ (tại $x = 0$ và $x = 2$)',
        '$\\max y = 2$ (tại $x = 1$); $\\min y = 0$ (tại $x = 0$)',
        '$\\max y = 1$ (tại $x = 1$); không có giá trị nhỏ nhất',
        '$\\max y = \\sqrt{2}$; $\\min y = 0$',
      ],
      correctIndex: 0,
      explanation: 'TXĐ $[0; 2]$. Ta có $2x - x^2 = 1 - (x - 1)^2 \\in [0; 1]$, suy ra $0 \\le y \\le 1$. Vậy $\\max y = 1$ tại $x = 1$ và $\\min y = 0$ tại $x = 0, x = 2$.',
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d2-p1',
      label: 'Luyện tập 1b (SGK Tr.17)',
      prompt: 'Khẳng định nào đúng về giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = -x + \\frac{1}{x - 1}$ trên khoảng $(1; +\\infty)$?',
      options: [
        'Hàm số không có giá trị lớn nhất và cũng không có giá trị nhỏ nhất',
        'Hàm số có giá trị nhỏ nhất bằng $0$ và không có giá trị lớn nhất',
        'Hàm số có giá trị lớn nhất bằng $1$ và không có giá trị nhỏ nhất',
        'Hàm số đạt cực tiểu tại $x = 2$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = -1 - \\frac{1}{(x - 1)^2} < 0$ với mọi $x > 1$. Hàm số giảm từ $+\\infty$ xuống $-\\infty$ nên không có GTLN và không có GTNN.",
    },
    {
      id: 'g12-b2-d2-p2',
      label: 'Bài 1.10c (SGK Tr.19)',
      prompt: 'Giá trị nhỏ nhất của hàm số $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên khoảng $(1; +\\infty)$ bằng:',
      options: ['$2\\sqrt{2}$', '$2$', '$3$', '$\\sqrt{2}$'],
      correctIndex: 0,
      explanation: "Ta có $y = (x - 1) + \\frac{2}{x - 1}$ và $y' = 0 \\Leftrightarrow x = 1 + \\sqrt{2}$ (vì $x > 1$). Từ bảng biến thiên, $\\min_{(1;+\\infty)} y = y(1 + \\sqrt{2}) = 2\\sqrt{2}$.",
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d3-p1',
      label: 'Luyện tập 2a (SGK Tr.18)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = 2x^3 - 3x^2 + 5x + 2$ trên đoạn $[0; 2]$.',
      options: [
        '$\\max_{[0;2]} y = 16$; $\\min_{[0;2]} y = 2$',
        '$\\max_{[0;2]} y = 14$; $\\min_{[0;2]} y = 2$',
        '$\\max_{[0;2]} y = 16$; $\\min_{[0;2]} y = 0$',
        '$\\max_{[0;2]} y = 12$; $\\min_{[0;2]} y = 2$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = 6x^2 - 6x + 5 > 0$ với mọi $x \\in \\mathbb{R}$, nên hàm số đồng biến trên $[0; 2]$. Suy ra $\\min = y(0) = 2$ và $\\max = y(2) = 16$.",
    },
    {
      id: 'g12-b2-d3-p2',
      label: 'Luyện tập 2b (SGK Tr.18)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$.',
      options: [
        '$\\max_{[-1;1]} y = 1$; $\\min_{[-1;1]} y = 0$',
        '$\\max_{[-1;1]} y = \\frac{2}{e}$; $\\min_{[-1;1]} y = 0$',
        '$\\max_{[-1;1]} y = 1$; $\\min_{[-1;1]} y = \\frac{2}{e}$',
        '$\\max_{[-1;1]} y = e$; $\\min_{[-1;1]} y = 0$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = -x e^{-x} = 0 \\Leftrightarrow x = 0 \\in (-1; 1)$. So sánh $y(-1) = 0$, $y(0) = 1$, $y(1) = \\frac{2}{e} \\approx 0{,}74$ suy ra $\\max = 1$ và $\\min = 0$.",
    },
    {
      id: 'g12-b2-d3-p3',
      label: 'Bài 1.12a (SGK Tr.19)',
      prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = 2x^3 - 6x + 3$ trên đoạn $[-1; 2]$ lần lượt là:',
      options: ['$7$ và $-1$', '$7$ và $3$', '$3$ và $-1$', '$11$ và $-1$'],
      correctIndex: 0,
      explanation: "Ta có $y' = 6x^2 - 6 = 0 \\Leftrightarrow x = 1 \\in (-1; 2)$. So sánh $y(-1) = 7$, $y(1) = -1$, $y(2) = 7$ suy ra $\\max = 7$ và $\\min = -1$.",
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d4-p1',
      label: 'Ví dụ 3 (SGK Tr.15 & 17)',
      prompt: 'Từ tấm bìa hình vuông cạnh $60\\text{ cm}$, cắt bốn hình vuông cạnh $x$ ở bốn góc rồi gập thành chiếc hộp không nắp. Giá trị $x$ và thể tích lớn nhất của hộp là:',
      options: [
        '$x = 10\\text{ cm}$; $V_{\\max} = 16\\,000\\text{ cm}^3$',
        '$x = 15\\text{ cm}$; $V_{\\max} = 13\\,500\\text{ cm}^3$',
        '$x = 12\\text{ cm}$; $V_{\\max} = 15\\,552\\text{ cm}^3$',
        '$x = 20\\text{ cm}$; $V_{\\max} = 8\\,000\\text{ cm}^3$',
      ],
      correctIndex: 0,
      explanation: "Thể tích $V(x) = x(60 - 2x)^2$ trên $(0; 30)$ có $V'(x) = 12(x - 10)(x - 30) = 0 \\Leftrightarrow x = 10$, đạt $V_{\\max} = 10 \\cdot 40^2 = 16\\,000\\text{ cm}^3$.",
    },
    {
      id: 'g12-b2-d4-p2',
      label: 'Vận dụng (SGK Tr.18)',
      prompt: 'Số người nhiễm virus mô hình hóa bởi $N(t) = -t^3 + 12t^2$ ($0 \\le t \\le 12$, đơn vị trăm người, $t$ tính bằng tuần). Thời điểm có số người nhiễm tối đa và thời điểm virus lây lan nhanh nhất lần lượt là:',
      options: [
        'Tuần thứ $8$ (tối đa $25\\,600$ người) và tuần thứ $4$',
        'Tuần thứ $4$ (tối đa $12\\,800$ người) và tuần thứ $8$',
        'Tuần thứ $6$ và tuần thứ $3$',
        'Tuần thứ $12$ và tuần thứ $6$',
      ],
      correctIndex: 0,
      explanation: "Ta có $N'(t) = -3t^2 + 24t = 0 \\Leftrightarrow t = 8$ (đỉnh $N(8) = 256$ trăm $= 25\\,600$ người). Tốc độ lây lan $v(t) = N'(t)$ có $v'(t) = -6t + 24 = 0 \\Leftrightarrow t = 4$ (tuần thứ 4).",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b2-d1',
    problemTypeTitle: 'Dạng 1: Định nghĩa & Nhận biết GTLN – GTNN qua đồ thị và đánh giá trực tiếp',
    theoryContent: 'Định nghĩa GTLN, GTNN trên tập D và quy ước xét trên tập xác định.',
    methodSections: [
      {
        heading: '1. Định nghĩa giá trị lớn nhất và giá trị nhỏ nhất (SGK Tr.15)',
        lines: [
          'Cho hàm số $y = f(x)$ xác định trên tập $D$:',
          '- Số $M$ gọi là giá trị lớn nhất của $f(x)$ trên $D$ nếu $f(x) \\le M$ với mọi $x \\in D$ và tồn tại $x_0 \\in D$ sao cho $f(x_0) = M$. Kí hiệu $M = \\max_{x \\in D} f(x)$.',
          '- Số $m$ gọi là giá trị nhỏ nhất của $f(x)$ trên $D$ nếu $f(x) \\ge m$ với mọi $x \\in D$ và tồn tại $x_0 \\in D$ sao cho $f(x_0) = m$. Kí hiệu $m = \\min_{x \\in D} f(x)$.',
        ],
        calloutTitle: 'Chú ý bắt buộc khi chứng minh bằng đánh giá',
        calloutLines: [
          '- Phải chỉ ra đầy đủ 2 ý: bất đẳng thức $f(x) \\le M$ (hoặc $\\ge m$) đúng với mọi $x \\in D$, VÀ có ít nhất một điểm $x_0 \\in D$ để dấu bằng xảy ra.',
          '- Khi đề bài không ghi rõ tập $D$, mặc định hiểu là xét trên tập xác định của hàm số.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ chuẩn SGK Trang 15–16 (HĐ1 Hình 1.15 & Ví dụ 1).',
    examples: [
      {
        id: 'g12-b2-d1-ex1',
        label: 'Ví dụ 1 · HĐ1 (Tr.15)',
        title: 'Đọc GTLN và GTNN của $y = x^2 - 2x$ trên đoạn $[0; 3]$ từ đồ thị',
        prompt: 'Cho hàm số $y = f(x) = x^2 - 2x$ với $x \\in [0; 3]$ có đồ thị như Hình 1.15. Tìm $M = \\max_{[0;3]} f(x)$, $m = \\min_{[0;3]} f(x)$ và các điểm $x_0$ tương ứng.',
        solutionLines: [
          '1. Quan sát điểm cao nhất của đồ thị trên đoạn $[0; 3]$ là điểm $(3; 3)$ $\\Rightarrow M = \\max_{[0;3]} f(x) = 3$, đạt tại $x_0 = 3$.',
          '2. Quan sát điểm thấp nhất của đồ thị trên đoạn $[0; 3]$ là đỉnh $(1; -1)$ $\\Rightarrow m = \\min_{[0;3]} f(x) = -1$, đạt tại $x_0 = 1$.',
        ],
        svgVisualId: 'g12-b2-h115-quad',
      },
      {
        id: 'g12-b2-d1-ex2',
        label: 'Ví dụ 2 · VD1 SGK (Tr.16)',
        title: 'Tìm GTLN và GTNN của $y = \\sqrt{1 - x^2}$ bằng 2 cách',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = f(x) = \\sqrt{1 - x^2}$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $D = [-1; 1]$.',
          '2. Cách 1 (Định nghĩa): Vì $0 \\le 1 - x^2 \\le 1$ nên $0 \\le \\sqrt{1 - x^2} \\le 1$. Dấu bằng $0$ tại $x = \\pm 1$ $\\Rightarrow \\min_{[-1;1]} y = 0$; dấu bằng $1$ tại $x = 0$ $\\Rightarrow \\max_{[-1;1]} y = 1$.',
          "3. Cách 2 (Bảng biến thiên): Với $x \\in (-1; 1)$, $y' = -\\frac{x}{\\sqrt{1 - x^2}} = 0 \\Leftrightarrow x = 0$. Lập BBT trên $[-1; 1]$ suy ra $\\min_{[-1;1]} y = 0$ và $\\max_{[-1;1]} y = 1$.",
        ],
        svgVisualId: 'g12-b2-vd1-semi',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b2-d2',
    problemTypeTitle: 'Dạng 2: Tìm GTLN – GTNN (nếu có) trên khoảng, nửa khoảng bằng Bảng biến thiên',
    theoryContent: 'Phương pháp lập BBT kết hợp tính giới hạn tại biên để kết luận sự tồn tại của GTLN, GTNN trên khoảng mở.',
    methodSections: [
      {
        heading: '1. Khi nào phải lập Bảng biến thiên để tìm GTLN – GTNN? (SGK Tr.16–17)',
        lines: [
          'Khi miền $D$ là khoảng mở $(a; b)$, nửa khoảng $[a; b)$ hoặc miền vô hạn $(a; +\\infty)$, $\\mathbb{R}$, hàm số có thể KHÔNG tồn tại GTLN hoặc GTNN.',
          '1. Tính đạo hàm $f\'(x)$ và tìm tất cả điểm tới hạn thuộc $D$.',
          '2. Tính giá trị hàm số tại các điểm tới hạn và tính giới hạn $\\lim$ tại các đầu mút hở hoặc $\\pm\\infty$.',
          '3. Lập bảng biến thiên đầy đủ rồi kết luận: nếu giá trị cao nhất/thấp nhất chỉ đạt qua giới hạn tại đầu mút không thuộc $D$ thì kết luận KHÔNG có GTLN/GTNN.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ chuẩn (Ví dụ 2 SGK & Luyện tập 1b).',
    examples: [
      {
        id: 'g12-b2-d2-ex1',
        label: 'Ví dụ 1 · VD2 SGK (Tr.16–17)',
        title: 'Hàm số $y = x - 2 + \\frac{1}{x}$ trên khoảng $(0; +\\infty)$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của hàm số $y = x - 2 + \\frac{1}{x}$ trên khoảng $(0; +\\infty)$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 1 - \\frac{1}{x^2} = 0 \\Leftrightarrow x = 1$ (vì $x > 0$). Tính $y(1) = 0$.",
          '2. Tính giới hạn hai đầu khoảng mở: $\\lim_{x \\to 0^+} y = +\\infty$ và $\\lim_{x \\to +\\infty} y = +\\infty$.',
          '3. Từ bảng biến thiên: $\\min_{(0; +\\infty)} y = y(1) = 0$; hàm số không có giá trị lớn nhất trên $(0; +\\infty)$.',
        ],
        svgVisualId: 'g12-b2-bbt-vd2',
      },
      {
        id: 'g12-b2-d2-ex2',
        label: 'Ví dụ 2 · Luyện tập 1b (Tr.17)',
        title: 'Trường hợp không có cả GTLN lẫn GTNN: $y = -x + \\frac{1}{x - 1}$ trên $(1; +\\infty)$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của hàm số $y = -x + \\frac{1}{x - 1}$ trên khoảng $(1; +\\infty)$.',
        solutionLines: [
          "1. Đạo hàm: $y' = -1 - \\frac{1}{(x - 1)^2} < 0$ với mọi $x \\in (1; +\\infty)$.",
          '2. Giới hạn: $\\lim_{x \\to 1^+} y = +\\infty$ và $\\lim_{x \\to +\\infty} y = -\\infty$.',
          '3. Hàm số nghịch biến liên tục từ $+\\infty$ xuống $-\\infty$ nên không có GTLN và không có GTNN trên $(1; +\\infty)$.',
        ],
        svgVisualId: 'g12-b2-bbt-lt1b',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b2-d3',
    problemTypeTitle: 'Dạng 3: Tìm GTLN – GTNN của hàm số liên tục trên đoạn [a; b] (Quy tắc 3 bước)',
    theoryContent: 'Quy tắc 3 bước không cần lập bảng biến thiên cho hàm số liên tục trên đoạn đóng [a; b].',
    methodSections: [
      {
        heading: '1. Quy tắc 3 bước tìm GTLN – GTNN trên đoạn [a; b] (SGK Tr.18)',
        lines: [
          'Giả sử $y = f(x)$ liên tục trên đoạn $[a; b]$ và có đạo hàm trên $(a; b)$ (có thể trừ hữu hạn điểm):',
          '1. Tìm các điểm $x_1, x_2, \\dots, x_n \\in (a; b)$ tại đó $f\'(x) = 0$ hoặc $f\'(x)$ không tồn tại (chú ý loại mọi nghiệm nằm ngoài khoảng $(a; b)$).',
          '2. Tính các giá trị $f(x_1), f(x_2), \\dots, f(x_n)$ và hai đầu mút $f(a), f(b)$.',
          '3. Chọn số lớn nhất $M = \\max_{[a;b]} f(x)$ và số nhỏ nhất $m = \\min_{[a;b]} f(x)$ trong các giá trị vừa tính.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 17–18 (HĐ2 Hình 1.16, Ví dụ 4, Ví dụ 5, Luyện tập 2).',
    examples: [
      {
        id: 'g12-b2-d3-ex1',
        label: 'Ví dụ 1 · HĐ2 (Tr.17–18)',
        title: 'Hàm bậc ba $y = x^3 - 2x^2 + 1$ trên đoạn $[-1; 2]$ (Hình 1.16)',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của $y = x^3 - 2x^2 + 1$ trên đoạn $[-1; 2]$.',
        solutionLines: [
          "1. Đạo hàm $f'(x) = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$ (cả hai đều thuộc $(-1; 2)$).",
          '2. Tính các giá trị: $f(-1) = -2$, $f(0) = 1$, $f\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$, $f(2) = 1$.',
          '3. Kết luận: $\\max_{[-1;2]} f(x) = 1$ (đạt tại $x = 0$ và $x = 2$); $\\min_{[-1;2]} f(x) = -2$ (đạt tại $x = -1$).',
        ],
        svgVisualId: 'g12-b2-h116-cubic',
      },
      {
        id: 'g12-b2-d3-ex2',
        label: 'Ví dụ 2 · VD4 SGK (Tr.18)',
        title: 'Hàm trùng phương $y = x^4 - 4x^2 + 3$ trên đoạn $[0; 4]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = x^4 - 4x^2 + 3$ trên đoạn $[0; 4]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 4x^3 - 8x = 4x(x^2 - 2) = 0$. Trên khoảng $(0; 4)$ chỉ nhận nghiệm $x = \\sqrt{2}$ (loại $x = 0$ và $x = -\\sqrt{2}$).",
          '2. Tính giá trị: $y(0) = 3$, $y(4) = 195$, $y(\\sqrt{2}) = -1$.',
          '3. Kết luận: $\\max_{[0;4]} y = y(4) = 195$; $\\min_{[0;4]} y = y(\\sqrt{2}) = -1$.',
        ],
      },
      {
        id: 'g12-b2-d3-ex3',
        label: 'Ví dụ 3 · VD5 SGK (Tr.18)',
        title: 'Hàm lượng giác $y = \\sin x + \\cos x$ trên đoạn $[0; 2\\pi]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sin x + \\cos x$ trên đoạn $[0; 2\\pi]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = \\cos x - \\sin x = 0 \\Leftrightarrow \\tan x = 1 \\Leftrightarrow x = \\frac{\\pi}{4}$ hoặc $x = \\frac{5\\pi}{4}$ trên $(0; 2\\pi)$.",
          '2. Tính giá trị: $y(0) = 1$, $y(2\\pi) = 1$, $y\\left(\\frac{\\pi}{4}\\right) = \\sqrt{2}$, $y\\left(\\frac{5\\pi}{4}\\right) = -\\sqrt{2}$.',
          '3. Kết luận: $\\max_{[0;2\\pi]} y = \\sqrt{2}$; $\\min_{[0;2\\pi]} y = -\\sqrt{2}$.',
        ],
        svgVisualId: 'g12-b2-vd5-trig',
      },
      {
        id: 'g12-b2-d3-ex4',
        label: 'Ví dụ 4 · Luyện tập 2 (Tr.18)',
        title: 'Hàm mũ $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 1 \\cdot e^{-x} + (x + 1)(-e^{-x}) = -x e^{-x}$.",
          "2. Giải $y' = 0 \\Leftrightarrow x = 0 \\in (-1; 1)$.",
          '3. Tính giá trị: $y(-1) = 0$, $y(0) = 1$, $y(1) = \\frac{2}{e} \\approx 0{,}736$.',
          '4. Kết luận: $\\max_{[-1;1]} y = y(0) = 1$; $\\min_{[-1;1]} y = y(-1) = 0$.',
        ],
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b2-d4',
    problemTypeTitle: 'Dạng 4: Bài toán tối ưu thực tế bằng GTLN – GTNN (Hình học & Dịch tễ)',
    theoryContent: 'Quy trình 4 bước lập hàm mục tiêu và tìm cực trị / GTLN – GTNN cho bài toán thực tiễn.',
    methodSections: [
      {
        heading: '1. Quy trình 4 bước giải bài toán tối ưu thực tế (SGK Tr.15–18)',
        lines: [
          '1. Đặt ẩn số đại diện (ví dụ cạnh $x$, bán kính $r$, thời gian $t$) và xác định chặt chẽ điều kiện thực tế của ẩn.',
          '2. Biểu diễn đại lượng cần tối ưu (thể tích $V$, diện tích $S$, chi phí $C$, số ca nhiễm $N$) theo đúng một biến số.',
          '3. Tìm GTLN hoặc GTNN của hàm số trên miền điều kiện bằng quy tắc 3 bước (đoạn đóng) hoặc lập BBT (khoảng mở).',
          '4. Đối chiếu điều kiện thực tế và kết luận kèm đơn vị đo chính xác.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán thực tế trọng tâm (Ví dụ 3 cắt hộp bìa & Vận dụng lây lan virus).',
    examples: [
      {
        id: 'g12-b2-d4-ex1',
        label: 'Ví dụ 1 · VD3 SGK (Tr.15 & 17)',
        title: 'Tối ưu thể tích chiếc hộp gập từ tấm bìa vuông cạnh 60 cm (Hình 1.14)',
        prompt: 'Từ tấm bìa carton hình vuông cạnh $60\\text{ cm}$, cắt bốn hình vuông bằng nhau cạnh $x$ ở bốn góc rồi gập thành chiếc hộp không nắp. Tìm $x$ để thể tích hộp lớn nhất.',
        solutionLines: [
          '1. Gọi cạnh hình vuông nhỏ bị cắt là $x$ ($\\text{cm}$), điều kiện $0 < x < 30$.',
          '2. Đáy hộp là hình vuông cạnh $60 - 2x$, chiều cao là $x$. Thể tích hộp là $V(x) = (60 - 2x)^2 x = 4x^3 - 240x^2 + 3600x$ ($\\text{cm}^3$).',
          "3. Đạo hàm: $V'(x) = 12x^2 - 480x + 3600 = 0 \\Leftrightarrow x = 10$ (nhận) hoặc $x = 30$ (loại).",
          '4. Lập bảng biến thiên trên $(0; 30)$: $V(x)$ đạt GTLN bằng $16\\,000\\text{ cm}^3$ tại $x = 10\\text{ cm}$.',
        ],
        svgVisualId: 'g12-b2-h114-box',
        needsIllustration: true,
        illustrationHint: 'Sơ đồ cắt bìa & hộp 3D đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh hộp carton thực tế nếu muốn.',
      },
      {
        id: 'g12-b2-d4-ex2',
        label: 'Ví dụ 2 · Vận dụng (Tr.18)',
        title: 'Dịch tễ học: Ước tính đỉnh dịch và tốc độ lây lan nhanh nhất của virus',
        prompt: 'Sự lây lan của virus mô hình hóa bởi $N(t) = -t^3 + 12t^2$ ($0 \\le t \\le 12$, $N$ tính bằng trăm người, $t$ tính bằng tuần). a) Ước tính số người nhiễm tối đa. b) Virus lây lan nhanh nhất khi nào?',
        solutionLines: [
          "1. Câu a) Tìm GTLN của $N(t)$ trên $[0; 12]$: $N'(t) = -3t^2 + 24t = 0 \\Leftrightarrow t = 0$ hoặc $t = 8$.",
          '- Tính $N(0) = 0$, $N(8) = 256$ (trăm người), $N(12) = 0$. Vậy số người tối đa bị nhiễm là $25\\,600$ người (tại tuần thứ $8$).',
          "2. Câu b) Tốc độ lây lan là $v(t) = N'(t) = -3t^2 + 24t$ trên $[0; 12]$.",
          "- Đạo hàm $v'(t) = -6t + 24 = 0 \\Leftrightarrow t = 4 \\in (0; 12)$. Vì $v(0) = 0$, $v(4) = 48$, $v(12) = -144$, tốc độ lây lan lớn nhất đạt $4\\,800$ người/tuần vào tuần thứ $4$.",
        ],
        svgVisualId: 'g12-b2-virus',
        needsIllustration: true,
        illustrationHint: 'Đồ thị N(t) đã vẽ tự động bằng SVG; có thể Ctrl + V thêm hình minh họa dịch tễ nếu cần.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson2Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b2',
    title: 'Thử thách cuối Bài 2: Giá trị lớn nhất và giá trị nhỏ nhất (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b2-q1',
        label: 'Câu 1 · Bài 1.10b (Tr.19)',
        prompt: 'Giá trị nhỏ nhất của hàm số $y = x^3 - 2x^2 + 1$ trên nửa khoảng $[0; +\\infty)$ bằng:',
        options: ['$-\\frac{5}{27}$', '$1$', '$0$', 'Không tồn tại'],
        correctIndex: 0,
        explanation: "Đạo hàm $y' = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$. Trên $[0; +\\infty)$ hàm đạt GTNN tại $x = \\frac{4}{3}$ với $y\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$.",
      },
      {
        id: 'ch-b2-q2',
        label: 'Câu 2 · Bài 1.11b (Tr.19)',
        prompt: 'Giá trị lớn nhất của hàm số $y = xe^{-x}$ trên $\\mathbb{R}$ bằng:',
        options: ['$\\frac{1}{e}$', '$e$', '$0$', 'Không tồn tại'],
        correctIndex: 0,
        explanation: "Đạo hàm $y' = (1 - x)e^{-x} = 0 \\Leftrightarrow x = 1$. BBT cho thấy $y$ tăng từ $-\\infty$ lên $\\frac{1}{e}$ rồi giảm về $0$, nên $\\max_{\\mathbb{R}} y = \\frac{1}{e}$.",
      },
      {
        id: 'ch-b2-q3',
        label: 'Câu 3 · Bài 1.11d (Tr.19)',
        prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sqrt{x - 1} + \\sqrt{3 - x}$ lần lượt là:',
        options: ['$2$ và $\\sqrt{2}$', '$2\\sqrt{2}$ và $\\sqrt{2}$', '$2$ và $0$', '$\\sqrt{6}$ và $\\sqrt{2}$'],
        correctIndex: 0,
        explanation: "TXĐ $[1; 3]$. Đạo hàm $y' = 0 \\Leftrightarrow x = 2$. Tính $y(1) = y(3) = \\sqrt{2}$ và $y(2) = 2$. Vậy $\\max = 2$, $\\min = \\sqrt{2}$.",
      },
      {
        id: 'ch-b2-q4',
        label: 'Câu 4 · Bài 1.12b (Tr.19)',
        prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = x^4 - 3x^2 + 2$ trên đoạn $[0; 3]$ lần lượt là:',
        options: ['$56$ và $-\\frac{1}{4}$', '$56$ và $2$', '$2$ và $-\\frac{1}{4}$', '$56$ và $0$'],
        correctIndex: 0,
        explanation: "Nghiệm $y' = 0$ trong $(0; 3)$ là $x = \\frac{\\sqrt{6}}{2}$. So sánh $y(0) = 2$, $y\\left(\\frac{\\sqrt{6}}{2}\\right) = -\\frac{1}{4}$, $y(3) = 56$ suy ra $\\max = 56$, $\\min = -\\frac{1}{4}$.",
      },
      {
        id: 'ch-b2-q5',
        label: 'Câu 5 · Bài 1.14 (Tr.19)',
        prompt: 'Chiếc hộp hình hộp chữ nhật không nắp đáy vuông cạnh $x$, diện tích bề mặt $108\\text{ cm}^2$ đạt thể tích lớn nhất bằng bao nhiêu?',
        options: ['$108\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 3\\text{ cm}$)', '$72\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 2\\text{ cm}$)', '$216\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 6\\text{ cm}$)', '$96\\text{ cm}^3$ (khi $x = 4\\text{ cm}, h = 6\\text{ cm}$)'],
        correctIndex: 0,
        explanation: "Từ $x^2 + 4xh = 108 \\Rightarrow V(x) = 27x - \\frac{x^3}{4}$. Đạt $V_{\\max} = 108\\text{ cm}^3$ khi $x = 6\\text{ cm}$ và $h = 3\\text{ cm}$.",
      },
    ],
  };
}
`
);

// ============================================================================
// 3. GRADE 12 WEEK 2 CHALLENGE PACK (FULL ESSAYS 1.10 -> 1.15 + TF + SA + MCQ)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-week2-challenge.ts',
    String.raw`import type {
  EssayExerciseItem,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WeeklyChallengePack,
} from './grade12-week1-challenge';
import { buildGrade12Lesson2Challenge } from './grade12-ch1-lesson2';

export function buildGrade12Week2Challenge(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson2Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'w2-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.11b & 1.11c (SGK Tr.19)',
      stem: 'Xét hai hàm số $f(x) = x e^{-x}$ trên $\\mathbb{R}$ và $g(x) = x \\ln x$ trên $(0; +\\infty)$. Kiểm tra tính đúng sai của bốn nhận định sau:',
      svgVisualId: 'g12-b2-bbt-111bc',
      statements: [
        {
          key: 'a',
          text: 'Hàm số $f(x) = x e^{-x}$ đạt giá trị lớn nhất trên $\\mathbb{R}$ bằng $\\frac{1}{e}$ tại $x = 1$.',
          isTrue: true,
          explanation: "Đạo hàm $f'(x) = (1 - x)e^{-x}$ đổi dấu $+$ sang $-$ qua $x = 1$ nên $\\max_{\\mathbb{R}} f(x) = f(1) = \\frac{1}{e}$.",
        },
        {
          key: 'b',
          text: 'Hàm số $f(x) = x e^{-x}$ có giá trị nhỏ nhất trên $\\mathbb{R}$ bằng $0$.',
          isTrue: false,
          explanation: 'Vì $\\lim_{x \\to -\\infty} x e^{-x} = -\\infty$, hàm số không có giá trị nhỏ nhất trên $\\mathbb{R}$.',
        },
        {
          key: 'c',
          text: 'Hàm số $g(x) = x \\ln x$ đạt giá trị nhỏ nhất trên $(0; +\\infty)$ bằng $-\\frac{1}{e}$ tại $x = \\frac{1}{e}$.',
          isTrue: true,
          explanation: "Đạo hàm $g'(x) = \\ln x + 1 = 0 \\Leftrightarrow x = \\frac{1}{e}$, đổi dấu $-$ sang $+$, suy ra $\\min_{(0;+\\infty)} g(x) = -\\frac{1}{e}$.",
        },
        {
          key: 'd',
          text: 'Hàm số $g(x) = x \\ln x$ có giá trị lớn nhất trên $(0; +\\infty)$ bằng $0$.',
          isTrue: false,
          explanation: 'Vì $\\lim_{x \\to +\\infty} x \\ln x = +\\infty$, hàm số không có giá trị lớn nhất trên $(0; +\\infty)$.',
        },
      ],
    },
    {
      id: 'w2-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.14 & 1.15 (SGK Tr.19)',
      stem: 'Xét hai bài toán tối ưu thiết kế bao bì: chiếc hộp không nắp đáy vuông cạnh $x$ có diện tích bề mặt $108\\text{ cm}^2$ (Hình 1.17) và chiếc bình hình trụ dung tích $1\\,000\\text{ cm}^3$ (giá 2 đáy $1{,}2\\text{ nghìn/cm}^2$, mặt bên $0{,}75\\text{ nghìn/cm}^2$).',
      svgVisualId: 'g12-b2-h117-box',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.17 đã vẽ bằng SVG bên trên; bạn có thể Ctrl + V thêm ảnh bao bì thực tế nếu muốn.',
      statements: [
        {
          key: 'a',
          text: 'Với chiếc hộp ở Bài 1.14, chiều cao biểu diễn theo cạnh đáy là $h = \\frac{108 - x^2}{4x}$ với $0 < x < 6\\sqrt{3}$.',
          isTrue: true,
          explanation: 'Diện tích 1 đáy vuông và 4 mặt bên là $x^2 + 4xh = 108 \\Rightarrow h = \\frac{108 - x^2}{4x} > 0 \\Leftrightarrow 0 < x < 6\\sqrt{3}$.',
        },
        {
          key: 'b',
          text: 'Chiếc hộp ở Bài 1.14 đạt thể tích lớn nhất khi chiều cao bằng đúng cạnh đáy ($h = x = 6\\text{ cm}$).',
          isTrue: false,
          explanation: 'Thể tích lớn nhất đạt khi $x = 6\\text{ cm}$ nhưng $h = \\frac{108 - 36}{24} = 3\\text{ cm}$ (chiều cao bằng nửa cạnh đáy).',
        },
        {
          key: 'c',
          text: 'Với chiếc bình hình trụ ở Bài 1.15, hàm chi phí (nghìn đồng) theo bán kính đáy $r$ là $C(r) = 2{,}4\\pi r^2 + \\frac{1500}{r}$.',
          isTrue: true,
          explanation: 'Chi phí $C(r) = 1{,}2(2\\pi r^2) + 0{,}75(2\\pi rh)$ với $h = \\frac{1000}{\\pi r^2}$, rút gọn được $2{,}4\\pi r^2 + \\frac{1500}{r}$.',
        },
        {
          key: 'd',
          text: 'Bình hình trụ có chi phí vật liệu nhỏ nhất khi tỉ số giữa chiều cao và bán kính đáy là $\\frac{h}{r} = 3{,}2$.',
          isTrue: true,
          explanation: "Từ $C'(r) = 0 \\Leftrightarrow \\pi r^3 = 312{,}5$, suy ra $\\frac{h}{r} = \\frac{1000}{\\pi r^3} = \\frac{1000}{312{,}5} = 3{,}2$.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'w2-sa-1',
      label: 'Câu 1 · Bài 1.13 (SGK Tr.19)',
      prompt: 'Trong các hình chữ nhật có chu vi bằng $24\\text{ cm}$, diện tích lớn nhất có thể đạt được bằng bao nhiêu ($\\text{cm}^2$)?',
      expectedValue: 36,
      tolerance: 0.01,
      displayAnswer: '36',
      unit: 'cm²',
      explanation: 'Diện tích $S(x) = x(12 - x) \\le 36$, dấu bằng xảy ra khi hình chữ nhật là hình vuông cạnh $6\\text{ cm}$.',
    },
    {
      id: 'w2-sa-2',
      label: 'Câu 2 · Bài 1.14 (SGK Tr.19)',
      prompt: 'Tính thể tích lớn nhất ($\\text{cm}^3$) của chiếc hộp không nắp đáy vuông có diện tích bề mặt bằng $108\\text{ cm}^2$ (Hình 1.17).',
      expectedValue: 108,
      tolerance: 0.01,
      displayAnswer: '108',
      unit: 'cm³',
      explanation: 'Khi $x = 6\\text{ cm}$ và $h = 3\\text{ cm}$, thể tích lớn nhất là $V_{\\max} = 6^2 \\cdot 3 = 108\\text{ cm}^3$.',
    },
    {
      id: 'w2-sa-3',
      label: 'Câu 3 · Bài 1.15 (SGK Tr.19)',
      prompt: 'Với bình hình trụ dung tích $1\\,000\\text{ cm}^3$ (mặt trên & dưới $1{,}2$ nghìn đồng/$\\text{cm}^2$, mặt bên $0{,}75$ nghìn đồng/$\\text{cm}^2$), tìm bán kính đáy $r$ ($\\text{cm}$) để chi phí nhỏ nhất (làm tròn đến hàng phần trăm).',
      expectedValue: 4.63,
      tolerance: 0.02,
      displayAnswer: '4,63',
      unit: 'cm',
      explanation: 'Từ $4{,}8\\pi r - \\frac{1500}{r^2} = 0 \\Rightarrow r = \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 4{,}63\\text{ cm}$.',
    },
    {
      id: 'w2-sa-4',
      label: 'Câu 4 · Bài 1.15 mở rộng (SGK Tr.19)',
      prompt: 'Khi bình hình trụ ở Bài 1.15 đạt chi phí nhỏ nhất, chiều cao $h$ của bình bằng bao nhiêu $\\text{cm}$? (Làm tròn đến hàng phần trăm).',
      expectedValue: 14.83,
      tolerance: 0.03,
      displayAnswer: '14,83',
      unit: 'cm',
      explanation: 'Ta có $h = 3{,}2r = 3{,}2 \\cdot \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 14{,}83\\text{ cm}$.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-10',
      code: 'Bài 1.10',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN (nếu có) trên tập xác định, nửa khoảng và khoảng mở',
      level: 'TH',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của các hàm số sau:',
        'a) $y = -x^2 + 4x + 3$;',
        'b) $y = x^3 - 2x^2 + 1$ trên $[0; +\\infty)$;',
        'c) $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên $(1; +\\infty)$;',
        'd) $y = \\sqrt{4x - 2x^2}$.',
      ],
      hints: [
        'Các câu a, b, c xét trên miền vô hạn/khoảng mở: cần lập bảng biến thiên và tính giới hạn tại biên để kết luận rõ câu nào KHÔNG có GTLN hoặc GTNN.',
        'Câu d) tìm đúng tập xác định $[0; 2]$ trước khi tính đạo hàm.',
      ],
      solutionLines: [
        "1. Câu a) $y = -x^2 + 4x + 3$ (TXĐ $\\mathbb{R}$): $y' = -2x + 4 = 0 \\Leftrightarrow x = 2$ ($y(2) = 7$). Vì $\\lim_{x \\to \\pm\\infty} y = -\\infty$, suy ra $\\max_{\\mathbb{R}} y = 7$ (tại $x = 2$), không có GTNN.",
        "2. Câu b) $y = x^3 - 2x^2 + 1$ trên $[0; +\\infty)$: $y' = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$. Có $y(0) = 1$, $y\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$, $\\lim_{x \\to +\\infty} y = +\\infty$. Vậy $\\min_{[0;+\\infty)} y = -\\frac{5}{27}$ (tại $x = \\frac{4}{3}$), không có GTLN.",
        "3. Câu c) $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên $(1; +\\infty)$: $y' = \\frac{x^2 - 2x - 1}{(x - 1)^2} = 0 \\Leftrightarrow x = 1 + \\sqrt{2}$ (vì $x > 1$). Có $y(1 + \\sqrt{2}) = 2\\sqrt{2}$ và hai giới hạn tại $1^+$ và $+\\infty$ đều bằng $+\\infty$. Vậy $\\min_{(1;+\\infty)} y = 2\\sqrt{2}$, không có GTLN.",
        "4. Câu d) $y = \\sqrt{4x - 2x^2}$ (TXĐ $[0; 2]$): $y' = \\frac{2 - 2x}{\\sqrt{4x - 2x^2}} = 0 \\Leftrightarrow x = 1$. Tính $y(0) = y(2) = 0$, $y(1) = \\sqrt{2}$. Vậy $\\max_{[0;2]} y = \\sqrt{2}$ (tại $x = 1$), $\\min_{[0;2]} y = 0$ (tại $x = 0$ hoặc $x = 2$).",
      ],
      svgVisualIds: ['g12-b2-bbt-110c', 'g12-b1-bbt-17d'],
    },
    {
      id: 'essay-1-11',
      code: 'Bài 1.11',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN của hàm trùng phương, mũ, lôgarit và tổng hai căn thức',
      level: 'VD',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của các hàm số sau:',
        'a) $y = x^4 - 2x^2 + 3$;',
        'b) $y = x e^{-x}$;',
        'c) $y = x \\ln x$;',
        'd) $y = \\sqrt{x - 1} + \\sqrt{3 - x}$.',
      ],
      hints: [
        'Câu b) nhớ quy tắc đạo hàm tích $(uv)\' = u\'v + uv\'$ và giới hạn $\\lim_{x \\to +\\infty} x e^{-x} = 0$.',
        'Câu c) TXĐ là $(0; +\\infty)$ và $\\lim_{x \\to 0^+} x \\ln x = 0$. Câu d) TXĐ là đoạn $[1; 3]$, có thể giải bằng đạo hàm hoặc bất đẳng thức Bunhiacopxki.',
      ],
      solutionLines: [
        "1. Câu a) $y = x^4 - 2x^2 + 3$ (TXĐ $\\mathbb{R}$): $y' = 4x(x^2 - 1) = 0 \\Leftrightarrow x = 0, \\pm 1$. Có $y(\\pm 1) = 2$, $y(0) = 3$, $\\lim_{x \\to \\pm\\infty} y = +\\infty$. Vậy $\\min_{\\mathbb{R}} y = 2$ (tại $x = \\pm 1$), không có GTLN.",
        "2. Câu b) $y = x e^{-x}$ (TXĐ $\\mathbb{R}$): $y' = (1 - x)e^{-x} = 0 \\Leftrightarrow x = 1$. Có $y(1) = \\frac{1}{e}$, $\\lim_{x \\to -\\infty} y = -\\infty$, $\\lim_{x \\to +\\infty} y = 0$. Vậy $\\max_{\\mathbb{R}} y = \\frac{1}{e}$ (tại $x = 1$), không có GTNN.",
        "3. Câu c) $y = x \\ln x$ (TXĐ $(0; +\\infty)$): $y' = \\ln x + 1 = 0 \\Leftrightarrow x = \\frac{1}{e}$. Có $y\\left(\\frac{1}{e}\\right) = -\\frac{1}{e}$, $\\lim_{x \\to 0^+} y = 0$, $\\lim_{x \\to +\\infty} y = +\\infty$. Vậy $\\min_{(0;+\\infty)} y = -\\frac{1}{e}$, không có GTLN.",
        "4. Câu d) $y = \\sqrt{x - 1} + \\sqrt{3 - x}$ (TXĐ $[1; 3]$): Với $x \\in (1; 3)$, $y' = \\frac{1}{2\\sqrt{x - 1}} - \\frac{1}{2\\sqrt{3 - x}} = 0 \\Leftrightarrow x = 2$. Tính $y(1) = y(3) = \\sqrt{2}$, $y(2) = 2$. Vậy $\\max_{[1;3]} y = 2$ (tại $x = 2$), $\\min_{[1;3]} y = \\sqrt{2}$ (tại $x = 1$ và $x = 3$).",
      ],
      svgVisualIds: ['g12-b2-bbt-111bc'],
    },
    {
      id: 'essay-1-12',
      code: 'Bài 1.12',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN trên đoạn đóng [a; b] (Đa thức, Lượng giác, Mũ)',
      level: 'VD',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất của các hàm số sau:',
        'a) $y = 2x^3 - 6x + 3$ trên đoạn $[-1; 2]$;',
        'b) $y = x^4 - 3x^2 + 2$ trên đoạn $[0; 3]$;',
        'c) $y = x - \\sin 2x$ trên đoạn $[0; \\pi]$;',
        'd) $y = (x^2 - x)e^x$ trên đoạn $[0; 1]$.',
      ],
      hints: [
        'Áp dụng đúng Quy tắc 3 bước trên đoạn đóng: chỉ giữ lại các nghiệm $y\' = 0$ thuộc khoảng mở $(a; b)$.',
        'Câu c) giải $\\cos 2x = \\frac{1}{2}$ với $2x \\in (0; 2\\pi)$ được hai nghiệm $x = \\frac{\\pi}{6}$ và $x = \\frac{5\\pi}{6}$. Câu d) giải $x^2 + x - 1 = 0$ nhận $x = \\frac{\\sqrt{5} - 1}{2} \\in (0; 1)$.',
      ],
      solutionLines: [
        "1. Câu a) $y' = 6x^2 - 6 = 0 \\Rightarrow x = 1 \\in (-1; 2)$. Tính $y(-1) = 7$, $y(1) = -1$, $y(2) = 7$. Kết luận: $\\max_{[-1;2]} y = 7$ (tại $x = -1, x = 2$); $\\min_{[-1;2]} y = -1$ (tại $x = 1$).",
        "2. Câu b) $y' = 4x^3 - 6x = 0 \\Rightarrow x = \\frac{\\sqrt{6}}{2} \\in (0; 3)$. Tính $y(0) = 2$, $y\\left(\\frac{\\sqrt{6}}{2}\\right) = -\\frac{1}{4}$, $y(3) = 56$. Kết luận: $\\max_{[0;3]} y = 56$; $\\min_{[0;3]} y = -\\frac{1}{4}$.",
        "3. Câu c) $y' = 1 - 2\\cos 2x = 0 \\Leftrightarrow \\cos 2x = \\frac{1}{2} \\Rightarrow x = \\frac{\\pi}{6}$ hoặc $x = \\frac{5\\pi}{6}$ trên $(0; \\pi)$. Tính $y(0) = 0$, $y(\\pi) = \\pi$, $y\\left(\\frac{\\pi}{6}\\right) = \\frac{\\pi}{6} - \\frac{\\sqrt{3}}{2}$, $y\\left(\\frac{5\\pi}{6}\\right) = \\frac{5\\pi}{6} + \\frac{\\sqrt{3}}{2}$. Kết luận: $\\max_{[0;\\pi]} y = \\frac{5\\pi}{6} + \\frac{\\sqrt{3}}{2}$; $\\min_{[0;\\pi]} y = \\frac{\\pi}{6} - \\frac{\\sqrt{3}}{2}$.",
        "4. Câu d) $y' = (x^2 + x - 1)e^x = 0 \\Rightarrow x_0 = \\frac{\\sqrt{5} - 1}{2} \\in (0; 1)$. Tính $y(0) = 0$, $y(1) = 0$, $y(x_0) = (2 - \\sqrt{5})e^{\\frac{\\sqrt{5}-1}{2}} < 0$. Kết luận: $\\max_{[0;1]} y = 0$; $\\min_{[0;1]} y = (2 - \\sqrt{5})e^{\\frac{\\sqrt{5}-1}{2}}$.",
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-13',
      code: 'Bài 1.13',
      sourceRef: 'SGK Tr.19',
      title: 'Hình học phẳng: Hình chữ nhật có diện tích lớn nhất khi biết chu vi 24 cm',
      level: 'TH',
      promptLines: [
        'Trong các hình chữ nhật có chu vi là $24\\text{ cm}$, hãy tìm hình chữ nhật có diện tích lớn nhất.',
      ],
      hints: [
        'Nửa chu vi là $12\\text{ cm}$: đặt một cạnh là $x$ ($0 < x < 12$) thì cạnh còn lại là $12 - x$.',
        'Lập hàm diện tích $S(x) = x(12 - x)$ và tìm GTLN trên $(0; 12)$.',
      ],
      solutionLines: [
        '1. Gọi độ dài một cạnh của hình chữ nhật là $x$ ($\\text{cm}$), điều kiện $0 < x < 12$. Cạnh còn lại có độ dài $12 - x$ ($\\text{cm}$).',
        '2. Diện tích hình chữ nhật là $S(x) = x(12 - x) = -x^2 + 12x$ ($\\text{cm}^2$).',
        "3. Đạo hàm: $S'(x) = -2x + 12 = 0 \\Leftrightarrow x = 6 \\in (0; 12)$.",
        "4. Vì $S'(x) > 0$ trên $(0; 6)$ và $S'(x) < 0$ trên $(6; 12)$, diện tích đạt GTLN bằng $S(6) = 36\\text{ cm}^2$ khi $x = 6\\text{ cm}$ và $12 - x = 6\\text{ cm}$.",
        '5. Kết luận: Hình chữ nhật có diện tích lớn nhất là hình vuông cạnh $6\\text{ cm}$ (diện tích $36\\text{ cm}^2$).',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-14',
      code: 'Bài 1.14',
      sourceRef: 'SGK Tr.19',
      title: 'Tối ưu hình hộp chữ nhật không nắp đáy vuông (Hình 1.17)',
      level: 'VD',
      promptLines: [
        'Một nhà sản xuất muốn thiết kế một chiếc hộp có dạng hình hộp chữ nhật không có nắp, có đáy là hình vuông cạnh $x$ và chiều cao $h$, diện tích bề mặt bằng $108\\text{ cm}^2$ như Hình 1.17.',
        'Tìm các kích thước của chiếc hộp sao cho thể tích của hộp là lớn nhất.',
      ],
      hints: [
        'Hộp không nắp gồm 1 mặt đáy diện tích $x^2$ và 4 mặt bên diện tích $4xh$: thiết lập $x^2 + 4xh = 108$ để rút $h$ theo $x$.',
        'Thế $h$ vào công thức thể tích $V = x^2 h$ để thu được hàm bậc ba $V(x)$ trên khoảng $(0; 6\\sqrt{3})$.',
      ],
      solutionLines: [
        '1. Gọi cạnh đáy là $x > 0$ ($\\text{cm}$) và chiều cao là $h > 0$ ($\\text{cm}$).',
        '2. Diện tích bề mặt hộp không nắp: $x^2 + 4xh = 108 \\Rightarrow h = \\frac{108 - x^2}{4x}$. Điều kiện $h > 0 \\Leftrightarrow 0 < x < 6\\sqrt{3}$.',
        '3. Thể tích hộp: $V(x) = x^2 h = x^2 \\cdot \\frac{108 - x^2}{4x} = 27x - \\frac{1}{4}x^3$ ($\\text{cm}^3$).',
        "4. Đạo hàm: $V'(x) = 27 - \\frac{3}{4}x^2 = 0 \\Leftrightarrow x^2 = 36 \\Leftrightarrow x = 6$ (thỏa mãn $0 < x < 6\\sqrt{3}$).",
        '5. Từ bảng biến thiên trên $(0; 6\\sqrt{3})$, $V(x)$ đạt GTLN bằng $V(6) = 108\\text{ cm}^3$ khi cạnh đáy $x = 6\\text{ cm}$ và chiều cao $h = \\frac{108 - 36}{24} = 3\\text{ cm}$.',
      ],
      svgVisualIds: ['g12-b2-h117-box'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.17 (hộp 3D) và BBT đã dựng sẵn bằng SVG bên dưới; bạn có thể Ctrl + V ảnh gốc SGK hoặc hộp mẫu thực tế kế bên.',
    },
    {
      id: 'essay-1-15',
      code: 'Bài 1.15',
      sourceRef: 'SGK Tr.19',
      title: 'Tối ưu chi phí sản xuất bình hình trụ dung tích 1 000 cm³',
      level: 'VDC',
      promptLines: [
        'Một nhà sản xuất cần làm ra những chiếc bình có dạng hình trụ với dung tích $1\\,000\\text{ cm}^3$.',
        'Mặt trên và mặt dưới của bình làm bằng vật liệu có giá $1{,}2$ nghìn đồng/$\\text{cm}^2$, trong khi mặt bên làm bằng vật liệu có giá $0{,}75$ nghìn đồng/$\\text{cm}^2$.',
        'Tìm bán kính đáy $r$ và chiều cao $h$ của bình để chi phí vật liệu sản xuất mỗi chiếc bình là nhỏ nhất.',
      ],
      hints: [
        'Từ dung tích $V = \\pi r^2 h = 1000$, rút $h = \\frac{1000}{\\pi r^2}$ với $r > 0$.',
        'Lập hàm tổng chi phí $C(r) = 1{,}2 \\cdot 2\\pi r^2 + 0{,}75 \\cdot 2\\pi rh$ rồi tìm GTNN trên $(0; +\\infty)$.',
      ],
      solutionLines: [
        '1. Gọi bán kính đáy là $r > 0$ ($\\text{cm}$) và chiều cao là $h > 0$ ($\\text{cm}$). Từ $\\pi r^2 h = 1000 \\Rightarrow h = \\frac{1000}{\\pi r^2}$.',
        '2. Diện tích hai đáy là $2\\pi r^2$, diện tích xung quanh (mặt bên) là $2\\pi rh$.',
        '3. Hàm chi phí vật liệu (nghìn đồng): $C(r) = 1{,}2 \\cdot 2\\pi r^2 + 0{,}75 \\cdot 2\\pi r \\cdot \\frac{1000}{\\pi r^2} = 2{,}4\\pi r^2 + \\frac{1500}{r}$ với $r \\in (0; +\\infty)$.',
        "4. Đạo hàm: $C'(r) = 4{,}8\\pi r - \\frac{1500}{r^2} = 0 \\Leftrightarrow r^3 = \\frac{1500}{4{,}8\\pi} = \\frac{625}{2\\pi} \\Leftrightarrow r = \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 4{,}63\\text{ cm}$.",
        "5. Vì $C'(r) < 0$ trên $\\left(0; \\sqrt[3]{\\frac{625}{2\\pi}}\\right)$ và $C'(r) > 0$ trên $\\left(\\sqrt[3]{\\frac{625}{2\\pi}}; +\\infty\\right)$, chi phí nhỏ nhất đạt tại $r \\approx 4{,}63\\text{ cm}$ và chiều cao $h = \\frac{1000}{\\pi r^2} = 3{,}2r \\approx 14{,}83\\text{ cm}$ (chi phí khoảng $485{,}6$ nghìn đồng/bình).",
      ],
      svgVisualIds: ['g12-b2-115-cylinder'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình trụ 3D và đồ thị chi phí C(r) đã vẽ trực tiếp bằng SVG bên dưới; bạn có thể Ctrl + V ảnh bình/lon thực tế kế bên.',
    },
  ];

  return {
    id: 'g12-week-2',
    gradeCode: '12',
    weekNumber: 2,
    title: 'Thử thách Tuần 2 — Lớp 12: Giá trị lớn nhất & Giá trị nhỏ nhất của hàm số',
    subtitle: 'Khai thác trọn bộ Bài tập cuối Bài 2 (SGK Tr.19: Bài 1.10 → 1.15) theo đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 2 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
`
);

// ============================================================================
// 4. SCALABLE WEEKLY REGISTRY & SMART FILTER ENGINE (CLEAN FOR UP TO 35 WEEKS)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/weekly-challenge-registry.ts',
    String.raw`import {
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
`
);

// ============================================================================
// 5. WIRE GRADE 12 LESSON 2 INTO learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-lesson2'")) {
        src = src.replace(
            "export { buildGrade12Lesson1Challenge, buildGrade12Lesson1Units };",
            "import {\n  buildGrade12Lesson2Challenge,\n  buildGrade12Lesson2Units,\n} from './grade12-ch1-lesson2';\n\nexport {\n  buildGrade12Lesson1Challenge,\n  buildGrade12Lesson1Units,\n  buildGrade12Lesson2Challenge,\n  buildGrade12Lesson2Units,\n};"
        );
    }

    src = src.replace(
        /const isGrade12Lesson1 = toc\.grade === 12 && ls\.id === 'c12-b1';[\s\S]*?units,\s*\};/,
        `const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
        const isGrade12Lesson2 = toc.grade === 12 && ls.id === 'c12-b2';
        const units = isGrade12Lesson1
          ? buildGrade12Lesson1Units()
          : isGrade12Lesson2
            ? buildGrade12Lesson2Units()
            : ls.problemTypes.map((pt) => buildDefaultUnit(pt.id, pt.title, ls.title));

        return {
          id: ls.id,
          code: ls.code,
          title: ls.title,
          lessonChallenge: isGrade12Lesson1
            ? buildGrade12Lesson1Challenge()
            : isGrade12Lesson2
              ? buildGrade12Lesson2Challenge()
              : {
                  id: 'ls-test-' + ls.id,
                  title: 'Thử thách cuối ' + ls.code + ': ' + ls.title,
                  durationMinutes: 10,
                  questions: [units[0]?.practice ?? buildDefaultPractice(ls.title)],
                },
          units,
        };`
    );

    writeFile(rel, src);
}

// ============================================================================
// 6. UPGRADE KnowledgeTreeHubClient.tsx WITH COMPACT WEEKLY FILTER & BUMP V4
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);

    // Add Search + ChevronLeft icons if missing
    src = src.replace(
        "  ChevronDown,\n  ChevronRight,",
        "  ChevronDown,\n  ChevronLeft,\n  ChevronRight,\n  Search,"
    );

    // Swap single week1 import to scalable weekly registry
    src = src.replace(
        "import { buildGrade12Week1Challenge } from '@/modules/knowledge-tree/grade12-week1-challenge';",
        "import {\n  buildGrade12WeeklyRegistry,\n  filterWeeklyChallenges,\n} from '@/modules/knowledge-tree/weekly-challenge-registry';"
    );

    // Bump localStorage version to v4 so Bài 2's 4 rich units appear immediately
    src = src.replace(
        "const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v3';",
        "const LEARNING_PATH_STORAGE_KEY = 'aurelia_knowledge_tree_paths_v4';"
    );

    // Add compact weekly filter states
    if (!src.includes('selectedWeekNum')) {
        src = src.replace(
            "  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);",
            [
                "  const [activePeriod, setActivePeriod] = useState<ChallengePeriodCode | null>(null);",
                "  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(2);",
                "  const [weekScopeFilter, setWeekScopeFilter] = useState<string>('all');",
                "  const [weekSearchQuery, setWeekSearchQuery] = useState<string>('');",
                "  const [weekDropdownOpen, setWeekDropdownOpen] = useState<boolean>(false);",
            ].join('\n')
        );
    }

    // Replace grade12Week1Pack memo with registry + filteredWeeks + activeWeeklyEntry
    src = src.replace(
        '  const grade12Week1Pack = useMemo(() => buildGrade12Week1Challenge(), []);',
        [
            '  const grade12WeeklyEntries = useMemo(() => buildGrade12WeeklyRegistry(), []);',
            '  const filteredWeeklyEntries = useMemo(',
            '    () =>',
            '      filterWeeklyChallenges(grade12WeeklyEntries, {',
            '        semesterOrChapter: weekScopeFilter,',
            '        query: weekSearchQuery,',
            '      }),',
            '    [grade12WeeklyEntries, weekScopeFilter, weekSearchQuery]',
            '  );',
            '  const activeWeeklyEntry = useMemo(',
            '    () =>',
            '      filteredWeeklyEntries.find((w) => w.weekNumber === selectedWeekNum) ??',
            '      filteredWeeklyEntries[0] ??',
            '      null,',
            '    [filteredWeeklyEntries, selectedWeekNum]',
            '  );',
            '  const activeWeeklyIdx = useMemo(() => {',
            '    if (!activeWeeklyEntry) return -1;',
            '    return filteredWeeklyEntries.findIndex((w) => w.weekNumber === activeWeeklyEntry.weekNumber);',
            '  }, [filteredWeeklyEntries, activeWeeklyEntry]);',
        ].join('\n')
    );

    // Replace WeeklyChallengeArena render block with Compact Filter Bar + Single Selected Week
    const oldArenaBlock = /\{activeMilestone && activeMilestone\.code === 'week' && activeGrade\.gradeCode === '12' \? \(\s*<WeeklyChallengeArena[\s\S]*?\/>\s*\) : activeMilestone \? \(/;
    const newArenaBlock = `{activeMilestone && activeMilestone.code === 'week' && activeGrade.gradeCode === '12' ? (
            <div className="space-y-4">
              {/* Compact Single-Row Weekly Filter & Dropdown Navigator */}
              <div className="space-y-2.5 rounded-2xl border border-[#24324A] bg-[#0B1320]/95 p-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Lọc theo học kỳ hoặc chương"
                    value={weekScopeFilter}
                    onChange={(e) => {
                      setWeekScopeFilter(e.target.value);
                      setWeekDropdownOpen(false);
                    }}
                    className="rounded-lg border border-[#24324A] bg-[#131D2E] px-2.5 py-1.5 text-xs text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
                  >
                    <option value="all">Tất cả tuần đã nạp ({grade12WeeklyEntries.length})</option>
                    <option value="HK1">Học kỳ 1 (Tuần 1–18)</option>
                    <option value="HK2">Học kỳ 2 (Tuần 19–35)</option>
                    <option value="Chương I">Chương I · Đạo hàm &amp; Đồ thị</option>
                  </select>

                  <div className="relative min-w-[190px] flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="text"
                      value={weekSearchQuery}
                      onChange={(e) => setWeekSearchQuery(e.target.value)}
                      placeholder="Tìm nhanh tuần hoặc chủ đề (vd: Tuần 2, GTLN, hình trụ)..."
                      className="w-full rounded-lg border border-[#24324A] bg-[#131D2E] py-1.5 pr-3 pl-8 text-xs text-[#F1ECE1] placeholder:text-[#64748B] focus:border-[#E6C24A] focus:outline-none"
                    />
                  </div>

                  {/* Prev / Next Week Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={activeWeeklyIdx <= 0}
                      onClick={() => {
                        const prev = filteredWeeklyEntries[activeWeeklyIdx - 1];
                        if (prev) setSelectedWeekNum(prev.weekNumber);
                      }}
                      className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#F1ECE1] hover:border-[#E6C24A] disabled:opacity-40"
                      title="Tuần trước"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={activeWeeklyIdx < 0 || activeWeeklyIdx >= filteredWeeklyEntries.length - 1}
                      onClick={() => {
                        const next = filteredWeeklyEntries[activeWeeklyIdx + 1];
                        if (next) setSelectedWeekNum(next.weekNumber);
                      }}
                      className="rounded-lg border border-[#24324A] bg-[#131D2E] p-1.5 text-[#F1ECE1] hover:border-[#E6C24A] disabled:opacity-40"
                      title="Tuần kế tiếp"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Focused Week Selector Dropdown (Opens Only When Clicked) */}
                {activeWeeklyEntry && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setWeekDropdownOpen((o) => !o)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#E6C24A]/50 bg-[#131D2E] px-3.5 py-2 text-left text-xs transition hover:border-[#E6C24A]"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 rounded bg-[#E6C24A]/20 px-2 py-0.5 font-mono text-[11px] font-bold text-[#E6C24A]">
                          Tuần {activeWeeklyEntry.weekNumber} · {activeWeeklyEntry.semester}
                        </span>
                        <span className="truncate font-semibold text-white">
                          {activeWeeklyEntry.shortTitle}
                        </span>
                      </div>
                      <ChevronDown
                        className={
                          'h-4 w-4 shrink-0 text-[#E6C24A] transition-transform ' +
                          (weekDropdownOpen ? 'rotate-180' : '')
                        }
                      />
                    </button>

                    {weekDropdownOpen && (
                      <div className="absolute right-0 left-0 z-20 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-[#E6C24A]/45 bg-[#0B1320] p-1.5 shadow-2xl">
                        {filteredWeeklyEntries.map((entry) => {
                          const isCur = entry.weekNumber === activeWeeklyEntry.weekNumber;
                          return (
                            <button
                              key={entry.weekNumber}
                              type="button"
                              onClick={() => {
                                setSelectedWeekNum(entry.weekNumber);
                                setWeekDropdownOpen(false);
                              }}
                              className={
                                'flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition ' +
                                (isCur
                                  ? 'bg-[#E6C24A]/20 font-bold text-[#E6C24A]'
                                  : 'text-[#F1ECE1] hover:bg-[#131D2E]')
                              }
                            >
                              <span className="truncate">
                                <span className="mr-2 font-mono text-[11px]">Tuần {entry.weekNumber}:</span>
                                {entry.shortTitle}
                              </span>
                              <span className="shrink-0 text-[10px] text-[#94A3B8]">
                                {entry.pack.essayExercises.length} TL · {entry.pack.mcqQuestions.length} TN
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {activeWeeklyEntry ? (
                <WeeklyChallengeArena
                  key={activeWeeklyEntry.pack.id}
                  pack={activeWeeklyEntry.pack}
                  initialTab="essay"
                  onBackToLesson={() => setActivePeriod(null)}
                />
              ) : (
                <div className="rounded-2xl border border-dashed border-[#2E4161] bg-[#131D2E] p-8 text-center text-xs text-[#94A3B8]">
                  Không tìm thấy tuần phù hợp với bộ lọc hiện tại. Hãy xóa từ khóa hoặc chọn &quot;Tất cả tuần đã nạp&quot;.
                </div>
              )}
            </div>
          ) : activeMilestone ? (`;

    if (oldArenaBlock.test(src)) {
        src = src.replace(oldArenaBlock, newArenaBlock);
    }

    // Upgrade shortcut inside Thử thách cuối Bài so both Bài 1 (-> Tuần 1) and Bài 2 (-> Tuần 2) jump straight to their week
    const oldShortcutRegex = /\{activeLesson\.id === 'c12-b1' && \([\s\S]*?<\/button>\s*\)\}/;
    const newShortcutJsx = `{(activeLesson.id === 'c12-b1' || activeLesson.id === 'c12-b2') && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChallengeScope('none');
                            setSelectedWeekNum(activeLesson.id === 'c12-b2' ? 2 : 1);
                            setWeekScopeFilter('all');
                            setWeekSearchQuery('');
                            setActivePeriod('week');
                          }}
                          className="rounded-lg bg-[#E6C24A] px-3 py-1 text-xs font-bold text-[#0B1320] hover:brightness-105"
                        >
                          {activeLesson.id === 'c12-b2'
                            ? 'Mở trọn bộ Tự luận 1.10 → 1.15 (Thử thách Tuần 2)'
                            : 'Mở trọn bộ Tự luận 1.1 → 1.9 (Thử thách Tuần 1)'}
                        </button>
                      )}`;

    if (oldShortcutRegex.test(src)) {
        src = src.replace(oldShortcutRegex, newShortcutJsx);
    }

    writeFile(rel, src);
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 22 (LESSON 2 + WEEK 2 + WEEKLY FILTER)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step22-grade12-lesson2-week2.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson2Challenge,
  buildGrade12Lesson2Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import { buildGrade12Week2Challenge } from '@/modules/knowledge-tree/grade12-week2-challenge';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';
import {
  buildGrade12WeeklyRegistry,
  filterWeeklyChallenges,
} from '@/modules/knowledge-tree/weekly-challenge-registry';

describe('Step 22 — Grade 12 Lesson 2 (GTLN-GTNN), Week 2 Challenge & Weekly Filter', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 2', () => {
    const units = buildGrade12Lesson2Units();
    expect(units).toHaveLength(4);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12');
    const lesson2 = grade12?.chapters[0]?.lessons[1];
    expect(lesson2?.id).toBe('c12-b2');
    expect(lesson2?.units).toHaveLength(4);
    expect(lesson2?.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 6 end-of-lesson exercises (Bài 1.10 -> 1.15) into Week 2 with 4 formats', () => {
    const pack = buildGrade12Week2Challenge();
    expect(pack.weekNumber).toBe(2);
    expect(pack.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.10',
      'Bài 1.11',
      'Bài 1.12',
      'Bài 1.13',
      'Bài 1.14',
      'Bài 1.15',
    ]);
    expect(pack.trueFalseQuestions).toHaveLength(2);
    expect(pack.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('4,63', 4.63, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('14.83', 14.83, 0.03)).toBe(true);
    expect(isShortAnswerCorrect('108', 108, 0.01)).toBe(true);
  });

  it('filters weekly challenges cleanly by semester, chapter, and search query', () => {
    const registry = buildGrade12WeeklyRegistry();
    expect(registry).toHaveLength(2);

    const byKeyword = filterWeeklyChallenges(registry, {
      semesterOrChapter: 'all',
      query: 'hình trụ',
    });
    expect(byKeyword).toHaveLength(1);
    expect(byKeyword[0].weekNumber).toBe(2);

    const byHk2 = filterWeeklyChallenges(registry, {
      semesterOrChapter: 'HK2',
      query: '',
    });
    expect(byHk2).toHaveLength(0);
  });

  it('contains zero raw markdown double-asterisk tokens across Lesson 2 and Week 2', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson2Units(),
      lessonChallenge: buildGrade12Lesson2Challenge(),
      week2: buildGrade12Week2Challenge(),
    });
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 22 (BAI 2 LOP 12 + THU THACH TUAN 2 BAI 1.10->1.15 + BO LOC TUAN GON) ===');