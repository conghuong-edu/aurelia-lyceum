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
// 1. ADD LESSON 4 SVG PLOTS, VARIATION TABLES & PARALLEL RESISTOR CIRCUIT H.1.33
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    if (!src.includes('function ParallelResistorH133Svg')) {
        const circuitHelper = String.raw`
function ParallelResistorH133Svg() {
  return (
    <div className="space-y-1.5 rounded-xl border border-[#24324A] bg-[#08101C] p-3">
      <div className="text-[11px] font-semibold text-[#E6C24A]">
        Hình 1.33 (Tr.32) · Sơ đồ mạch mắc song song điện trở 8 Ω và biến trở x (Ω)
      </div>
      <svg viewBox="0 0 420 148" className="mx-auto w-full max-w-[420px] select-none">
        <defs>
          <marker id="rheo-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="#FB7185" />
          </marker>
        </defs>

        {/* Main left & right leads */}
        <line x1="28" y1="74" x2="92" y2="74" stroke="#FB7185" strokeWidth="2.2" />
        <line x1="328" y1="74" x2="392" y2="74" stroke="#FB7185" strokeWidth="2.2" />
        {/* Vertical split rails */}
        <line x1="92" y1="36" x2="92" y2="112" stroke="#FB7185" strokeWidth="2.2" />
        <line x1="328" y1="36" x2="328" y2="112" stroke="#FB7185" strokeWidth="2.2" />

        {/* Top branch: Fixed resistor 8 Ohm */}
        <line x1="92" y1="36" x2="152" y2="36" stroke="#FB7185" strokeWidth="2" />
        <polyline
          points="152,36 160,24 172,48 184,24 196,48 208,24 220,48 232,24 244,48 252,36"
          fill="none"
          stroke="#F1ECE1"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="252" y1="36" x2="328" y2="36" stroke="#FB7185" strokeWidth="2" />
        <circle cx="132" cy="36" r="3" fill="#E6C24A" />
        <circle cx="272" cy="36" r="3" fill="#E6C24A" />
        <text x="202" y="17" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700">8 Ω</text>

        {/* Bottom branch: Variable resistor x (Ohm) */}
        <line x1="92" y1="112" x2="152" y2="112" stroke="#FB7185" strokeWidth="2" />
        <polyline
          points="152,112 160,100 172,124 184,100 196,124 208,100 220,124 232,100 244,124 252,112"
          fill="none"
          stroke="#F1ECE1"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <line x1="252" y1="112" x2="328" y2="112" stroke="#FB7185" strokeWidth="2" />
        <circle cx="132" cy="112" r="3" fill="#E6C24A" />
        <circle cx="272" cy="112" r="3" fill="#E6C24A" />
        {/* Rheostat slider arrow */}
        <line x1="178" y1="138" x2="218" y2="90" stroke="#FB7185" strokeWidth="1.8" markerEnd="url(#rheo-arrow)" />
        <text x="202" y="88" textAnchor="middle" fill="#38BDF8" fontSize="12" fontWeight="700" fontStyle="italic">x (Ω)</text>
      </svg>
    </div>
  );
}

export function MathSvgVisual`;

        src = src.replace('export function MathSvgVisual', circuitHelper);
    }

    if (!src.includes("case 'g12-b4-h127-avgcost':")) {
        const lesson4Cases = String.raw`    case 'g12-b4-h127-avgcost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.27 (Tr.26) · Chi phí trung bình f(x) = (2x + 45)/x = 2 + 45/x (x ≥ 1)',
            xMin: -4,
            xMax: 90,
            yMin: -1,
            yMax: 16,
            xLabel: 'x (sp)',
            yLabel: 'y (tr)',
            fn: (x) => (x >= 3.2 ? 2 + 45 / x : null),
            xTicks: [0, 15, 30, 45, 60, 75],
            yTicks: [2, 5, 10, 15],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2 triệu/sp' },
            keyPoints: [
              { x: 15, y: 5, label: '(15; 5 tr)', dx: 8, dy: -6, guide: true },
              { x: 45, y: 3, label: '(45; 3 tr)', dx: 6, dy: -10, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-h128-vd1':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 1 (Tr.27) · y = -x³ + 3x² - 4',
              points: [
                { xLabel: '-∞', yTop: '+∞' },
                { xLabel: '0', dyMark: '0', yBottom: '-4' },
                { xLabel: '2', dyMark: '0', yTop: '0' },
                { xLabel: '+∞', yBottom: '-∞' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '+', trend: 'up' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.28 · Đồ thị y = -x³ + 3x² - 4 (Tâm đối xứng I(1; -2))',
              xMin: -2.0,
              xMax: 3.4,
              yMin: -5.2,
              yMax: 2.2,
              fn: (x) => -x * x * x + 3 * x * x - 4,
              xTicks: [-2, -1, 0, 1, 2, 3],
              yTicks: [-4, -2, 1, 2],
              keyPoints: [
                { x: -1, y: 0, label: '(-1; 0)', dx: -36, dy: -8 },
                { x: 0, y: -4, label: 'CT(0; -4)', dx: 8, dy: 4 },
                { x: 1, y: -2, label: 'I(1; -2)', dx: 8, dy: 4, guide: true },
                { x: 2, y: 0, label: 'CĐ(2; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h129-vd2':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 2 (Tr.28) · y = x³ - 2x² + 2x - 1 (Không có cực trị)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [{ sign: '+', trend: 'up' }],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.29 · Đồ thị y = x³ - 2x² + 2x - 1 (Tâm đối xứng I(2/3; -7/27))',
              xMin: -1.4,
              xMax: 2.5,
              yMin: -2.6,
              yMax: 2.8,
              fn: (x) => x * x * x - 2 * x * x + 2 * x - 1,
              xTicks: [-1, 0, 1, 2],
              yTicks: [-2, -1, 1, 2],
              keyPoints: [
                { x: 0, y: -1, label: '(0; -1)', dx: -40, dy: 4 },
                { x: 2 / 3, y: -7 / 27, label: 'I(2/3; -7/27)', dx: 8, dy: 12, guide: true },
                { x: 1, y: 0, label: '(1; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h130-vd3':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 3 (Tr.28–29) · y = (x + 1)/(x - 2)',
              points: [
                { xLabel: '-∞', yTop: '1' },
                { xLabel: '2', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
                { xLabel: '+∞', yBottom: '1' },
              ],
              intervals: [
                { sign: '-', trend: 'down' },
                { sign: '-', trend: 'down' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.30 · Đồ thị y = (x + 1)/(x - 2) (TCĐ x = 2, TCN y = 1, Tâm I(2; 1))',
              xMin: -5.5,
              xMax: 8.5,
              yMin: -5.5,
              yMax: 7.0,
              fn: (x) => (Math.abs(x - 2) > 0.12 ? (x + 1) / (x - 2) : null),
              xTicks: [-4, -2, 0, 2, 4, 6, 8],
              yTicks: [-4, -2, 1, 2, 4, 6],
              horizontalAsymptote: { y: 1, label: 'TCN: y = 1' },
              verticalAsymptotes: [{ x: 2, label: 'TCĐ: x = 2' }],
              keyPoints: [
                { x: -1, y: 0, label: '(-1; 0)', dx: -36, dy: -8 },
                { x: 0, y: -0.5, label: '(0; -1/2)', dx: -52, dy: 12 },
                { x: 2, y: 1, label: 'I(2; 1)', dx: 8, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-vd-disinfect':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng (Tr.29–30) · Nồng độ chất khử trùng f(t) = t / (2t + 10) (gam/lít, t ≥ 0)',
            xMin: -4,
            xMax: 65,
            yMin: -0.06,
            yMax: 0.62,
            xLabel: 't (phút)',
            yLabel: 'f(t)',
            fn: (t) => (t >= 0 ? t / (2 * t + 10) : null),
            xTicks: [0, 10, 20, 30, 40, 50, 60],
            yTicks: [0.1, 0.2, 0.3, 0.4, 0.5],
            horizontalAsymptote: { y: 0.5, label: 'Ngưỡng TCN: y = 0,5 gam/lít' },
            keyPoints: [
              { x: 0, y: 0, label: '(0; 0)', dx: 6, dy: -6 },
              { x: 5, y: 0.25, label: '(5; 0,25)', dx: 8, dy: 12, guide: true },
              { x: 20, y: 0.4, label: '(20; 0,4)', dx: 6, dy: 12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-h131-vd4':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 4 (Tr.30) · y = (x² - x - 1)/(x - 2)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '1', dyMark: '0', yTop: '1' },
                { xLabel: '2', dyMark: '||', yLeftBottom: '-∞', yRightTop: '+∞' },
                { xLabel: '3', dyMark: '0', yBottom: '5' },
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
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.31 · Đồ thị y = (x² - x - 1)/(x - 2) (TCĐ x = 2, TCX y = x + 1, Tâm I(2; 3))',
              xMin: -2.5,
              xMax: 6.2,
              yMin: -2.0,
              yMax: 8.5,
              fn: (x) => (Math.abs(x - 2) > 0.1 ? (x * x - x - 1) / (x - 2) : null),
              xTicks: [-2, -1, 0, 1, 2, 3, 4, 5, 6],
              yTicks: [-1, 1, 3, 5, 7],
              verticalAsymptotes: [{ x: 2, label: 'TCĐ: x = 2', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: 1, label: 'TCX: y = x + 1' },
              keyPoints: [
                { x: 1, y: 1, label: 'CĐ(1; 1)', dx: -44, dy: -8 },
                { x: 2, y: 3, label: 'I(2; 3)', dx: 8, dy: 4 },
                { x: 3, y: 5, label: 'CT(3; 5)', dx: 8, dy: 12, guide: true },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-h132-vd5':
      return (
        <div className="space-y-3">
          <VariationTableSvg
            config={{
              title: 'Bảng biến thiên Ví dụ 5 (Tr.31) · y = (x² + x - 2)/(x + 1) (Không cực trị)',
              points: [
                { xLabel: '-∞', yBottom: '-∞' },
                { xLabel: '-1', dyMark: '||', yLeftTop: '+∞', yRightBottom: '-∞' },
                { xLabel: '+∞', yTop: '+∞' },
              ],
              intervals: [
                { sign: '+', trend: 'up' },
                { sign: '+', trend: 'up' },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Hình 1.32 · Đồ thị y = (x² + x - 2)/(x + 1) (TCĐ x = -1, TCX y = x, Tâm I(-1; -1))',
              xMin: -6.0,
              xMax: 6.0,
              yMin: -5.5,
              yMax: 6.0,
              fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x + x - 2) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3, 5],
              yTicks: [-4, -2, 2, 4],
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: 0, label: 'TCX: y = x' },
              keyPoints: [
                { x: -2, y: 0, label: '(-2; 0)', dx: -42, dy: -8 },
                { x: -1, y: -1, label: 'I(-1; -1)', dx: 8, dy: 12 },
                { x: 0, y: -2, label: '(0; -2)', dx: 8, dy: 6 },
                { x: 1, y: 0, label: '(1; 0)', dx: 6, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-121ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.21a · Đồ thị y = -x³ + 3x + 1 (CT(-1; -1), CĐ(1; 3), Tâm I(0; 1))',
              xMin: -2.6,
              xMax: 2.6,
              yMin: -2.8,
              yMax: 4.5,
              fn: (x) => -x * x * x + 3 * x + 1,
              xTicks: [-2, -1, 0, 1, 2],
              yTicks: [-2, -1, 1, 2, 3, 4],
              keyPoints: [
                { x: -1, y: -1, label: 'CT(-1; -1)', dx: -44, dy: 14, guide: true },
                { x: 0, y: 1, label: 'I(0; 1)', dx: 8, dy: 4 },
                { x: 1, y: 3, label: 'CĐ(1; 3)', dx: 8, dy: -6, guide: true },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.21b · Đồ thị y = x³ + 3x² - x - 1 (Tâm đối xứng I(-1; 2))',
              xMin: -3.8,
              xMax: 1.8,
              yMin: -2.6,
              yMax: 6.4,
              fn: (x) => x * x * x + 3 * x * x - x - 1,
              xTicks: [-3, -2, -1, 0, 1],
              yTicks: [-2, 1, 2, 4, 6],
              keyPoints: [
                { x: -1 - (2 * Math.sqrt(3)) / 3, y: 2 + (16 * Math.sqrt(3)) / 9, label: 'CĐ', dx: -8, dy: -8 },
                { x: -1, y: 2, label: 'I(-1; 2)', dx: 8, dy: -4, guide: true },
                { x: -1 + (2 * Math.sqrt(3)) / 3, y: 2 - (16 * Math.sqrt(3)) / 9, label: 'CT', dx: 8, dy: 8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-122ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.22a · Đồ thị y = (2x + 1)/(x + 1) (TCĐ x = -1, TCN y = 2, Tâm I(-1; 2))',
              xMin: -5.5,
              xMax: 4.5,
              yMin: -2.5,
              yMax: 6.5,
              fn: (x) => (Math.abs(x + 1) > 0.1 ? (2 * x + 1) / (x + 1) : null),
              xTicks: [-5, -3, -1, 0, 1, 3],
              yTicks: [-2, 1, 2, 4, 6],
              horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
              verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
              keyPoints: [
                { x: -1, y: 2, label: 'I(-1; 2)', dx: 8, dy: -6 },
                { x: 0, y: 1, label: '(0; 1)', dx: 8, dy: 8 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.22b · Đồ thị y = (x + 3)/(1 - x) (TCĐ x = 1, TCN y = -1, Tâm I(1; -1))',
              xMin: -5.5,
              xMax: 6.5,
              yMin: -6.5,
              yMax: 6.0,
              fn: (x) => (Math.abs(1 - x) > 0.12 ? (x + 3) / (1 - x) : null),
              xTicks: [-5, -3, -1, 0, 1, 3, 5],
              yTicks: [-5, -3, -1, 1, 3, 5],
              horizontalAsymptote: { y: -1, label: 'TCN: y = -1' },
              verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1' }],
              keyPoints: [
                { x: -3, y: 0, label: '(-3; 0)', dx: -24, dy: -10 },
                { x: 0, y: 3, label: '(0; 3)', dx: -40, dy: -6 },
                { x: 1, y: -1, label: 'I(1; -1)', dx: 8, dy: 14 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-123ab':
      return (
        <div className="space-y-3">
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.23a · y = (2x² - x + 4)/(x - 1) (TCĐ x = 1, TCX y = 2x + 1, Tâm I(1; 3))',
              xMin: -4.0,
              xMax: 6.0,
              yMin: -10.0,
              yMax: 16.0,
              fn: (x) => (Math.abs(x - 1) > 0.14 ? (2 * x * x - x + 4) / (x - 1) : null),
              xTicks: [-3, -1, 0, 1, 3, 5],
              yTicks: [-8, -4, 3, 8, 12],
              verticalAsymptotes: [{ x: 1, label: 'x = 1', labelSide: 'left' }],
              obliqueAsymptote: { a: 2, b: 1, label: 'TCX: y = 2x + 1' },
              keyPoints: [
                { x: 1 - Math.sqrt(10) / 2, y: 3 - 2 * Math.sqrt(10), label: 'CĐ', dx: -24, dy: -8 },
                { x: 1, y: 3, label: 'I(1; 3)', dx: 8, dy: 4 },
                { x: 1 + Math.sqrt(10) / 2, y: 3 + 2 * Math.sqrt(10), label: 'CT', dx: 8, dy: 12 },
              ],
            }}
          />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.23b · y = (x² + 2x + 1)/(x + 3) (TCĐ x = -3, TCX y = x - 1, Tâm I(-3; -4))',
              xMin: -9.0,
              xMax: 4.5,
              yMin: -13.0,
              yMax: 6.0,
              fn: (x) => (Math.abs(x + 3) > 0.15 ? (x * x + 2 * x + 1) / (x + 3) : null),
              xTicks: [-8, -5, -3, -1, 0, 2, 4],
              yTicks: [-12, -8, -4, 2, 4],
              verticalAsymptotes: [{ x: -3, label: 'x = -3', labelSide: 'left' }],
              obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
              keyPoints: [
                { x: -5, y: -8, label: 'CĐ(-5; -8)', dx: -30, dy: -10 },
                { x: -3, y: -4, label: 'I(-3; -4)', dx: 8, dy: 4 },
                { x: -1, y: 0, label: 'CT(-1; 0)', dx: 6, dy: -8 },
              ],
            }}
          />
        </div>
      );

    case 'g12-b4-124-koh':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.24 (Tr.32) · Nồng độ KOH C(x) = (3000 + 8x)/(30 + x) (mg/ml, x ≥ 0)',
            xMin: -15,
            xMax: 240,
            yMin: -8,
            yMax: 112,
            xLabel: 'x (ml)',
            yLabel: 'C(x)',
            fn: (x) => (x >= 0 ? (3000 + 8 * x) / (30 + x) : null),
            xTicks: [0, 30, 60, 120, 180, 240],
            yTicks: [8, 30, 60, 100],
            horizontalAsymptote: { y: 8, label: 'Ngưỡng sàn TCN: y = 8 mg/ml' },
            keyPoints: [
              { x: 0, y: 100, label: '(0; 100 mg/ml)', dx: 8, dy: 4 },
              { x: 30, y: 54, label: '(30; 54)', dx: 8, dy: -6, guide: true },
            ],
          }}
        />
      );

    case 'g12-b4-125-resistor':
      return (
        <div className="space-y-3">
          <ParallelResistorH133Svg />
          <FunctionPlotSvg
            config={{
              title: 'Bài 1.25 (Tr.32) · Điện trở tương đương R(x) = 8x / (x + 8) (Ω, x > 0)',
              xMin: -3,
              xMax: 56,
              yMin: -0.8,
              yMax: 9.6,
              xLabel: 'x (Ω)',
              yLabel: 'R (Ω)',
              fn: (x) => (x >= 0 ? (8 * x) / (x + 8) : null),
              xTicks: [0, 8, 16, 24, 32, 40, 48],
              yTicks: [2, 4, 6, 8],
              horizontalAsymptote: { y: 8, label: 'TCN: R = 8 Ω (không bao giờ vượt quá)' },
              keyPoints: [
                { x: 8, y: 4, label: '(8 Ω; 4 Ω)', dx: 8, dy: 12, guide: true },
                { x: 24, y: 6, label: '(24 Ω; 6 Ω)', dx: 6, dy: 12, guide: true },
              ],
            }}
          />
        </div>
      );

    default:`;

        src = src.replace('    default:', lesson4Cases);
    }

    writeFile(rel, src);
}

// ============================================================================
// 2. DEDICATED MODULE FOR GRADE 12 LESSON 4 (4 UNITS + FULL END-OF-LESSON PACK)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-lesson4.ts',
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

export function buildGrade12Lesson4Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b4-d1-p1',
      label: 'Chú ý tâm đối xứng (SGK Tr.27)',
      prompt: 'Tâm đối xứng của đồ thị hàm số bậc ba $y = -x^3 + 3x^2 - 4$ (Hình 1.28) là điểm nào sau đây?',
      options: ['$I(1; -2)$', '$I(0; -4)$', '$I(2; 0)$', '$I(-1; 0)$'],
      correctIndex: 0,
      explanation: "Hoành độ tâm đối xứng là nghiệm của $y'' = -6x + 6 = 0 \\Leftrightarrow x = 1$. Khi đó $y(1) = -1 + 3 - 4 = -2$, nên $I(1; -2)$.",
    },
    {
      id: 'g12-b4-d1-p2',
      label: 'Luyện tập 1 (SGK Tr.28)',
      prompt: 'Khẳng định nào sau đây đúng về hàm số $y = -2x^3 + 3x^2 - 5x$?',
      options: [
        'Hàm số nghịch biến trên $\\mathbb{R}$, không có cực trị và có tâm đối xứng $I\\left(\\frac{1}{2}; -2\\right)$',
        'Hàm số có $2$ điểm cực trị và tâm đối xứng $I\\left(\\frac{1}{2}; -2\\right)$',
        'Hàm số đồng biến trên $\\mathbb{R}$ và đi qua gốc tọa độ $O(0; 0)$',
        'Đồ thị hàm số có tiệm cận ngang $y = 0$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = -6x^2 + 6x - 5 < 0$ với mọi $x \\in \\mathbb{R}$ (vì $\\Delta' = -21 < 0$) nên nghịch biến trên $\\mathbb{R}$, không có cực trị. Tâm đối xứng tại $x = -\\frac{3}{3(-2)} = \\frac{1}{2}$, $y\\left(\\frac{1}{2}\\right) = -2$.",
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b4-d2-p1',
      label: 'Ví dụ 3 (SGK Tr.28–29)',
      prompt: 'Đồ thị hàm số phân thức $y = \\frac{x + 1}{x - 2}$ nhận điểm nào làm tâm đối xứng?',
      options: ['$I(2; 1)$', '$I(1; 2)$', '$I(-1; 0)$', '$I(2; -1)$'],
      correctIndex: 0,
      explanation: 'Đồ thị hàm nhất biến nhận giao điểm của tiệm cận đứng ($x = 2$) và tiệm cận ngang ($y = 1$) làm tâm đối xứng $I(2; 1)$.',
    },
    {
      id: 'g12-b4-d2-p2',
      label: 'Bài 1.22b (SGK Tr.32)',
      prompt: 'Đồ thị hàm số $y = \\frac{x + 3}{1 - x}$ đồng biến hay nghịch biến trên từng khoảng xác định và có tâm đối xứng là điểm nào?',
      options: [
        'Đồng biến trên $(-\\infty; 1)$ và $(1; +\\infty)$; tâm đối xứng $I(1; -1)$',
        'Nghịch biến trên $(-\\infty; 1)$ và $(1; +\\infty)$; tâm đối xứng $I(1; -1)$',
        'Đồng biến trên $(-\\infty; 1)$ và $(1; +\\infty)$; tâm đối xứng $I(1; 1)$',
        'Nghịch biến trên $\\mathbb{R} \\setminus \\{1\\}$; tâm đối xứng $I(-1; 1)$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = \\frac{4}{(1 - x)^2} > 0$ với mọi $x \\neq 1$ nên hàm số đồng biến trên từng khoảng $(-\\infty; 1)$ và $(1; +\\infty)$. TCĐ $x = 1$, TCN $y = -1 \\Rightarrow I(1; -1)$.",
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b4-d3-p1',
      label: 'Ví dụ 4 (SGK Tr.30–31)',
      prompt: 'Tâm đối xứng của đồ thị hàm số $y = \\frac{x^2 - x - 1}{x - 2}$ là giao điểm của hai đường tiệm cận nào và có tọa độ bằng bao nhiêu?',
      options: [
        'Giao của $x = 2$ và $y = x + 1$, tức $I(2; 3)$',
        'Giao của $x = 2$ và $y = x - 1$, tức $I(2; 1)$',
        'Giao của $x = 2$ và $y = 1$, tức $I(2; 1)$',
        'Giao của $x = 1$ và $y = x + 2$, tức $I(1; 3)$',
      ],
      correctIndex: 0,
      explanation: 'Viết $y = x + 1 + \\frac{1}{x - 2}$ suy ra TCĐ $x = 2$ và TCX $y = x + 1$. Giao điểm hai tiệm cận là $I(2; 2 + 1) = I(2; 3)$.',
    },
    {
      id: 'g12-b4-d3-p2',
      label: 'Luyện tập 3 (SGK Tr.32)',
      prompt: 'Với hàm số $y = \\frac{-x^2 + 3x - 1}{x - 2}$, phát biểu nào sau đây đúng?',
      options: [
        'Hàm số nghịch biến trên $(-\\infty; 2)$ và $(2; +\\infty)$, không có cực trị, tâm đối xứng $I(2; -1)$',
        'Hàm số có $2$ điểm cực trị là $x = 1$ và $x = 3$',
        'Đồ thị có tiệm cận xiên $y = x - 1$ và tâm đối xứng $I(2; 1)$',
        'Hàm số đồng biến trên từng khoảng xác định',
      ],
      correctIndex: 0,
      explanation: "Chia đa thức: $y = -x + 1 + \\frac{1}{x - 2} \\Rightarrow y' = -1 - \\frac{1}{(x - 2)^2} < 0$. Hàm nghịch biến, không có cực trị; giao TCĐ $x = 2$ và TCX $y = -x + 1$ là $I(2; -1)$.",
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b4-d4-p1',
      label: 'Vận dụng bể khử trùng (SGK Tr.29–30)',
      prompt: 'Bể ban đầu có $200$ lít nước; mỗi phút bơm thêm $40$ lít nước và $20$ gam chất khử trùng. Biểu thức nồng độ $f(t)$ (gam/lít) sau $t$ phút và ngưỡng giới hạn khi $t \\to +\\infty$ là:',
      options: [
        '$f(t) = \\frac{20t}{200 + 40t} = \\frac{t}{2t + 10}$; luôn tăng nhưng không vượt quá $0{,}5$ gam/lít',
        '$f(t) = \\frac{20t}{200 + 40t}$; luôn giảm về $0{,}5$ gam/lít',
        '$f(t) = \\frac{20 + t}{200 + 40t}$; không vượt quá $0{,}25$ gam/lít',
        '$f(t) = \\frac{40t}{200 + 20t}$; không vượt quá $2$ gam/lít',
      ],
      correctIndex: 0,
      explanation: "Sau $t$ phút, thể tích là $200 + 40t$ lít và lượng chất là $20t$ gam, nên $f(t) = \\frac{t}{2t + 10} = 0{,}5 - \\frac{5}{2t + 10}$. Có $f'(t) > 0$ và $f(t) < 0{,}5$ với mọi $t \\ge 0$.",
    },
    {
      id: 'g12-b4-d4-p2',
      label: 'Bài 1.25 (SGK Tr.32 — Điện trở song song)',
      prompt: 'Điện trở $8\\,\\Omega$ mắc song song với biến trở $x\\,(\\Omega)$ có điện trở tương đương $R(x) = \\frac{8x}{x + 8}$ ($x > 0$). Khi tăng giá trị biến trở $x$ thì $R(x)$ biến thiên ra sao?',
      options: [
        'Tăng dần nhưng luôn nhỏ hơn $8\\,\\Omega$ (tiệm cận ngang $y = 8$)',
        'Giảm dần về $0\\,\\Omega$',
        'Tăng vô hạn khi $x \\to +\\infty$',
        'Đạt cực đại tại $x = 8\\,\\Omega$ rồi giảm',
      ],
      correctIndex: 0,
      explanation: "Viết $R(x) = 8 - \\frac{64}{x + 8}$, có $R'(x) = \\frac{64}{(x + 8)^2} > 0$ nên $R(x)$ luôn tăng theo $x$ nhưng bị chặn trên bởi ngưỡng $8\\,\\Omega$.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b4-d1',
    problemTypeTitle: 'Dạng 1: Sơ đồ khảo sát tổng quát & Hàm đa thức bậc ba',
    theoryContent: 'Sơ đồ 3 bước khảo sát hàm số và đặc trưng đồ thị hàm đa thức bậc ba.',
    methodSections: [
      {
        heading: '1. Sơ đồ tổng quát khảo sát và vẽ đồ thị hàm số y = f(x) (SGK Tr.26)',
        lines: [
          '1. Tìm tập xác định $D$ của hàm số.',
          "2. Khảo sát sự biến thiên: tính đạo hàm $y'$; tìm điểm tới hạn ($y' = 0$ hoặc không tồn tại); xét dấu $y'$ để kết luận khoảng đơn điệu và cực trị; tìm các giới hạn vô cực, giới hạn tại vô cực và tiệm cận (nếu có); lập bảng biến thiên.",
          '3. Vẽ đồ thị dựa vào bảng biến thiên: xác định thêm các điểm đặc biệt (giao với $Ox, Oy$), lưu ý tính đối xứng (tâm đối xứng, trục đối xứng) để nét vẽ chuẩn xác.',
        ],
      },
      {
        heading: '2. Đặc trưng đồ thị hàm bậc ba y = ax³ + bx² + cx + d (a ≠ 0) (SGK Tr.27)',
        lines: [
          '- Tập xác định là $\\mathbb{R}$, đồ thị KHÔNG có đường tiệm cận.',
          "- Luôn nhận điểm uốn $I\\left(x_0; y(x_0)\\right)$ với hoành độ $x_0 = -\\frac{b}{3a}$ (nghiệm của $y'' = 0$) làm tâm đối xứng.",
          "- Có hai dáng hình chính: có $2$ cực trị (khi $y' = 0$ có $2$ nghiệm phân biệt) hoặc luôn đơn điệu, không cực trị (khi $y' = 0$ vô nghiệm hoặc có nghiệm kép).",
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ chuẩn SGK Trang 27–28 (Ví dụ 1 có 2 cực trị, Ví dụ 2 không cực trị, Luyện tập 1).',
    examples: [
      {
        id: 'g12-b4-d1-ex1',
        label: 'Ví dụ 1 · VD1 SGK (Tr.27)',
        title: 'Khảo sát và vẽ đồ thị hàm bậc ba có 2 cực trị: $y = -x^3 + 3x^2 - 4$',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = -x^3 + 3x^2 - 4$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R}$.',
          "2. Sự biến thiên: $y' = -3x^2 + 6x = 0 \\Leftrightarrow x = 0$ hoặc $x = 2$. Hàm đồng biến trên $(0; 2)$; nghịch biến trên $(-\\infty; 0)$ và $(2; +\\infty)$. Đạt cực tiểu tại $x = 0$ ($y_{\\text{CT}} = -4$) và cực đại tại $x = 2$ ($y_{\\text{CĐ}} = 0$).",
          '3. Giới hạn tại vô cực: $\\lim_{x \\to -\\infty} y = +\\infty$, $\\lim_{x \\to +\\infty} y = -\\infty$.',
          '4. Đồ thị (Hình 1.28): Giao $Oy$ tại $(0; -4)$; giao $Ox$ tại $(-1; 0)$ và $(2; 0)$; tâm đối xứng là $I(1; -2)$ (trung điểm hai điểm cực trị).',
        ],
        svgVisualId: 'g12-b4-h128-vd1',
      },
      {
        id: 'g12-b4-d1-ex2',
        label: 'Ví dụ 2 · VD2 SGK (Tr.28)',
        title: 'Khảo sát hàm bậc ba luôn đồng biến: $y = x^3 - 2x^2 + 2x - 1$',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = x^3 - 2x^2 + 2x - 1$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R}$.',
          "2. Sự biến thiên: $y' = 3x^2 - 4x + 2 > 0$ với mọi $x \\in \\mathbb{R}$ (vì $\\Delta' = -2 < 0$). Hàm số luôn đồng biến trên $\\mathbb{R}$ và không có cực trị.",
          '3. Giới hạn: $\\lim_{x \\to -\\infty} y = -\\infty$, $\\lim_{x \\to +\\infty} y = +\\infty$.',
          "4. Đồ thị (Hình 1.29): Giao $Oy$ tại $(0; -1)$; giao $Ox$ tại $(1; 0)$ (vì $(x - 1)(x^2 - x + 1) = 0$); tâm đối xứng tại $y'' = 6x - 4 = 0 \\Rightarrow I\\left(\\frac{2}{3}; -\\frac{7}{27}\\right)$.",
        ],
        svgVisualId: 'g12-b4-h129-vd2',
      },
      {
        id: 'g12-b4-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.28)',
        title: 'Khảo sát hàm bậc ba luôn nghịch biến: $y = -2x^3 + 3x^2 - 5x$',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = -2x^3 + 3x^2 - 5x$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R}$.',
          "2. Sự biến thiên: $y' = -6x^2 + 6x - 5$. Do $\\Delta' = 3^2 - (-6)(-5) = -21 < 0$ và $a = -6 < 0$, ta có $y' < 0$ với mọi $x \\in \\mathbb{R}$. Hàm nghịch biến trên $\\mathbb{R}$, không có cực trị.",
          '3. Giới hạn: $\\lim_{x \\to -\\infty} y = +\\infty$, $\\lim_{x \\to +\\infty} y = -\\infty$.',
          "4. Đồ thị đi qua gốc tọa độ $O(0; 0)$, điểm $(1; -4)$ và nhận $I\\left(\\frac{1}{2}; -2\\right)$ (tại $y'' = -12x + 6 = 0$) làm tâm đối xứng.",
        ],
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b4-d2',
    problemTypeTitle: 'Dạng 2: Khảo sát và vẽ đồ thị hàm phân thức y = (ax + b)/(cx + d)',
    theoryContent: 'Khảo sát hàm nhất biến, tiệm cận đứng/ngang, tâm đối xứng và hai trục đối xứng.',
    methodSections: [
      {
        heading: '1. Đặc trưng đồ thị hàm phân thức bậc nhất trên bậc nhất (SGK Tr.28–29)',
        lines: [
          'Xét $y = \\frac{ax + b}{cx + d}$ ($c \\neq 0, ad - bc \\neq 0$):',
          "- Đạo hàm $y' = \\frac{ad - bc}{(cx + d)^2}$ luôn giữ nguyên một dấu trên hai khoảng xác định $\\Rightarrow$ hàm số luôn đồng biến (nếu $ad - bc > 0$) hoặc luôn nghịch biến (nếu $ad - bc < 0$) trên từng khoảng xác định, KHÔNG có cực trị.",
          '- Tiệm cận đứng: $x = -\\frac{d}{c}$; tiệm cận ngang: $y = \\frac{a}{c}$.',
        ],
        calloutTitle: 'Tính đối xứng đặc trưng của đồ thị hypebol',
        calloutLines: [
          '- Nhận giao điểm $I\\left(-\\frac{d}{c}; \\frac{a}{c}\\right)$ của tiệm cận đứng và tiệm cận ngang làm tâm đối xứng.',
          '- Nhận hai đường phân giác của các góc tạo bởi hai đường tiệm cận làm hai trục đối xứng.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ trọng tâm SGK Trang 26–29 (Ví dụ 3 Hình 1.30 & Mở đầu/LT2 Hình 1.27).',
    examples: [
      {
        id: 'g12-b4-d2-ex1',
        label: 'Ví dụ 1 · VD3 SGK (Tr.28–29)',
        title: 'Khảo sát và vẽ đồ thị hàm số $y = \\frac{x + 1}{x - 2}$ (Hình 1.30)',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = \\frac{x + 1}{x - 2}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{2\\}$.',
          "2. Sự biến thiên: $y' = -\\frac{3}{(x - 2)^2} < 0$ với mọi $x \\neq 2$. Hàm số nghịch biến trên $(-\\infty; 2)$ và $(2; +\\infty)$, không có cực trị.",
          '3. Tiệm cận: TCĐ $x = 2$ (vì $\\lim_{x \\to 2^-} y = -\\infty, \\lim_{x \\to 2^+} y = +\\infty$); TCN $y = 1$ (vì $\\lim_{x \\to \\pm\\infty} y = 1$).',
          '4. Đồ thị (Hình 1.30): Giao $Oy$ tại $\\left(0; -\\frac{1}{2}\\right)$, giao $Ox$ tại $(-1; 0)$; nhận $I(2; 1)$ làm tâm đối xứng và hai đường phân giác góc tạo bởi $x = 2, y = 1$ làm trục đối xứng.',
        ],
        svgVisualId: 'g12-b4-h130-vd3',
      },
      {
        id: 'g12-b4-d2-ex2',
        label: 'Ví dụ 2 · Luyện tập 2 (Tr.26 & 29)',
        title: 'Mở đầu thực tế: Khảo sát chi phí trung bình $f(x) = \\frac{2x + 45}{x}$ ($x \\ge 1$)',
        prompt: 'Chi phí sản xuất $x$ đơn vị sản phẩm là $C(x) = 2x + 45$ (triệu đồng). Khảo sát hàm chi phí trung bình $f(x) = \\frac{C(x)}{x}$ với $x \\ge 1$ và giải thích ý nghĩa đồ thị Hình 1.27.',
        solutionLines: [
          '1. Với $x \\ge 1$, viết $f(x) = 2 + \\frac{45}{x}$.',
          "2. Đạo hàm: $f'(x) = -\\frac{45}{x^2} < 0$ với mọi $x \\ge 1 \\Rightarrow$ chi phí trung bình luôn giảm khi tăng sản lượng $x$.",
          '3. Giới hạn: $\\lim_{x \\to +\\infty} f(x) = 2$ (TCN $y = 2$). Hơn nữa $f(x) = 2 + \\frac{45}{x} > 2$ với mọi $x \\ge 1$.',
          '4. Trên Hình 1.27, nhánh đồ thị đi xuống liên tục và tiến sát phía trên đường thẳng nằm ngang $y = 2$ (không cắt đường $y = 2$).',
        ],
        svgVisualId: 'g12-b4-h127-avgcost',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b4-d3',
    problemTypeTitle: 'Dạng 3: Khảo sát và vẽ đồ thị hàm phân thức bậc hai trên bậc nhất',
    theoryContent: 'Khảo sát hàm phân thức bậc 2/1 bằng phép chia đa thức, tìm TCĐ, TCX, cực trị và tâm đối xứng.',
    methodSections: [
      {
        heading: '1. Đặc trưng đồ thị hàm y = (ax² + bx + c)/(px + q) (SGK Tr.30–32)',
        lines: [
          'Với $a \\neq 0, p \\neq 0$ và tử thức không chia hết cho mẫu thức:',
          '1. Chia đa thức viết về dạng $y = mx + n + \\frac{k}{px + q}$ ($k \\neq 0$) để thấy ngay đạo hàm $y\' = m - \\frac{kp}{(px + q)^2}$ và tiệm cận xiên $y = mx + n$.',
          '2. Tiệm cận đứng là $x = -\\frac{q}{p}$; tiệm cận xiên là $y = mx + n$ (không có tiệm cận ngang).',
          '3. Đồ thị có hai dạng: có $2$ cực trị (nếu $m$ và $kp$ cùng dấu) hoặc luôn đơn điệu, không có cực trị (nếu $m$ và $kp$ trái dấu).',
        ],
        calloutTitle: 'Tính đối xứng của đồ thị hàm bậc 2 trên bậc 1',
        calloutLines: [
          '- Nhận giao điểm $I$ của tiệm cận đứng và tiệm cận xiên làm tâm đối xứng.',
          '- Nhận hai đường phân giác của các góc tạo bởi tiệm cận đứng và tiệm cận xiên làm hai trục đối xứng.',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ đầy đủ hai trường hợp (Ví dụ 4 có 2 cực trị, Ví dụ 5 không cực trị, Luyện tập 3).',
    examples: [
      {
        id: 'g12-b4-d3-ex1',
        label: 'Ví dụ 1 · VD4 SGK (Tr.30–31)',
        title: 'Trường hợp có 2 cực trị: $y = \\frac{x^2 - x - 1}{x - 2}$ (Hình 1.31)',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = \\frac{x^2 - x - 1}{x - 2}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{2\\}$. Chia đa thức: $y = x + 1 + \\frac{1}{x - 2}$.',
          "2. Sự biến thiên: $y' = 1 - \\frac{1}{(x - 2)^2} = \\frac{x^2 - 4x + 3}{(x - 2)^2} = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$. Đồng biến trên $(-\\infty; 1)$ và $(3; +\\infty)$; nghịch biến trên $(1; 2)$ và $(2; 3)$. CĐ tại $x = 1$ ($y_{\\text{CĐ}} = 1$), CT tại $x = 3$ ($y_{\\text{CT}} = 5$).",
          '3. Tiệm cận: TCĐ $x = 2$, TCX $y = x + 1$.',
          '4. Đồ thị (Hình 1.31): Giao $Oy$ tại $\\left(0; \\frac{1}{2}\\right)$, giao $Ox$ tại $\\left(\\frac{1 \\pm \\sqrt{5}}{2}; 0\\right)$, tâm đối xứng $I(2; 3)$.',
        ],
        svgVisualId: 'g12-b4-h131-vd4',
      },
      {
        id: 'g12-b4-d3-ex2',
        label: 'Ví dụ 2 · VD5 SGK (Tr.31–32)',
        title: 'Trường hợp không có cực trị: $y = \\frac{x^2 + x - 2}{x + 1}$ (Hình 1.32)',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = \\frac{x^2 + x - 2}{x + 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{-1\\}$. Chia đa thức: $y = x - \\frac{2}{x + 1}$.',
          "2. Sự biến thiên: $y' = 1 + \\frac{2}{(x + 1)^2} > 0$ với mọi $x \\neq -1$. Hàm số đồng biến trên $(-\\infty; -1)$ và $(-1; +\\infty)$, không có cực trị.",
          '3. Tiệm cận: TCĐ $x = -1$, TCX $y = x$.',
          '4. Đồ thị (Hình 1.32): Giao $Oy$ tại $(0; -2)$, giao $Ox$ tại $(-2; 0)$ và $(1; 0)$, tâm đối xứng $I(-1; -1)$.',
        ],
        svgVisualId: 'g12-b4-h132-vd5',
      },
      {
        id: 'g12-b4-d3-ex3',
        label: 'Ví dụ 3 · Luyện tập 3 (Tr.32)',
        title: 'Hàm bậc 2/1 luôn nghịch biến: $y = \\frac{-x^2 + 3x - 1}{x - 2}$',
        prompt: 'Khảo sát sự biến thiên và vẽ đồ thị của hàm số $y = \\frac{-x^2 + 3x - 1}{x - 2}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{2\\}$. Chia đa thức: $y = -x + 1 + \\frac{1}{x - 2}$.',
          "2. Đạo hàm: $y' = -1 - \\frac{1}{(x - 2)^2} < 0$ với mọi $x \\neq 2$. Hàm nghịch biến trên $(-\\infty; 2)$ và $(2; +\\infty)$, không có cực trị.",
          '3. Tiệm cận: TCĐ $x = 2$, TCX $y = -x + 1$. Tâm đối xứng là $I(2; -1)$.',
          '4. Giao $Oy$ tại $\\left(0; \\frac{1}{2}\\right)$, giao $Ox$ tại $\\left(\\frac{3 \\pm \\sqrt{5}}{2}; 0\\right)$.',
        ],
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b4-d4',
    problemTypeTitle: 'Dạng 4: Ứng dụng khảo sát & vẽ đồ thị vào bài toán thực tế (Hóa học, Vật lý)',
    theoryContent: 'Thiết lập hàm phân thức từ bài toán thực tế, khảo sát trên miền dương và diễn giải ngưỡng bão hòa.',
    methodSections: [
      {
        heading: '1. Kỹ năng mô hình hóa hàm phân thức thực tế (SGK Tr.29–32)',
        lines: [
          '1. Lập biểu thức tỉ số $f(x) = \\frac{A(x)}{B(x)}$ trên miền thực tế ($x \\ge 0$ hoặc $x > 0$): ví dụ nồng độ $= \\frac{\\text{chất tan}}{\\text{thể tích}}$, điện trở tương đương song song $R = \\frac{R_1 R_2}{R_1 + R_2}$.',
          '2. Khảo sát dấu đạo hàm trên nửa trục dương để kết luận xu hướng tăng/giảm.',
          '3. Dùng tiệm cận ngang $y = y_0$ kết hợp phép tách $f(x) = y_0 \\pm \\frac{k}{cx + d}$ để giải thích chặt chẽ ngưỡng trần (luôn nhỏ hơn $y_0$) hoặc ngưỡng sàn (luôn lớn hơn $y_0$).',
        ],
      },
    ],
    workedExample: 'Xem 3 bài toán liên môn chuẩn SGK (Vận dụng bể khử trùng, Bài 1.24 KOH, Bài 1.25 mạch điện).',
    examples: [
      {
        id: 'g12-b4-d4-ex1',
        label: 'Ví dụ 1 · Vận dụng (Tr.29–30)',
        title: 'Xử lý nước: Nồng độ chất khử trùng $f(t) = \\frac{20t}{200 + 40t}$ ($t \\ge 0$)',
        prompt: 'Một bể chứa ban đầu có $200$ lít nước. Mỗi phút bơm thêm $40$ lít nước và cho vào $20$ gam chất khử trùng. a) Tính nồng độ sau $t$ phút. b) Khảo sát và vẽ đồ thị $f(t)$ ($t \\ge 0$). c) Giải thích vì sao nồng độ luôn tăng nhưng không vượt quá $0{,}5$ gam/lít.',
        solutionLines: [
          '1. Câu a) Sau $t$ phút: thể tích nước $V(t) = 200 + 40t$ (lít), khối lượng chất khử trùng $20t$ (gam). Nồng độ là $f(t) = \\frac{20t}{200 + 40t} = \\frac{t}{2t + 10}$ (gam/lít).',
          "2. Câu b) Với $t \\ge 0$, $f'(t) = \\frac{10}{(2t + 10)^2} > 0 \\Rightarrow$ hàm đồng biến trên $[0; +\\infty)$, $f(0) = 0$ và $\\lim_{t \\to +\\infty} f(t) = 0{,}5$ (TCN $y = 0{,}5$).",
          '3. Câu c) Vì $f(t) = 0{,}5 - \\frac{5}{2t + 10} < 0{,}5$ với mọi $t \\ge 0$ và $f(t)$ đồng biến, nồng độ chất khử trùng luôn tăng theo $t$ nhưng không bao giờ vượt quá ngưỡng $0{,}5$ gam/lít (chính là nồng độ của dòng nước bơm vào: $\\frac{20}{40} = 0{,}5$ gam/lít).',
        ],
        svgVisualId: 'g12-b4-vd-disinfect',
        needsIllustration: true,
        illustrationHint: 'Đồ thị nồng độ f(t) đã dựng trực tiếp bằng SVG; có thể Ctrl + V thêm ảnh bể nước thực tế nếu muốn.',
      },
      {
        id: 'g12-b4-d4-ex2',
        label: 'Ví dụ 2 · Bài 1.24 (Tr.32)',
        title: 'Hóa học: Pha trộn dung dịch KOH $C(x) = \\frac{3000 + 8x}{30 + x}$ ($x \\ge 0$)',
        prompt: 'Cốc chứa $30\\text{ ml}$ dung dịch KOH nồng độ $100\\text{ mg/ml}$; trộn thêm $x\\text{ ml}$ dung dịch KOH nồng độ $8\\text{ mg/ml}$. Tính $C(x)$, khảo sát đồ thị và giải thích vì sao nồng độ giảm nhưng luôn lớn hơn $8\\text{ mg/ml}$.',
        solutionLines: [
          '1. Khối lượng KOH ban đầu là $30 \\cdot 100 = 3000\\text{ mg}$; khối lượng thêm vào là $8x\\text{ mg}$; tổng thể tích là $30 + x\\text{ ml}$. Suy ra $C(x) = \\frac{3000 + 8x}{30 + x} = 8 + \\frac{2760}{x + 30}$ (mg/ml).',
          "2. Trên $[0; +\\infty)$, $C'(x) = -\\frac{2760}{(x + 30)^2} < 0$ nên $C(x)$ luôn giảm từ $C(0) = 100\\text{ mg/ml}$ và tiến dần tới $\\lim_{x \\to +\\infty} C(x) = 8\\text{ mg/ml}$ (TCN $y = 8$).",
          '3. Do $\\frac{2760}{x + 30} > 0$ với mọi $x \\ge 0$, nồng độ KOH giảm theo $x$ nhưng luôn lớn hơn $8\\text{ mg/ml}$.',
        ],
        svgVisualId: 'g12-b4-124-koh',
        needsIllustration: true,
        illustrationHint: 'Đồ thị C(x) đã vẽ bằng SVG; bạn có thể Ctrl + V thêm ảnh thí nghiệm hóa học kế bên.',
      },
      {
        id: 'g12-b4-d4-ex3',
        label: 'Ví dụ 3 · Bài 1.25 (Tr.32)',
        title: 'Vật lý: Mạch điện trở $8\\,\\Omega$ mắc song song biến trở $x\\,(\\Omega)$ (Hình 1.33)',
        prompt: 'Mắc song song điện trở $8\\,\\Omega$ với biến trở $x\\,(\\Omega)$ ($x > 0$). Lập hàm điện trở tương đương $R(x)$, vẽ đồ thị và giải thích vì sao $R(x)$ tăng theo $x$ nhưng không bao giờ vượt quá $8\\,\\Omega$.',
        solutionLines: [
          '1. Áp dụng công thức mắc song song $R = \\frac{R_1 R_2}{R_1 + R_2}$, ta có $R(x) = \\frac{8x}{x + 8} = 8 - \\frac{64}{x + 8}$ ($x > 0$).',
          "2. Đạo hàm $R'(x) = \\frac{64}{(x + 8)^2} > 0$ với mọi $x > 0$ nên khi $x$ tăng thì điện trở tương đương $R(x)$ tăng.",
          '3. Vì $\\lim_{x \\to +\\infty} R(x) = 8$ (TCN $y = 8$) và $R(x) = 8 - \\frac{64}{x + 8} < 8$ với mọi $x > 0$, điện trở tương đương của mạch song song không bao giờ vượt quá $8\\,\\Omega$.',
        ],
        svgVisualId: 'g12-b4-125-resistor',
        needsIllustration: true,
        illustrationHint: 'Sơ đồ mạch Hình 1.33 và đồ thị R(x) đã vẽ sẵn bằng SVG; có thể Ctrl + V ảnh mạch điện thực tế nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson4Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b4',
    title: 'Thử thách cuối Bài 4: Khảo sát & Vẽ đồ thị hàm số (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b4-q1',
        label: 'Câu 1 · Bài 1.21a (Tr.32)',
        prompt: 'Hàm số $y = -x^3 + 3x + 1$ đạt cực đại và cực tiểu tại các điểm có tọa độ lần lượt là:',
        options: [
          'CĐ $(1; 3)$ và CT $(-1; -1)$',
          'CĐ $(-1; -1)$ và CT $(1; 3)$',
          'CĐ $(1; 5)$ và CT $(-1; -3)$',
          'Hàm số không có cực trị',
        ],
        correctIndex: 0,
        explanation: "Ta có $y' = -3x^2 + 3 = 0 \\Leftrightarrow x = \\pm 1$. Hàm đạt CT tại $(-1; -1)$, CĐ tại $(1; 3)$ và tâm đối xứng $I(0; 1)$.",
      },
      {
        id: 'ch-b4-q2',
        label: 'Câu 2 · Bài 1.21b (Tr.32)',
        prompt: 'Tâm đối xứng của đồ thị hàm số $y = x^3 + 3x^2 - x - 1$ là điểm nào?',
        options: ['$I(-1; 2)$', '$I(1; 2)$', '$I(-1; 0)$', '$I(0; -1)$'],
        correctIndex: 0,
        explanation: "Giải $y'' = 6x + 6 = 0 \\Leftrightarrow x = -1$. Thay vào hàm số được $y(-1) = -1 + 3 + 1 - 1 = 2$, nên tâm đối xứng là $I(-1; 2)$.",
      },
      {
        id: 'ch-b4-q3',
        label: 'Câu 3 · Bài 1.22a (Tr.32)',
        prompt: 'Đồ thị hàm số $y = \\frac{2x + 1}{x + 1}$ có tâm đối xứng là điểm nào và chiều biến thiên ra sao?',
        options: [
          'Tâm đối xứng $I(-1; 2)$; đồng biến trên $(-\\infty; -1)$ và $(-1; +\\infty)$',
          'Tâm đối xứng $I(-1; 2)$; nghịch biến trên $(-\\infty; -1)$ và $(-1; +\\infty)$',
          'Tâm đối xứng $I(1; 2)$; đồng biến trên $(-\\infty; 1)$ và $(1; +\\infty)$',
          'Tâm đối xứng $I(-1; 1)$; đồng biến trên $\\mathbb{R} \\setminus \\{-1\\}$',
        ],
        correctIndex: 0,
        explanation: "Ta có $y' = \\frac{1}{(x + 1)^2} > 0$, TCĐ $x = -1$, TCN $y = 2$, suy ra tâm đối xứng $I(-1; 2)$.",
      },
      {
        id: 'ch-b4-q4',
        label: 'Câu 4 · Bài 1.23b (Tr.32)',
        prompt: 'Đồ thị hàm số $y = \\frac{x^2 + 2x + 1}{x + 3}$ có tiệm cận xiên và tâm đối xứng lần lượt là:',
        options: [
          'TCX: $y = x - 1$; tâm đối xứng $I(-3; -4)$',
          'TCX: $y = x + 1$; tâm đối xứng $I(-3; -2)$',
          'TCX: $y = x - 1$; tâm đối xứng $I(3; 2)$',
          'TCX: $y = x - 3$; tâm đối xứng $I(-3; -6)$',
        ],
        correctIndex: 0,
        explanation: 'Chia đa thức: $y = x - 1 + \\frac{4}{x + 3}$. Giao của TCĐ $x = -3$ và TCX $y = x - 1$ là $I(-3; -4)$.',
      },
      {
        id: 'ch-b4-q5',
        label: 'Câu 5 · Bài 1.25 (Tr.32)',
        prompt: 'Với mạch song song gồm điện trở $8\\,\\Omega$ và biến trở $x\\,(\\Omega)$ có $R(x) = \\frac{8x}{x + 8}$, khi $x = 24\\,\\Omega$ thì điện trở tương đương của mạch bằng:',
        options: ['$6\\,\\Omega$', '$4\\,\\Omega$', '$8\\,\\Omega$', '$32\\,\\Omega$'],
        correctIndex: 0,
        explanation: 'Thay $x = 24$: $R(24) = \\frac{8 \\cdot 24}{24 + 8} = \\frac{192}{32} = 6\\,\\Omega$.',
      },
    ],
  };
}

export function buildGrade12Lesson4PracticePack(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson4Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'b4-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.23a & 1.23b (SGK Tr.32)',
      stem: 'Xét hai hàm số phân thức $f(x) = \\frac{2x^2 - x + 4}{x - 1}$ và $g(x) = \\frac{x^2 + 2x + 1}{x + 3}$. Kiểm tra tính đúng sai của bốn mệnh đề sau:',
      svgVisualId: 'g12-b4-123ab',
      statements: [
        {
          key: 'a',
          text: 'Đồ thị hàm số $f(x)$ có tiệm cận đứng $x = 1$ và tiệm cận xiên $y = 2x + 1$.',
          isTrue: true,
          explanation: 'Chia đa thức được $f(x) = 2x + 1 + \\frac{5}{x - 1}$, nên TCĐ là $x = 1$ và TCX là $y = 2x + 1$.',
        },
        {
          key: 'b',
          text: 'Tâm đối xứng của đồ thị hàm số $f(x)$ là điểm $I(1; 3)$.',
          isTrue: true,
          explanation: 'Giao điểm của $x = 1$ và $y = 2x + 1$ có tọa độ $(1; 2 \\cdot 1 + 1) = (1; 3)$.',
        },
        {
          key: 'c',
          text: 'Hàm số $g(x)$ đạt cực đại tại $x = -5$ ($y_{\\text{CĐ}} = -8$) và cực tiểu tại $x = -1$ ($y_{\\text{CT}} = 0$).',
          isTrue: true,
          explanation: "Ta có $g(x) = x - 1 + \\frac{4}{x + 3}$, $g'(x) = 1 - \\frac{4}{(x + 3)^2} = 0 \\Leftrightarrow x = -5$ (CĐ, $y = -8$) hoặc $x = -1$ (CT, $y = 0$).",
        },
        {
          key: 'd',
          text: 'Đồ thị hàm số $g(x)$ không cắt trục hoành $Ox$.',
          isTrue: false,
          explanation: 'Sai: tử thức $x^2 + 2x + 1 = (x + 1)^2 = 0 \\Leftrightarrow x = -1$, nên đồ thị tiếp xúc (có điểm chung) với trục $Ox$ tại $(-1; 0)$.',
        },
      ],
    },
    {
      id: 'b4-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.24 & 1.25 (SGK Tr.32)',
      stem: 'Xét hai mô hình khảo sát đồ thị thực tế: nồng độ KOH $C(x) = \\frac{3000 + 8x}{30 + x}$ ($x \\ge 0$) và điện trở tương đương $R(x) = \\frac{8x}{x + 8}$ ($x > 0$, Hình 1.33).',
      svgVisualId: 'g12-b4-125-resistor',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Sơ đồ mạch Hình 1.33 và đồ thị R(x) đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh chụp mạch điện hoặc thí nghiệm KOH nếu muốn.',
      statements: [
        {
          key: 'a',
          text: 'Khi chưa trộn thêm ($x = 0$), nồng độ dung dịch KOH trong cốc là $100\\text{ mg/ml}$.',
          isTrue: true,
          explanation: 'Thay $x = 0$: $C(0) = \\frac{3000}{30} = 100\\text{ mg/ml}$.',
        },
        {
          key: 'b',
          text: 'Nếu trộn thêm $30\\text{ ml}$ dung dịch KOH $8\\text{ mg/ml}$ thì nồng độ trong cốc giảm xuống còn $54\\text{ mg/ml}$.',
          isTrue: true,
          explanation: 'Thay $x = 30$: $C(30) = \\frac{3000 + 240}{60} = \\frac{3240}{60} = 54\\text{ mg/ml}$.',
        },
        {
          key: 'c',
          text: 'Cả hai đồ thị $y = C(x)$ và $y = R(x)$ đều nhận đường thẳng $y = 8$ làm tiệm cận ngang.',
          isTrue: true,
          explanation: 'Ta có $\\lim_{x \\to +\\infty} C(x) = 8$ và $\\lim_{x \\to +\\infty} R(x) = 8$.',
        },
        {
          key: 'd',
          text: 'Khi điều chỉnh biến trở $x$ đủ lớn, điện trở tương đương $R(x)$ có thể vượt qua $8\\,\\Omega$.',
          isTrue: false,
          explanation: 'Sai: $R(x) = 8 - \\frac{64}{x + 8} < 8$ với mọi $x > 0$, nên điện trở tương đương luôn nhỏ hơn $8\\,\\Omega$.',
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'b4-sa-1',
      label: 'Câu 1 · Bài 1.21a (SGK Tr.32)',
      prompt: 'Tính khoảng cách giữa hai điểm cực trị $A(-1; -1)$ và $B(1; 3)$ của đồ thị hàm số $y = -x^3 + 3x + 1$ (làm tròn đến hàng phần trăm).',
      expectedValue: 4.47,
      tolerance: 0.02,
      displayAnswer: '4,47',
      explanation: 'Ta có $AB = \\sqrt{(1 - (-1))^2 + (3 - (-1))^2} = \\sqrt{4 + 16} = \\sqrt{20} = 2\\sqrt{5} \\approx 4{,}47$.',
    },
    {
      id: 'b4-sa-2',
      label: 'Câu 2 · Bài 1.23b (SGK Tr.32)',
      prompt: 'Biết tâm đối xứng của đồ thị hàm số $y = \\frac{x^2 + 2x + 1}{x + 3}$ là $I(a; b)$. Tính tổng $a + b$.',
      expectedValue: -7,
      tolerance: 0.01,
      displayAnswer: '-7',
      explanation: 'Tâm đối xứng là giao của TCĐ $x = -3$ và TCX $y = x - 1$, tức $I(-3; -4) \\Rightarrow a + b = -7$.',
    },
    {
      id: 'b4-sa-3',
      label: 'Câu 3 · Bài 1.24 (SGK Tr.32)',
      prompt: 'Với bài toán trộn dung dịch KOH $C(x) = \\frac{3000 + 8x}{30 + x}$ ($\\text{mg/ml}$), khi trộn thêm $x = 70\\text{ ml}$ dung dịch $8\\text{ mg/ml}$ thì nồng độ trong cốc bằng bao nhiêu $\\text{mg/ml}$?',
      expectedValue: 35.6,
      tolerance: 0.02,
      displayAnswer: '35,6',
      unit: 'mg/ml',
      explanation: 'Thay $x = 70$: $C(70) = \\frac{3000 + 560}{100} = 35{,}6\\text{ mg/ml}$.',
    },
    {
      id: 'b4-sa-4',
      label: 'Câu 4 · Bài 1.25 (SGK Tr.32)',
      prompt: 'Để điện trở tương đương của mạch song song $R(x) = \\frac{8x}{x + 8}$ đạt giá trị bằng $6\\,\\Omega$ thì phải điều chỉnh biến trở $x$ bằng bao nhiêu $\\Omega$?',
      expectedValue: 24,
      tolerance: 0.01,
      displayAnswer: '24',
      unit: 'Ω',
      explanation: 'Giải $\\frac{8x}{x + 8} = 6 \\Leftrightarrow 8x = 6x + 48 \\Leftrightarrow 2x = 48 \\Leftrightarrow x = 24\\,\\Omega$.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-21',
      code: 'Bài 1.21',
      sourceRef: 'SGK Tr.32',
      title: 'Khảo sát sự biến thiên và vẽ đồ thị hai hàm số đa thức bậc ba',
      level: 'TH',
      promptLines: [
        'Khảo sát sự biến thiên và vẽ đồ thị của các hàm số sau:',
        'a) $y = -x^3 + 3x + 1$;',
        'b) $y = x^3 + 3x^2 - x - 1$.',
      ],
      hints: [
        'Trình bày đủ 3 mục lớn của Sơ đồ khảo sát: 1. Tập xác định → 2. Sự biến thiên (đạo hàm, đơn điệu, cực trị, giới hạn, BBT) → 3. Đồ thị (giao trục, tâm đối xứng $y\'\' = 0$).',
        'Câu b) đạo hàm $y\' = 3x^2 + 6x - 1 = 0$ có hai nghiệm vô tỉ $x = -1 \\pm \\frac{2\\sqrt{3}}{3}$; tâm đối xứng gọn tại $I(-1; 2)$.',
      ],
      solutionLines: [
        '1. Câu a) $y = -x^3 + 3x + 1$ (TXĐ $D = \\mathbb{R}$):',
        "- Đạo hàm: $y' = -3x^2 + 3 = 0 \\Leftrightarrow x = -1$ hoặc $x = 1$. Đồng biến trên $(-1; 1)$; nghịch biến trên $(-\\infty; -1)$ và $(1; +\\infty)$.",
        '- Cực trị: CT tại $x = -1$ ($y_{\\text{CT}} = -1$); CĐ tại $x = 1$ ($y_{\\text{CĐ}} = 3$). Giới hạn: $\\lim_{x \\to -\\infty} y = +\\infty$, $\\lim_{x \\to +\\infty} y = -\\infty$.',
        '- Đồ thị: Giao $Oy$ tại $(0; 1)$ (đồng thời là tâm đối xứng $I(0; 1)$), đi qua $(-2; 3)$ và $(2; -1)$.',
        '2. Câu b) $y = x^3 + 3x^2 - x - 1$ (TXĐ $D = \\mathbb{R}$):',
        "- Đạo hàm: $y' = 3x^2 + 6x - 1 = 0 \\Leftrightarrow x_1 = -1 - \\frac{2\\sqrt{3}}{3} \\approx -2{,}15$ (CĐ, $y_{\\text{CĐ}} = 2 + \\frac{16\\sqrt{3}}{9} \\approx 5{,}08$) hoặc $x_2 = -1 + \\frac{2\\sqrt{3}}{3} \\approx 0{,}15$ (CT, $y_{\\text{CT}} = 2 - \\frac{16\\sqrt{3}}{9} \\approx -1{,}08$).",
        '- Đồng biến trên $(-\\infty; x_1)$ và $(x_2; +\\infty)$; nghịch biến trên $(x_1; x_2)$. Giới hạn: $\\lim_{x \\to -\\infty} y = -\\infty$, $\\lim_{x \\to +\\infty} y = +\\infty$.',
        '- Đồ thị: Giao $Oy$ tại $(0; -1)$, đi qua $(-3; 2), (-2; 5), (1; 2)$ và nhận $I(-1; 2)$ làm tâm đối xứng.',
      ],
      svgVisualIds: ['g12-b4-121ab'],
    },
    {
      id: 'essay-1-22',
      code: 'Bài 1.22',
      sourceRef: 'SGK Tr.32',
      title: 'Khảo sát sự biến thiên và vẽ đồ thị hai hàm số nhất biến',
      level: 'TH',
      promptLines: [
        'Khảo sát sự biến thiên và vẽ đồ thị của các hàm số sau:',
        'a) $y = \\frac{2x + 1}{x + 1}$;',
        'b) $y = \\frac{x + 3}{1 - x}$.',
      ],
      hints: [
        'Câu b) nhớ viết lại mẫu theo đúng thứ tự $-x + 1$ để tránh tính nhầm dấu đạo hàm $ad - bc$ và tiệm cận ngang $y = \\frac{1}{-1} = -1$.',
        'Luôn chỉ rõ tâm đối xứng (giao TCĐ và TCN) cùng 2 điểm giao trục $Ox, Oy$ trước khi vẽ hai nhánh hypebol.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{2x + 1}{x + 1}$ (TXĐ $D = \\mathbb{R} \\setminus \\{-1\\}$):',
        "- Đạo hàm: $y' = \\frac{1}{(x + 1)^2} > 0, \\forall x \\neq -1$. Hàm đồng biến trên $(-\\infty; -1)$ và $(-1; +\\infty)$, không có cực trị.",
        '- Tiệm cận: TCĐ $x = -1$, TCN $y = 2$. Tâm đối xứng $I(-1; 2)$. Giao $Oy$ tại $(0; 1)$, giao $Ox$ tại $\\left(-\\frac{1}{2}; 0\\right)$.',
        '2. Câu b) $y = \\frac{x + 3}{1 - x}$ (TXĐ $D = \\mathbb{R} \\setminus \\{1\\}$):',
        "- Đạo hàm: $y' = \\frac{1(1 - x) - (x + 3)(-1)}{(1 - x)^2} = \\frac{4}{(1 - x)^2} > 0, \\forall x \\neq 1$. Hàm đồng biến trên $(-\\infty; 1)$ và $(1; +\\infty)$, không có cực trị.",
        '- Tiệm cận: TCĐ $x = 1$, TCN $y = -1$. Tâm đối xứng $I(1; -1)$. Giao $Oy$ tại $(0; 3)$, giao $Ox$ tại $(-3; 0)$.',
      ],
      svgVisualIds: ['g12-b4-122ab'],
    },
    {
      id: 'essay-1-23',
      code: 'Bài 1.23',
      sourceRef: 'SGK Tr.32',
      title: 'Khảo sát sự biến thiên và vẽ đồ thị hai hàm phân thức bậc 2 trên bậc 1',
      level: 'VD',
      promptLines: [
        'Khảo sát sự biến thiên và vẽ đồ thị của các hàm số sau:',
        'a) $y = \\frac{2x^2 - x + 4}{x - 1}$;',
        'b) $y = \\frac{x^2 + 2x + 1}{x + 3}$.',
      ],
      hints: [
        'Chia đa thức ngay bước đầu: câu a) là $2x + 1 + \\frac{5}{x - 1}$; câu b) là $x - 1 + \\frac{4}{x + 3}$.',
        'Vẽ hai đường tiệm cận (đứng và xiên) bằng nét đứt trước, đánh dấu tâm đối xứng và hai điểm cực trị rồi mới vẽ hai nhánh cong.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{2x^2 - x + 4}{x - 1} = 2x + 1 + \\frac{5}{x - 1}$ (TXĐ $D = \\mathbb{R} \\setminus \\{1\\}$):',
        "- Đạo hàm: $y' = 2 - \\frac{5}{(x - 1)^2} = 0 \\Leftrightarrow x = 1 - \\frac{\\sqrt{10}}{2} \\approx -0{,}58$ (CĐ, $y_{\\text{CĐ}} = 3 - 2\\sqrt{10} \\approx -3{,}32$) hoặc $x = 1 + \\frac{\\sqrt{10}}{2} \\approx 2{,}58$ (CT, $y_{\\text{CT}} = 3 + 2\\sqrt{10} \\approx 9{,}32$).",
        '- Tiệm cận: TCĐ $x = 1$, TCX $y = 2x + 1$. Tâm đối xứng $I(1; 3)$. Giao $Oy$ tại $(0; -4)$, không cắt $Ox$.',
        '2. Câu b) $y = \\frac{x^2 + 2x + 1}{x + 3} = x - 1 + \\frac{4}{x + 3}$ (TXĐ $D = \\mathbb{R} \\setminus \\{-3\\}$):',
        "- Đạo hàm: $y' = 1 - \\frac{4}{(x + 3)^2} = 0 \\Leftrightarrow x = -5$ (CĐ, $y_{\\text{CĐ}} = -8$) hoặc $x = -1$ (CT, $y_{\\text{CT}} = 0$).",
        '- Đồng biến trên $(-\\infty; -5)$ và $(-1; +\\infty)$; nghịch biến trên $(-5; -3)$ và $(-3; -1)$.',
        '- Tiệm cận: TCĐ $x = -3$, TCX $y = x - 1$. Tâm đối xứng $I(-3; -4)$. Giao $Oy$ tại $\\left(0; \\frac{1}{3}\\right)$ và tiếp xúc $Ox$ tại $(-1; 0)$.',
      ],
      svgVisualIds: ['g12-b4-123ab'],
    },
    {
      id: 'essay-1-24',
      code: 'Bài 1.24',
      sourceRef: 'SGK Tr.32',
      title: 'Hóa học: Khảo sát hàm nồng độ dung dịch KOH khi pha trộn',
      level: 'VD',
      promptLines: [
        'Một cốc chứa $30\\text{ ml}$ dung dịch KOH (potassium hydroxide) với nồng độ $100\\text{ mg/ml}$. Một bình chứa dung dịch KOH khác với nồng độ $8\\text{ mg/ml}$ được trộn vào cốc.',
        'a) Tính nồng độ KOH trong cốc sau khi trộn $x$ (ml) từ bình chứa, kí hiệu là $C(x)$.',
        'b) Coi $C(x)$ là hàm số xác định với $x \\ge 0$. Khảo sát sự biến thiên và vẽ đồ thị của hàm số này.',
        'c) Giải thích tại sao nồng độ KOH trong cốc giảm theo $x$ nhưng luôn lớn hơn $8\\text{ mg/ml}$.',
      ],
      hints: [
        'Tính tổng khối lượng chất tan KOH ($30 \\cdot 100 + 8x$) chia cho tổng thể tích dung dịch ($30 + x$).',
        'Tách $C(x) = 8 + \\frac{2760}{x + 30}$ để xét ngay đạo hàm $C\'(x) < 0$ và đánh giá $C(x) > 8$.',
      ],
      solutionLines: [
        '1. Câu a) Lượng KOH ban đầu: $30 \\cdot 100 = 3000\\text{ mg}$; lượng KOH thêm vào: $8x\\text{ mg}$; tổng thể tích sau khi trộn: $30 + x\\text{ ml}$.',
        '- Nồng độ KOH trong cốc là: $C(x) = \\frac{3000 + 8x}{30 + x} = 8 + \\frac{2760}{x + 30}$ ($\\text{mg/ml}$).',
        "2. Câu b) Khảo sát trên $[0; +\\infty)$: $C'(x) = -\\frac{2760}{(x + 30)^2} < 0$ với mọi $x \\ge 0 \\Rightarrow$ hàm nghịch biến trên $[0; +\\infty)$.",
        '- Giá trị tại $x = 0$: $C(0) = 100$; giới hạn $\\lim_{x \\to +\\infty} C(x) = 8$ (TCN $y = 8$). Đồ thị đi qua $(0; 100), (30; 54)$ và tiệm cận sát phía trên đường $y = 8$.',
        '3. Câu c) Vì $C\'(x) < 0$ nên nồng độ giảm dần theo $x$; đồng thời $\\frac{2760}{x + 30} > 0$ với mọi $x \\ge 0$ nên $C(x) = 8 + \\frac{2760}{x + 30} > 8\\text{ mg/ml}$ (không bao giờ hạ xuống mức hay thấp hơn $8\\text{ mg/ml}$).',
      ],
      svgVisualIds: ['g12-b4-124-koh'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị C(x) đã vẽ sẵn bằng SVG bên trên; bạn có thể Ctrl + V ảnh minh họa cốc hóa chất KOH kế bên.',
    },
    {
      id: 'essay-1-25',
      code: 'Bài 1.25',
      sourceRef: 'SGK Tr.32',
      title: 'Vật lý: Khảo sát điện trở tương đương mạch song song (Hình 1.33)',
      level: 'VD',
      promptLines: [
        'Trong Vật lí, khi mắc song song hai điện trở $R_1$ và $R_2$ thì điện trở tương đương là $R = \\frac{R_1 R_2}{R_1 + R_2}$. Giả sử điện trở $8\\,\\Omega$ mắc song song với biến trở $x\\,(\\Omega)$ như Hình 1.33 ($x > 0$).',
        'Vẽ đồ thị của hàm số $y = R(x)$ ($x > 0$) và dựa vào đồ thị trả lời:',
        'a) Điện trở tương đương của mạch thay đổi thế nào khi $x$ tăng?',
        'b) Tại sao điện trở tương đương của mạch không bao giờ vượt quá $8\\,\\Omega$?',
      ],
      hints: [
        'Thay $R_1 = 8, R_2 = x$ được $R(x) = \\frac{8x}{x + 8} = 8 - \\frac{64}{x + 8}$ với $x > 0$.',
        'Dựa vào dấu $R\'(x) > 0$ và đường tiệm cận ngang $y = 8$ để kết luận câu a) và câu b).',
      ],
      solutionLines: [
        '1. Lập hàm điện trở tương đương với $x > 0$: $R(x) = \\frac{8x}{x + 8} = 8 - \\frac{64}{x + 8}$ ($\\Omega$).',
        "2. Khảo sát trên $(0; +\\infty)$: $R'(x) = \\frac{64}{(x + 8)^2} > 0$ với mọi $x > 0 \\Rightarrow$ hàm đồng biến trên $(0; +\\infty)$. Ta có $\\lim_{x \\to 0^+} R(x) = 0$ và $\\lim_{x \\to +\\infty} R(x) = 8$ (TCN $y = 8$). Đồ thị đi qua $(8; 4), (24; 6)$.",
        '3. Câu a) Từ đồ thị (đi lên từ trái sang phải), khi biến trở $x$ tăng thì điện trở tương đương $R(x)$ của mạch tăng.',
        '4. Câu b) Trên đồ thị, toàn bộ nhánh cong với $x > 0$ nằm phía dưới đường tiệm cận ngang $y = 8$ (về đại số $R(x) = 8 - \\frac{64}{x + 8} < 8$ với mọi $x > 0$), nên điện trở tương đương của mạch song song không bao giờ vượt quá $8\\,\\Omega$.',
      ],
      svgVisualIds: ['g12-b4-125-resistor'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Sơ đồ mạch Hình 1.33 và đồ thị R(x) đã vẽ sẵn bằng SVG bên trên; bạn có thể Ctrl + V ảnh mạch điện thực tế kế bên.',
    },
  ];

  return {
    id: 'lesson-pack-c12-b4',
    gradeCode: '12',
    weekNumber: 4,
    title: 'Luyện tập cuối Bài 4: Khảo sát sự biến thiên & Vẽ đồ thị hàm số',
    subtitle:
      'Trọn bộ Bài tập cuối Bài 4 (SGK Tr.32: Bài 1.21 → 1.25) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 4 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
`
);

// ============================================================================
// 3. WIRE LESSON 4 INTO learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-lesson4'")) {
        src = src.replace(
            `} from './grade12-ch1-lesson3';`,
            `} from './grade12-ch1-lesson3';\nimport {\n  buildGrade12Lesson4Challenge,\n  buildGrade12Lesson4Units,\n} from './grade12-ch1-lesson4';`
        );

        src = src.replace(
            '  buildGrade12Lesson3Units,\n};',
            '  buildGrade12Lesson3Units,\n  buildGrade12Lesson4Challenge,\n  buildGrade12Lesson4Units,\n};'
        );
    }

    if (!src.includes('isGrade12Lesson4')) {
        src = src.replace(
            `        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
        const isGrade12Lesson2 = toc.grade === 12 && ls.id === 'c12-b2';
        const isGrade12Lesson3 = toc.grade === 12 && ls.id === 'c12-b3';
        const units = isGrade12Lesson1
          ? buildGrade12Lesson1Units()
          : isGrade12Lesson2
            ? buildGrade12Lesson2Units()
            : isGrade12Lesson3
              ? buildGrade12Lesson3Units()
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
        };`
        );
    }

    writeFile(rel, src);
}

// ============================================================================
// 4. WIRE LESSON 4 INTO adaptive-sprint-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/adaptive-sprint-engine.ts';
    let src = readClean(rel);

    if (!src.includes('buildGrade12Lesson4PracticePack')) {
        src = src.replace(
            "import { buildGrade12Lesson3PracticePack } from './grade12-ch1-lesson3';",
            "import { buildGrade12Lesson3PracticePack } from './grade12-ch1-lesson3';\nimport { buildGrade12Lesson4PracticePack } from './grade12-ch1-lesson4';"
        );

        src = src.replace(
            "  if (lessonId === 'c12-b3') {\n    return buildGrade12Lesson3PracticePack();\n  }",
            "  if (lessonId === 'c12-b3') {\n    return buildGrade12Lesson3PracticePack();\n  }\n  if (lessonId === 'c12-b4') {\n    return buildGrade12Lesson4PracticePack();\n  }"
        );

        writeFile(rel, src);
    } else {
        console.log('[OK] adaptive-sprint-engine.ts da noi Bai 4');
    }
}

// ============================================================================
// 5. BUMP STORAGE KEY TO v7 IN KnowledgeTreeHubClient.tsx
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);
    if (src.includes('aurelia_knowledge_tree_paths_v6')) {
        src = src.replace('aurelia_knowledge_tree_paths_v6', 'aurelia_knowledge_tree_paths_v7');
        writeFile(rel, src);
    }
}

// ============================================================================
// 6. UPDATE STEP 23 TEST TARGET (c12-b5 IS NOW THE NEXT UNFILLED LESSON)
// ============================================================================
{
    const rel = 'tests/knowledge-tree/step23-fullwidth-adaptive-sprint.test.ts';
    if (fs.existsSync(path.join(ROOT, rel))) {
        let src = readClean(rel);
        src = src
            .replace("expect(getRichLessonPracticePack('c12-b4')).toBeNull();", "expect(getRichLessonPracticePack('c12-b5')).toBeNull();")
            .replace('const lesson4 = grade12.chapters[0].lessons[3];', 'const lesson5 = grade12.chapters[0].lessons[4];')
            .replace('const counts = getLessonPracticeCounts(lesson4);', 'const counts = getLessonPracticeCounts(lesson5);')
            .replace("buildAdaptiveSprintPack(grade12, [lesson4.id], 'week', 'all')", "buildAdaptiveSprintPack(grade12, [lesson5.id], 'week', 'all')")
            .replace('Grade 12 Lesson 4', 'Grade 12 Lesson 5');
        writeFile(rel, src);
    }
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 25 (GRADE 12 LESSON 4 + 4-LESSON SPRINT)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step25-grade12-lesson4.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson4Challenge,
  buildGrade12Lesson4Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 25 — Grade 12 Lesson 4 (Curve Sketching, Pages 26-32) & Sprint Merge', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 4', () => {
    const units = buildGrade12Lesson4Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(3);
    expect(units[3].examples.length).toBeGreaterThanOrEqual(3);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson4 = grade12.chapters[0].lessons[3];
    expect(lesson4.id).toBe('c12-b4');
    expect(lesson4.units).toHaveLength(4);
    expect(lesson4.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 5 end-of-lesson exercises (Bài 1.21 -> 1.25) with 4 formats and accurate short-answer checks', () => {
    const pack = getRichLessonPracticePack('c12-b4');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.21',
      'Bài 1.22',
      'Bài 1.23',
      'Bài 1.24',
      'Bài 1.25',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('4,47', 4.47, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('-7', -7, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('35,6', 35.6, 0.02)).toBe(true);
    expect(isShortAnswerCorrect('24', 24, 0.01)).toBe(true);
  });

  it('merges Lessons 1 through 4 into a single deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const combined = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3', 'c12-b4'],
      'month',
      'all'
    );
    expect(combined.essayExercises).toHaveLength(25);
    expect(combined.mcqQuestions).toHaveLength(20);
    expect(combined.trueFalseQuestions).toHaveLength(8);
    expect(combined.shortAnswerQuestions).toHaveLength(16);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 4', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson4Units(),
      challenge: buildGrade12Lesson4Challenge(),
      pack: getRichLessonPracticePack('c12-b4'),
    });
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 25 (BAI 4 LOP 12: KHAO SAT & VE DO THI + 12 BO SVG + LUYEN TAP 1.21->1.25) ===');