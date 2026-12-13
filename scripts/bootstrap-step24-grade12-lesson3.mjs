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
// 1. UPGRADE MathSvgVisuals.tsx (VERTICAL/OBLIQUE ASYMPTOTES, HOLES, 11 LESSON 3 PLOTS)
// ============================================================================
{
    const rel = 'src/components/math/MathSvgVisuals.tsx';
    let src = readClean(rel);

    // 1a. Extend PlotConfig interface
    if (!src.includes('verticalAsymptotes?:')) {
        src = src.replace(
            '  horizontalAsymptote?: { y: number; label: string };\n}',
            `  horizontalAsymptote?: { y: number; label: string };
  horizontalAsymptotes?: Array<{ y: number; label: string }>;
  verticalAsymptotes?: Array<{ x: number; label: string; labelSide?: 'left' | 'right' }>;
  obliqueAsymptote?: { a: number; b: number; label: string };
  holePoints?: Array<{ x: number; y: number; label: string; dx?: number; dy?: number; guide?: boolean }>;
}`
        );
    }

    // 1b. Guard against vertical jump artifacts across asymptote poles in FunctionPlotSvg
    if (!src.includes('let prevY: number | null = null;')) {
        src = src.replace(
            `  const segments: string[] = [];
  let current: string[] = [];
  const steps = 260;
  for (let i = 0; i <= steps; i++) {
    const x = config.xMin + (i / steps) * (config.xMax - config.xMin);
    const y = config.fn(x);
    if (y === null || !Number.isFinite(y) || y < config.yMin - 0.5 || y > config.yMax + 0.5) {
      if (current.length > 1) segments.push('M ' + current.join(' L '));
      current = [];
    } else {
      const clampedY = Math.max(config.yMin, Math.min(config.yMax, y));
      current.push(toX(x).toFixed(1) + ' ' + toY(clampedY).toFixed(1));
    }
  }`,
            `  const segments: string[] = [];
  let current: string[] = [];
  let prevY: number | null = null;
  const maxJump = (config.yMax - config.yMin) * 0.45;
  const steps = 320;
  for (let i = 0; i <= steps; i++) {
    const x = config.xMin + (i / steps) * (config.xMax - config.xMin);
    const y = config.fn(x);
    if (y === null || !Number.isFinite(y) || y < config.yMin - 0.5 || y > config.yMax + 0.5) {
      if (current.length > 1) segments.push('M ' + current.join(' L '));
      current = [];
      prevY = null;
    } else {
      if (prevY !== null && Math.abs(y - prevY) > maxJump) {
        if (current.length > 1) segments.push('M ' + current.join(' L '));
        current = [];
      }
      const clampedY = Math.max(config.yMin, Math.min(config.yMax, y));
      current.push(toX(x).toFixed(1) + ' ' + toY(clampedY).toFixed(1));
      prevY = y;
    }
  }`
        );
    }

    // 1c. Render multiple horizontal, vertical, oblique asymptotes & hole points inside FunctionPlotSvg
    if (!src.includes('config.verticalAsymptotes')) {
        const extraOverlays = `        {/* Multiple Horizontal Asymptotes */}
        {(config.horizontalAsymptotes ?? []).map((ha, idx) => (
          <g key={'ha-' + idx}>
            <line
              x1={padL}
              y1={toY(ha.y)}
              x2={W - padR}
              y2={toY(ha.y)}
              stroke="#34D399"
              strokeDasharray="5 4"
              strokeWidth="1.5"
            />
            <text
              x={W - padR - 4}
              y={toY(ha.y) - 6}
              textAnchor="end"
              fill="#34D399"
              fontSize="10.5"
              fontWeight="600"
            >
              {ha.label}
            </text>
          </g>
        ))}

        {/* Vertical Asymptotes */}
        {(config.verticalAsymptotes ?? []).map((va, idx) => {
          const vx = toX(va.x);
          const isLeft = va.labelSide === 'left';
          return (
            <g key={'va-' + idx}>
              <line
                x1={vx}
                y1={padT}
                x2={vx}
                y2={H - padB}
                stroke="#38BDF8"
                strokeDasharray="5 4"
                strokeWidth="1.5"
              />
              <text
                x={isLeft ? vx - 6 : vx + 6}
                y={padT + 14}
                textAnchor={isLeft ? 'end' : 'start'}
                fill="#38BDF8"
                fontSize="10.5"
                fontWeight="700"
              >
                {va.label}
              </text>
            </g>
          );
        })}

        {/* Oblique Asymptote */}
        {config.obliqueAsymptote && (() => {
          const { a, b, label } = config.obliqueAsymptote;
          const pts: Array<[number, number]> = [];
          const candidates: Array<[number, number]> = [
            [config.xMin, a * config.xMin + b],
            [config.xMax, a * config.xMax + b],
          ];
          if (Math.abs(a) > 1e-6) {
            candidates.push([(config.yMin - b) / a, config.yMin]);
            candidates.push([(config.yMax - b) / a, config.yMax]);
          }
          for (const [cx, cy] of candidates) {
            if (
              cx >= config.xMin - 1e-4 &&
              cx <= config.xMax + 1e-4 &&
              cy >= config.yMin - 1e-4 &&
              cy <= config.yMax + 1e-4
            ) {
              pts.push([cx, cy]);
            }
          }
          if (pts.length < 2) return null;
          pts.sort((p1, p2) => p1[0] - p2[0]);
          const pStart = pts[0];
          const pEnd = pts[pts.length - 1];
          const midX = (pStart[0] + pEnd[0]) * 0.65 + pStart[0] * 0.35;
          const midY = a * midX + b;
          return (
            <g>
              <line
                x1={toX(pStart[0])}
                y1={toY(pStart[1])}
                x2={toX(pEnd[0])}
                y2={toY(pEnd[1])}
                stroke="#34D399"
                strokeDasharray="5 4"
                strokeWidth="1.5"
              />
              <text
                x={toX(midX) + 8}
                y={toY(midY) + 14}
                fill="#34D399"
                fontSize="10.5"
                fontWeight="700"
              >
                {label}
              </text>
            </g>
          );
        })()}

        {/* Axes */}`;

        src = src.replace('        {/* Axes */}', extraOverlays);

        const holeRender = `        {/* Hollow Removable Discontinuity Points (Holes) */}
        {(config.holePoints ?? []).map((hp, idx) => (
          <g key={'hp-' + idx}>
            {hp.guide && (
              <>
                <line x1={toX(hp.x)} y1={toY(hp.y)} x2={toX(hp.x)} y2={xAxisY} stroke="#FB7185" strokeDasharray="3 3" strokeWidth="1" />
                <line x1={toX(hp.x)} y1={toY(hp.y)} x2={yAxisX} y2={toY(hp.y)} stroke="#FB7185" strokeDasharray="3 3" strokeWidth="1" />
              </>
            )}
            <circle cx={toX(hp.x)} cy={toY(hp.y)} r="5" fill="#08101C" stroke="#FB7185" strokeWidth="2.2" />
            <text
              x={toX(hp.x) + (hp.dx ?? 8)}
              y={toY(hp.y) + (hp.dy ?? -8)}
              fill="#FB7185"
              fontSize="10.5"
              fontWeight="700"
            >
              {hp.label}
            </text>
          </g>
        ))}

        {/* Annotations */}`;

        src = src.replace('        {/* Annotations */}', holeRender);
    }

    // 1d. Add all 11 Lesson 3 SVG visual cases
    if (!src.includes("case 'g12-b3-h118-decay':")) {
        const lesson3Cases = String.raw`    case 'g12-b3-h118-decay':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.18 (Tr.20) · Phân rã chất phóng xạ m(t) = 15·e⁻⁰·⁰¹²ᵗ (TCN: y = 0)',
            xMin: -20,
            xMax: 320,
            yMin: -2,
            yMax: 18,
            xLabel: 't (ngày)',
            yLabel: 'm (g)',
            fn: (t) => (t >= 0 ? 15 * Math.exp(-0.012 * t) : null),
            xTicks: [0, 50, 100, 150, 200, 250, 300],
            yTicks: [5, 10, 15],
            horizontalAsymptote: { y: 0, label: 'TCN: y = 0 (m → 0 khi t → +∞)' },
            keyPoints: [{ x: 0, y: 15, label: 'm(0) = 15 g', dx: 8, dy: -4 }],
          }}
        />
      );

    case 'g12-b3-h119-tcn':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.19 (Tr.20) · Đồ thị y = (2x + 1)/x với TCN y = 2 và TCĐ x = 0',
            xMin: -5.5,
            xMax: 6.5,
            yMin: -2.5,
            yMax: 6.5,
            fn: (x) => (Math.abs(x) > 0.08 ? (2 * x + 1) / x : null),
            xTicks: [-4, -2, 0, 2, 4, 6],
            yTicks: [-2, 2, 4, 6],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: x = 0' }],
            keyPoints: [
              { x: 1.5, y: (2 * 1.5 + 1) / 1.5, label: 'M(x; f(x))', dx: 8, dy: -6, guide: true },
              { x: 1.5, y: 2, label: 'H(x; 2)', dx: 8, dy: 14 },
            ],
          }}
        />
      );

    case 'g12-b3-h121-two-tcn':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.21 (Tr.21) · Đồ thị y = √(x² + 1) / x có 2 tiệm cận ngang y = 1 và y = -1',
            xMin: -4.2,
            xMax: 4.2,
            yMin: -3.6,
            yMax: 3.6,
            fn: (x) => (Math.abs(x) > 0.12 ? Math.sqrt(x * x + 1) / x : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [-3, -2, -1, 1, 2, 3],
            horizontalAsymptotes: [
              { y: 1, label: 'TCN: y = 1 (x → +∞)' },
              { y: -1, label: 'TCN: y = -1 (x → -∞)' },
            ],
            verticalAsymptotes: [{ x: 0, label: 'x = 0' }],
          }}
        />
      );

    case 'g12-b3-h122-tcd':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.22 (Tr.21) · Đồ thị y = x / (x - 1) với TCĐ x = 1 và TCN y = 1',
            xMin: -3.5,
            xMax: 6.0,
            yMin: -3.5,
            yMax: 6.0,
            fn: (x) => (Math.abs(x - 1) > 0.08 ? x / (x - 1) : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3, 4, 5],
            yTicks: [-2, 1, 2, 4],
            horizontalAsymptote: { y: 1, label: 'TCN: y = 1' },
            verticalAsymptotes: [{ x: 1, label: 'TCĐ: x = 1' }],
            keyPoints: [
              { x: 1.4, y: 1.4 / 0.4, label: 'M', dx: 6, dy: -6, guide: true },
              { x: 1, y: 3.5, label: 'H', dx: -16, dy: -4 },
            ],
          }}
        />
      );

    case 'g12-b3-vd2-algae':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Vận dụng 2 (Tr.22) · Chi phí loại bỏ tảo độc C(p) = 45p / (100 - p) (triệu đồng)',
            xMin: -6,
            xMax: 112,
            yMin: -40,
            yMax: 520,
            xLabel: 'p (%)',
            yLabel: 'C (tr)',
            fn: (p) => (p >= 0 && p < 99.2 ? (45 * p) / (100 - p) : null),
            xTicks: [0, 20, 40, 60, 80, 100],
            yTicks: [100, 200, 300, 400, 500],
            verticalAsymptotes: [{ x: 100, label: 'TCĐ: p = 100%', labelSide: 'left' }],
            keyPoints: [
              { x: 50, y: 45, label: '(50%; 45 tr)', dx: -20, dy: -12, guide: true },
              { x: 90, y: 405, label: '(90%; 405 tr)', dx: -76, dy: -8, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-h124-tcx':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.24 (Tr.23) · Đồ thị y = x - 1 + 2/(x + 1) với TCĐ x = -1 và TCX y = x - 1',
            xMin: -5.5,
            xMax: 5.5,
            yMin: -6.5,
            yMax: 5.5,
            fn: (x) => (Math.abs(x + 1) > 0.1 ? x - 1 + 2 / (x + 1) : null),
            xTicks: [-4, -2, -1, 0, 1, 2, 4],
            yTicks: [-4, -2, 2, 4],
            verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: -1, label: 'TCX: y = x - 1' },
          }}
        />
      );

    case 'g12-b3-vd6-tcx':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Ví dụ 6 (Tr.24) · Đồ thị y = (x² - x + 2)/(x + 1) = x - 2 + 4/(x + 1)',
            xMin: -6.0,
            xMax: 6.5,
            yMin: -9.0,
            yMax: 6.5,
            fn: (x) => (Math.abs(x + 1) > 0.12 ? (x * x - x + 2) / (x + 1) : null),
            xTicks: [-5, -3, -1, 0, 1, 3, 5],
            yTicks: [-6, -2, 2, 4],
            verticalAsymptotes: [{ x: -1, label: 'TCĐ: x = -1', labelSide: 'left' }],
            obliqueAsymptote: { a: 1, b: -2, label: 'TCX: y = x - 2' },
          }}
        />
      );

    case 'g12-b3-h126-116':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Hình 1.26 · Bài 1.16 (Tr.25) — Đồ thị y = 2x² / (x² - 1) (TCN y = 2; TCĐ x = ±1)',
            xMin: -4.5,
            xMax: 4.5,
            yMin: -5.0,
            yMax: 6.5,
            fn: (x) => (Math.abs(Math.abs(x) - 1) > 0.08 ? (2 * x * x) / (x * x - 1) : null),
            xTicks: [-4, -3, -2, -1, 0, 1, 2, 3, 4],
            yTicks: [-4, -2, 1, 2, 4, 6],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2' },
            verticalAsymptotes: [
              { x: -1, label: 'x = -1', labelSide: 'left' },
              { x: 1, label: 'x = 1', labelSide: 'right' },
            ],
            keyPoints: [{ x: 0, y: 0, label: 'O(0; 0)', dx: 8, dy: 14 }],
          }}
        />
      );

    case 'g12-b3-117-hole':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.17 (Tr.25) · y = (x² + 2x - 3)/(x - 1) = x + 3 (x ≠ 1) — Điểm khuyết (1; 4), KHÔNG có TCĐ',
            xMin: -4.0,
            xMax: 3.5,
            yMin: -1.5,
            yMax: 6.5,
            fn: (x) => (Math.abs(x - 1) > 0.05 ? x + 3 : null),
            xTicks: [-3, -2, -1, 0, 1, 2, 3],
            yTicks: [1, 2, 3, 4, 5, 6],
            holePoints: [
              { x: 1, y: 4, label: 'Điểm khuyết (1; 4) → Không là TCĐ', dx: -86, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-119-avgcost':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.19 (Tr.25) · Chi phí trung bình f(x) = 2 + 50/x (triệu đồng/sp)',
            xMin: -5,
            xMax: 120,
            yMin: -1,
            yMax: 14,
            xLabel: 'x (sp)',
            yLabel: 'f(x)',
            fn: (x) => (x >= 4.2 ? 2 + 50 / x : null),
            xTicks: [0, 25, 50, 75, 100],
            yTicks: [2, 4, 6, 8, 10, 12],
            horizontalAsymptote: { y: 2, label: 'TCN: y = 2 triệu/sp (ngưỡng sàn)' },
            keyPoints: [
              { x: 25, y: 4, label: '(25; 4 tr)', dx: 8, dy: -6, guide: true },
              { x: 100, y: 2.5, label: '(100; 2,5 tr)', dx: -28, dy: -12, guide: true },
            ],
          }}
        />
      );

    case 'g12-b3-120-garden':
      return (
        <FunctionPlotSvg
          config={{
            title: 'Bài 1.20 (Tr.25) · Chu vi mảnh vườn P(x) = 2x + 288/x (m) với TCĐ x = 0 và TCX y = 2x',
            xMin: -3,
            xMax: 42,
            yMin: -8,
            yMax: 110,
            xLabel: 'x (m)',
            yLabel: 'P (m)',
            fn: (x) => (x >= 2.8 ? 2 * x + 288 / x : null),
            xTicks: [0, 6, 12, 18, 24, 30, 36],
            yTicks: [20, 48, 80, 100],
            verticalAsymptotes: [{ x: 0, label: 'TCĐ: x = 0' }],
            obliqueAsymptote: { a: 2, b: 0, label: 'TCX: y = 2x' },
            keyPoints: [
              { x: 12, y: 48, label: 'Min (12 m; P = 48 m)', dx: 8, dy: 14, guide: true },
            ],
          }}
        />
      );

    default:`;

        src = src.replace('    default:', lesson3Cases);
    }

    writeFile(rel, src);
}

// ============================================================================
// 2. DEDICATED MODULE FOR GRADE 12 LESSON 3 (4 UNITS + FULL END-OF-LESSON PACK)
// ============================================================================
writeFile(
    'src/modules/knowledge-tree/grade12-ch1-lesson3.ts',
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

export function buildGrade12Lesson3Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b3-d1-p1',
      label: 'Luyện tập 1 (SGK Tr.21)',
      prompt: 'Tiệm cận ngang của đồ thị hàm số $y = f(x) = \\frac{2x - 1}{x - 1}$ là đường thẳng nào sau đây?',
      options: ['$y = 2$', '$x = 1$', '$y = 1$', '$y = -1$'],
      correctIndex: 0,
      explanation: 'Ta có $\\lim_{x \\to +\\infty} \\frac{2x - 1}{x - 1} = \\lim_{x \\to -\\infty} \\frac{2x - 1}{x - 1} = 2$, nên đường thẳng $y = 2$ là tiệm cận ngang.',
    },
    {
      id: 'g12-b3-d1-p2',
      label: 'Bẫy dấu căn thức (Tương tự VD2 Tr.21)',
      prompt: 'Đồ thị hàm số $y = \\frac{\\sqrt{x^2 + 1}}{x}$ có bao nhiêu đường tiệm cận ngang?',
      options: [
        '$2$ đường tiệm cận ngang ($y = 1$ và $y = -1$)',
        '$1$ đường tiệm cận ngang ($y = 1$)',
        'Không có tiệm cận ngang',
        '$2$ đường tiệm cận ngang ($y = 0$ và $y = 1$)',
      ],
      correctIndex: 0,
      explanation: 'Khi $x \\to +\\infty$, $\\frac{\\sqrt{x^2+1}}{x} = \\sqrt{1 + \\frac{1}{x^2}} \\to 1$. Khi $x \\to -\\infty$ ($x < 0$), $x = -\\sqrt{x^2}$ nên $\\frac{\\sqrt{x^2+1}}{x} = -\\sqrt{1 + \\frac{1}{x^2}} \\to -1$.',
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b3-d2-p1',
      label: 'Luyện tập 2 (SGK Tr.22)',
      prompt: 'Tiệm cận đứng và tiệm cận ngang của đồ thị hàm số $y = f(x) = \\frac{2x + 1}{x - 4}$ lần lượt là:',
      options: [
        'TCĐ: $x = 4$; TCN: $y = 2$',
        'TCĐ: $x = 2$; TCN: $y = 4$',
        'TCĐ: $x = -4$; TCN: $y = 2$',
        'TCĐ: $x = 4$; TCN: $y = -\\frac{1}{4}$',
      ],
      correctIndex: 0,
      explanation: 'Ta có $\\lim_{x \\to 4^+} f(x) = +\\infty$ nên TCĐ là $x = 4$; và $\\lim_{x \\to \\pm\\infty} f(x) = 2$ nên TCN là $y = 2$.',
    },
    {
      id: 'g12-b3-d2-p2',
      label: 'Bài 1.17 (SGK Tr.25 — Bẫy nghiệm trùng)',
      prompt: 'Đường thẳng $x = 1$ có phải là tiệm cận đứng của đồ thị hàm số $y = \\frac{x^2 + 2x - 3}{x - 1}$ không?',
      options: [
        'Không, vì $\\lim_{x \\to 1^+} y = \\lim_{x \\to 1^-} y = 4$ (hữu hạn)',
        'Có, vì $x = 1$ là nghiệm của mẫu thức $x - 1 = 0$',
        'Có, vì $\\lim_{x \\to 1^+} y = +\\infty$',
        'Không, vì hàm số xác định tại $x = 1$',
      ],
      correctIndex: 0,
      explanation: 'Với $x \\neq 1$, $y = \\frac{(x - 1)(x + 3)}{x - 1} = x + 3$, suy ra $\\lim_{x \\to 1^\\pm} y = 4$ (hữu hạn). Do đó $x = 1$ không phải tiệm cận đứng mà chỉ là điểm khuyết $(1; 4)$.',
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b3-d3-p1',
      label: 'Luyện tập 3 (SGK Tr.24)',
      prompt: 'Tìm tiệm cận đứng và tiệm cận xiên của đồ thị hàm số $y = f(x) = \\frac{x^2 - 4x + 2}{1 - x}$.',
      options: [
        'TCĐ: $x = 1$; TCX: $y = -x + 3$',
        'TCĐ: $x = 1$; TCX: $y = x - 3$',
        'TCĐ: $x = -1$; TCX: $y = -x + 3$',
        'TCĐ: $x = 1$; TCX: $y = -x - 3$',
      ],
      correctIndex: 0,
      explanation: 'Chia đa thức: $f(x) = \\frac{-x^2 + 4x - 2}{x - 1} = -x + 3 + \\frac{1}{x - 1}$. Suy ra TCĐ là $x = 1$ và TCX là $y = -x + 3$.',
    },
    {
      id: 'g12-b3-d3-p2',
      label: 'Bài 1.18b (SGK Tr.25)',
      prompt: 'Đường tiệm cận xiên của đồ thị hàm số $y = \\frac{2x^2 + x - 1}{x + 2}$ có phương trình là:',
      options: ['$y = 2x - 3$', '$y = 2x + 3$', '$y = 2x - 1$', '$y = 2x + 5$'],
      correctIndex: 0,
      explanation: 'Ta có $y = \\frac{(2x - 3)(x + 2) + 5}{x + 2} = 2x - 3 + \\frac{5}{x + 2}$. Vì $\\lim_{x \\to \\pm\\infty} \\frac{5}{x + 2} = 0$, tiệm cận xiên là $y = 2x - 3$.',
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b3-d4-p1',
      label: 'Vận dụng 2 (SGK Tr.22)',
      prompt: 'Chi phí loại bỏ $p\\%$ tảo độc khỏi hồ nước là $C(p) = \\frac{45p}{100 - p}$ (triệu đồng, $0 \\le p < 100$). Đường tiệm cận đứng $p = 100$ mang ý nghĩa thực tiễn nào?',
      options: [
        'Càng muốn loại bỏ gần $100\\%$ tảo độc thì chi phí càng tăng vọt lên vô cùng (không thể loại bỏ $100\\%$ với chi phí hữu hạn)',
        'Chi phí tối đa để làm sạch $100\\%$ hồ nước là $45$ triệu đồng',
        'Không thể loại bỏ được trên $45\\%$ lượng tảo độc',
        'Chi phí giảm dần về $0$ khi $p$ tiến tới $100\\%$',
      ],
      correctIndex: 0,
      explanation: 'Vì $\\lim_{p \\to 100^-} C(p) = +\\infty$, khi tỉ lệ làm sạch $p$ càng sát $100\\%$ thì chi phí tăng không giới hạn.',
    },
    {
      id: 'g12-b3-d4-p2',
      label: 'Bài 1.19 (SGK Tr.25)',
      prompt: 'Chi phí trung bình cho mỗi sản phẩm là $f(x) = \\frac{2x + 50}{x} = 2 + \\frac{50}{x}$ (triệu đồng, $x > 0$). Giới hạn $\\lim_{x \\to +\\infty} f(x) = 2$ nói lên điều gì?',
      options: [
        'Sản xuất càng nhiều thì chi phí trung bình mỗi sản phẩm càng giảm sát về $2$ triệu đồng nhưng không bao giờ thấp hơn $2$ triệu đồng',
        'Khi sản xuất đủ nhiều thì chi phí trung bình giảm về $0$ đồng',
        'Chi phí sản xuất trung bình luôn tăng vượt quá $2$ triệu đồng',
        'Công ty chỉ nên sản xuất tối đa $50$ sản phẩm',
      ],
      correctIndex: 0,
      explanation: "Do $f'(x) = -\\frac{50}{x^2} < 0$ và $f(x) = 2 + \\frac{50}{x} > 2$ với mọi $x > 0$, chi phí trung bình giảm tiệm cận ngưỡng sàn $2$ triệu đồng/sản phẩm.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b3-d1',
    problemTypeTitle: 'Dạng 1: Đường tiệm cận ngang (TCN) của đồ thị hàm số',
    theoryContent: 'Định nghĩa đường tiệm cận ngang và kỹ thuật tính giới hạn khi x tiến ra vô cực.',
    methodSections: [
      {
        heading: '1. Định nghĩa đường tiệm cận ngang (SGK Tr.20)',
        lines: [
          'Đường thẳng $y = y_0$ được gọi là đường tiệm cận ngang (gọi tắt là tiệm cận ngang) của đồ thị hàm số $y = f(x)$ nếu:',
          '- $\\lim_{x \\to +\\infty} f(x) = y_0$ hoặc $\\lim_{x \\to -\\infty} f(x) = y_0$.',
        ],
        calloutTitle: 'Mẹo nhận diện nhanh & Bẫy dấu căn thức',
        calloutLines: [
          '- Với hàm phân thức hữu tỉ $\\frac{P(x)}{Q(x)}$: nếu bậc tử $<$ bậc mẫu thì TCN là $y = 0$; nếu bậc tử $=$ bậc mẫu thì TCN là $y = \\frac{a_n}{b_n}$ (tỉ số hệ số bậc cao nhất); nếu bậc tử $>$ bậc mẫu thì không có TCN.',
          '- Một đồ thị hàm số có tối đa $2$ đường tiệm cận ngang (một khi $x \\to +\\infty$, một khi $x \\to -\\infty$).',
          '- Khi rút $x$ ra khỏi căn $\\sqrt{x^2}$: nhớ $\\sqrt{x^2} = x$ nếu $x \\to +\\infty$, còn $\\sqrt{x^2} = -x$ nếu $x \\to -\\infty$.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 20–21 (HĐ1, VD1, VD2 2 TCN, Vận dụng 1 phóng xạ).',
    examples: [
      {
        id: 'g12-b3-d1-ex1',
        label: 'Ví dụ 1 · HĐ1 (Tr.20)',
        title: 'Nhận biết tiệm cận ngang qua khoảng cách $MH$ của $y = \\frac{2x + 1}{x}$',
        prompt: 'Cho hàm số $y = f(x) = \\frac{2x + 1}{x}$ có đồ thị $(C)$ (Hình 1.19). Với $x > 0$, xét $M(x; f(x)) \\in (C)$ và $H$ là hình chiếu vuông góc của $M$ lên đường thẳng $y = 2$. Tính $MH$ và nhận xét khi $x \\to +\\infty$.',
        solutionLines: [
          '1. Điểm $H$ thuộc đường thẳng $y = 2$ nên $H(x; 2)$. Khoảng cách $MH = |f(x) - 2| = \\left|\\frac{2x + 1}{x} - 2\\right| = \\frac{1}{x}$ (vì $x > 0$).',
          '2. Khi $x \\to +\\infty$, ta có $\\lim_{x \\to +\\infty} MH = \\lim_{x \\to +\\infty} \\frac{1}{x} = 0$.',
          '3. Nghĩa là khi $x$ càng lớn, đồ thị $(C)$ càng áp sát đường thẳng $y = 2$ (tiệm cận ngang).',
        ],
        svgVisualId: 'g12-b3-h119-tcn',
      },
      {
        id: 'g12-b3-d1-ex2',
        label: 'Ví dụ 2 · VD1 SGK (Tr.21)',
        title: 'Tìm tiệm cận ngang của hàm phân thức $y = \\frac{3x - 2}{x + 1}$',
        prompt: 'Tìm tiệm cận ngang của đồ thị hàm số $y = f(x) = \\frac{3x - 2}{x + 1}$.',
        solutionLines: [
          '1. Chia cả tử và mẫu cho $x$: $\\lim_{x \\to +\\infty} \\frac{3x - 2}{x + 1} = \\lim_{x \\to +\\infty} \\frac{3 - \\frac{2}{x}}{1 + \\frac{1}{x}} = 3$.',
          '2. Tương tự, $\\lim_{x \\to -\\infty} f(x) = 3$.',
          '3. Kết luận: Đồ thị hàm số có một tiệm cận ngang là đường thẳng $y = 3$.',
        ],
      },
      {
        id: 'g12-b3-d1-ex3',
        label: 'Ví dụ 3 · VD2 SGK (Tr.21)',
        title: 'Hàm chứa căn có 2 tiệm cận ngang: $y = \\frac{\\sqrt{x^2 + 1}}{x}$ (Hình 1.21)',
        prompt: 'Tìm các tiệm cận ngang của đồ thị hàm số $y = f(x) = \\frac{\\sqrt{x^2 + 1}}{x}$.',
        solutionLines: [
          '1. Khi $x \\to +\\infty$ ($x > 0$, nên $x = \\sqrt{x^2}$): $\\lim_{x \\to +\\infty} \\frac{\\sqrt{x^2 + 1}}{x} = \\lim_{x \\to +\\infty} \\sqrt{1 + \\frac{1}{x^2}} = 1$.',
          '2. Khi $x \\to -\\infty$ ($x < 0$, nên $x = -\\sqrt{x^2}$): $\\lim_{x \\to -\\infty} \\frac{\\sqrt{x^2 + 1}}{x} = \\lim_{x \\to -\\infty} \\left(-\\sqrt{1 + \\frac{1}{x^2}}\\right) = -1$.',
          '3. Kết luận: Đồ thị hàm số có hai đường tiệm cận ngang là $y = 1$ và $y = -1$.',
        ],
        svgVisualId: 'g12-b3-h121-two-tcn',
      },
      {
        id: 'g12-b3-d1-ex4',
        label: 'Ví dụ 4 · Vận dụng 1 (Tr.20–21)',
        title: 'Vật lý hạt nhân: Phân rã chất phóng xạ $m(t) = 15e^{-0{,}012t}$ (Hình 1.18)',
        prompt: 'Khối lượng còn lại của một chất phóng xạ (gam) sau $t$ ngày là $m(t) = 15e^{-0{,}012t}$ ($t \\ge 0$). Khối lượng $m(t)$ thay đổi ra sao khi $t \\to +\\infty$ và thể hiện thế nào trên Hình 1.18?',
        solutionLines: [
          '1. Ta có $\\lim_{t \\to +\\infty} m(t) = \\lim_{t \\to +\\infty} \\frac{15}{e^{0{,}012t}} = 0$.',
          '2. Đường thẳng $y = 0$ (trục hoành $Ot$) là đường tiệm cận ngang của đồ thị hàm số.',
          '3. Ý nghĩa thực tiễn: Theo thời gian, khối lượng chất phóng xạ giảm dần tiến sát về $0$ gam nhưng về mặt lý thuyết không bao giờ triệt tiêu hoàn toàn bằng $0$.',
        ],
        svgVisualId: 'g12-b3-h118-decay',
        needsIllustration: true,
        illustrationHint: 'Đồ thị phân rã phóng xạ đã dựng sẵn bằng SVG; có thể Ctrl + V thêm hình minh họa thí nghiệm phóng xạ nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b3-d2',
    problemTypeTitle: 'Dạng 2: Đường tiệm cận đứng (TCĐ) & Bẫy nghiệm trùng triệt tiêu',
    theoryContent: 'Định nghĩa tiệm cận đứng qua 4 giới hạn một bên và cách loại trừ nghiệm triệt tiêu.',
    methodSections: [
      {
        heading: '1. Định nghĩa đường tiệm cận đứng (SGK Tr.21–22)',
        lines: [
          'Đường thẳng $x = x_0$ được gọi là đường tiệm cận đứng (gọi tắt là tiệm cận đứng) của đồ thị hàm số $y = f(x)$ nếu ít nhất một trong bốn điều kiện sau được thỏa mãn:',
          '- $\\lim_{x \\to x_0^+} f(x) = +\\infty$ hoặc $\\lim_{x \\to x_0^+} f(x) = -\\infty$.',
          '- $\\lim_{x \\to x_0^-} f(x) = +\\infty$ hoặc $\\lim_{x \\to x_0^-} f(x) = -\\infty$.',
        ],
        calloutTitle: 'Cảnh báo bẫy nghiệm mẫu (Bài 1.17 Tr.25)',
        calloutLines: [
          '- Nghiệm $x_0$ của mẫu số KHÔNG tự động là tiệm cận đứng! Nếu tử số cũng bằng $0$ tại $x_0$ và sau khi rút gọn nhân tử $(x - x_0)$, giới hạn khi $x \\to x_0$ ra số hữu hạn thì $x = x_0$ KHÔNG phải là tiệm cận đứng (chỉ tạo điểm khuyết trên đồ thị).',
          '- Quy tắc an toàn: luôn kiểm tra giới hạn một bên tại từng nghiệm của mẫu số (đồng thời kiểm tra điều kiện xác định của căn thức hoặc lôgarit quanh $x_0$).',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK (HĐ2, VD3, VD4, và bẫy điểm khuyết Bài 1.17).',
    examples: [
      {
        id: 'g12-b3-d2-ex1',
        label: 'Ví dụ 1 · HĐ2 (Tr.21)',
        title: 'Nhận biết tiệm cận đứng của đồ thị $y = \\frac{x}{x - 1}$ (Hình 1.22)',
        prompt: 'Cho $y = f(x) = \\frac{x}{x - 1}$ với $x > 1$. Gọi $H$ là hình chiếu vuông góc của $M(x; f(x))$ lên đường thẳng $x = 1$. Tính $MH$ và nhận xét tung độ điểm $M$ khi $MH \\to 0$.',
        solutionLines: [
          '1. Vì $H(1; f(x))$ và $x > 1$ nên khoảng cách $MH = x - 1$.',
          '2. Khi $MH \\to 0$ thì $x \\to 1^+$. Lúc đó tung độ điểm $M$ là $\\lim_{x \\to 1^+} \\frac{x}{x - 1} = +\\infty$.',
          '3. Đồ thị $(C)$ tiến sát lên cao dọc theo đường thẳng $x = 1$ (tiệm cận đứng).',
        ],
        svgVisualId: 'g12-b3-h122-tcd',
      },
      {
        id: 'g12-b3-d2-ex2',
        label: 'Ví dụ 2 · VD3 & VD4 SGK (Tr.22)',
        title: 'Tìm tiệm cận đứng của $y = \\frac{3 - x}{x + 2}$ và $y = \\frac{x^2 + 2}{x}$',
        prompt: 'Tìm tiệm cận đứng của đồ thị hai hàm số: a) $y = \\frac{3 - x}{x + 2}$; b) $y = \\frac{x^2 + 2}{x}$.',
        solutionLines: [
          '1. Câu a) Nghiệm mẫu là $x = -2$. Có $\\lim_{x \\to -2^+} \\frac{3 - x}{x + 2} = +\\infty$ (vì tử $\\to 5 > 0$, mẫu $\\to 0^+$) và $\\lim_{x \\to -2^-} \\frac{3 - x}{x + 2} = -\\infty$. Vậy TCĐ là $x = -2$.',
          '2. Câu b) Nghiệm mẫu là $x = 0$. Có $\\lim_{x \\to 0^+} \\frac{x^2 + 2}{x} = +\\infty$ và $\\lim_{x \\to 0^-} \\frac{x^2 + 2}{x} = -\\infty$. Vậy TCĐ là $x = 0$ (trục tung $Oy$).',
        ],
      },
      {
        id: 'g12-b3-d2-ex3',
        label: 'Ví dụ 3 · Bài 1.17 (Tr.25)',
        title: 'Phản ví dụ kinh điển: $y = \\frac{x^2 + 2x - 3}{x - 1}$ có điểm khuyết tại $x = 1$',
        prompt: 'Đường thẳng $x = 1$ có phải là tiệm cận đứng của đồ thị hàm số $y = \\frac{x^2 + 2x - 3}{x - 1}$ không?',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{1\\}$. Phân tích tử thức: $x^2 + 2x - 3 = (x - 1)(x + 3)$.',
          '2. Với mọi $x \\neq 1$, ta rút gọn được $y = x + 3$.',
          '3. Tính giới hạn hai bên tại $x = 1$: $\\lim_{x \\to 1^+} y = \\lim_{x \\to 1^-} y = 1 + 3 = 4$ (giá trị hữu hạn, không bằng $\\pm\\infty$).',
          '4. Kết luận: Đường thẳng $x = 1$ KHÔNG phải là tiệm cận đứng (đồ thị chỉ là đường thẳng $y = x + 3$ bị khoét rỗng đúng một điểm $(1; 4)$).',
        ],
        svgVisualId: 'g12-b3-117-hole',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b3-d3',
    problemTypeTitle: 'Dạng 3: Đường tiệm cận xiên (TCX) bằng chia đa thức & công thức giới hạn',
    theoryContent: 'Định nghĩa đường tiệm cận xiên và 2 phương pháp xác định hệ số a, b.',
    methodSections: [
      {
        heading: '1. Định nghĩa đường tiệm cận xiên (SGK Tr.23)',
        lines: [
          'Đường thẳng $y = ax + b$ ($a \\neq 0$) được gọi là đường tiệm cận xiên của đồ thị hàm số $y = f(x)$ nếu:',
          '- $\\lim_{x \\to +\\infty} [f(x) - (ax + b)] = 0$ hoặc $\\lim_{x \\to -\\infty} [f(x) - (ax + b)] = 0$.',
        ],
      },
      {
        heading: '2. Hai phương pháp tìm tiệm cận xiên thực chiến (SGK Tr.24)',
        lines: [
          '1. Cách 1 (Chia đa thức — nhanh nhất cho hàm phân thức bậc tử lớn hơn bậc mẫu đúng $1$ bậc): Viết $f(x) = (ax + b) + \\frac{r}{Q(x)}$ với $\\lim_{x \\to \\pm\\infty} \\frac{r}{Q(x)} = 0 \\Rightarrow$ TCX là $y = ax + b$.',
          '2. Cách 2 (Công thức tổng quát cho mọi hàm kể cả chứa căn): Tính $a = \\lim_{x \\to \\pm\\infty} \\frac{f(x)}{x}$ và $b = \\lim_{x \\to \\pm\\infty} [f(x) - ax]$. Nếu $a \\neq 0$ và $b$ hữu hạn thì $y = ax + b$ là TCX (đặc biệt nếu $a = 0$ thì thu được TCN $y = b$).',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 23–24 (HĐ3 Hình 1.24, VD5, VD6 2 cách giải, Luyện tập 3).',
    examples: [
      {
        id: 'g12-b3-d3-ex1',
        label: 'Ví dụ 1 · HĐ3 (Tr.23)',
        title: 'Nhận biết tiệm cận xiên $y = x - 1$ của $y = x - 1 + \\frac{2}{x + 1}$ (Hình 1.24)',
        prompt: 'Cho $y = f(x) = x - 1 + \\frac{2}{x + 1}$ có đồ thị $(C)$ và đường thẳng $d: y = x - 1$. Chứng tỏ $\\lim_{x \\to +\\infty} [f(x) - (x - 1)] = 0$ và nêu nhận xét về khoảng cách $MH$ từ $M(x; f(x))$ tới $d$.',
        solutionLines: [
          '1. Ta có $\\lim_{x \\to +\\infty} [f(x) - (x - 1)] = \\lim_{x \\to +\\infty} \\frac{2}{x + 1} = 0$.',
          '2. Khoảng cách từ $M(x; f(x))$ đến đường thẳng $x - y - 1 = 0$ là $MH = \\frac{|f(x) - (x - 1)|}{\\sqrt{2}} = \\frac{\\sqrt{2}}{x + 1} \\to 0$ khi $x \\to +\\infty$.',
          '3. Do đó đường thẳng $y = x - 1$ là đường tiệm cận xiên của đồ thị $(C)$.',
        ],
        svgVisualId: 'g12-b3-h124-tcx',
      },
      {
        id: 'g12-b3-d3-ex2',
        label: 'Ví dụ 2 · VD5 SGK (Tr.23)',
        title: 'Hàm đã tách sẵn thương và dư: $y = x + \\frac{1}{x + 2}$',
        prompt: 'Tìm tiệm cận xiên của đồ thị hàm số $y = f(x) = x + \\frac{1}{x + 2}$.',
        solutionLines: [
          '1. Tính hiệu $f(x) - x = \\frac{1}{x + 2}$.',
          '2. Ta có $\\lim_{x \\to +\\infty} [f(x) - x] = \\lim_{x \\to +\\infty} \\frac{1}{x + 2} = 0$ (tương tự khi $x \\to -\\infty$).',
          '3. Kết luận: Đường tiệm cận xiên của đồ thị hàm số là đường thẳng $y = x$.',
        ],
      },
      {
        id: 'g12-b3-d3-ex3',
        label: 'Ví dụ 3 · VD6 SGK (Tr.24)',
        title: 'Tìm tiệm cận xiên của $y = \\frac{x^2 - x + 2}{x + 1}$ bằng cả 2 cách',
        prompt: 'Tìm tiệm cận xiên của đồ thị hàm số $y = f(x) = \\frac{x^2 - x + 2}{x + 1}$.',
        solutionLines: [
          '1. Cách 1 (Công thức $a, b$): $a = \\lim_{x \\to +\\infty} \\frac{f(x)}{x} = \\lim_{x \\to +\\infty} \\frac{x^2 - x + 2}{x^2 + x} = 1$; $b = \\lim_{x \\to +\\infty} [f(x) - x] = \\lim_{x \\to +\\infty} \\frac{-2x + 2}{x + 1} = -2$. Tương tự khi $x \\to -\\infty$.',
          '2. Cách 2 (Chia đa thức): Viết $f(x) = \\frac{(x - 2)(x + 1) + 4}{x + 1} = x - 2 + \\frac{4}{x + 1}$. Vì $\\lim_{x \\to \\pm\\infty} \\frac{4}{x + 1} = 0$, tiệm cận xiên là $y = x - 2$.',
        ],
        svgVisualId: 'g12-b3-vd6-tcx',
      },
      {
        id: 'g12-b3-d3-ex4',
        label: 'Ví dụ 4 · Luyện tập 3 (Tr.24)',
        title: 'Tìm TCĐ và TCX của $y = \\frac{x^2 - 4x + 2}{1 - x}$ (chú ý dấu âm ở mẫu)',
        prompt: 'Tìm các tiệm cận đứng và tiệm cận xiên của đồ thị hàm số $y = f(x) = \\frac{x^2 - 4x + 2}{1 - x}$.',
        solutionLines: [
          '1. Đổi dấu cả tử và mẫu cho dễ chia: $f(x) = \\frac{-x^2 + 4x - 2}{x - 1}$.',
          '2. Thực hiện chia đa thức: $-x^2 + 4x - 2 = (-x + 3)(x - 1) + 1 \\Rightarrow f(x) = -x + 3 + \\frac{1}{x - 1}$.',
          '3. Tiệm cận đứng: $x = 1$ (vì $\\lim_{x \\to 1^+} f(x) = +\\infty$, $\\lim_{x \\to 1^-} f(x) = -\\infty$).',
          '4. Tiệm cận xiên: $y = -x + 3$ (vì $\\lim_{x \\to \\pm\\infty} \\frac{1}{x - 1} = 0$).',
        ],
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b3-d4',
    problemTypeTitle: 'Dạng 4: Đọc tiệm cận từ đồ thị & Ý nghĩa thực tiễn của đường tiệm cận',
    theoryContent: 'Tổng hợp cách diễn giải ngưỡng giới hạn thực tế thông qua TCN, TCĐ và TCX.',
    methodSections: [
      {
        heading: '1. Ý nghĩa thực tiễn của 3 loại đường tiệm cận (SGK Tr.22 & 25)',
        lines: [
          '- Tiệm cận ngang $y = y_0$: biểu thị ngưỡng bão hòa hoặc mức sàn chi phí khi thời gian / sản lượng tăng rất lớn ($x \\to +\\infty$).',
          '- Tiệm cận đứng $x = x_0$: biểu thị rào cản giới hạn vật lý hoặc chi phí bùng nổ lên vô cực khi tiến sát ngưỡng tới hạn $x_0$ (như làm sạch $100\\%$ ô nhiễm hoặc thu hẹp cạnh về $0$).',
          '- Tiệm cận xiên $y = ax + b$: biểu thị quy luật tăng trưởng tuyến tính xấp xỉ khi đại lượng đầu vào trở nên rất lớn.',
        ],
      },
    ],
    workedExample: 'Xem 3 bài toán thực tế chuẩn SGK (Vận dụng 2 tảo độc, Bài 1.19 chi phí trung bình, Bài 1.20 mảnh vườn).',
    examples: [
      {
        id: 'g12-b3-d4-ex1',
        label: 'Ví dụ 1 · Vận dụng 2 (Tr.22)',
        title: 'Môi trường: Chi phí loại bỏ tảo độc $C(p) = \\frac{45p}{100 - p}$ (triệu đồng)',
        prompt: 'Để loại bỏ $p\\%$ một loài tảo độc khỏi hồ nước, chi phí ước tính là $C(p) = \\frac{45p}{100 - p}$ (triệu đồng, $0 \\le p < 100$). Tìm tiệm cận đứng và nêu ý nghĩa thực tiễn.',
        solutionLines: [
          '1. Tính giới hạn trái tại $p = 100$: $\\lim_{p \\to 100^-} C(p) = \\lim_{p \\to 100^-} \\frac{45p}{100 - p} = +\\infty$ (tử $\\to 4500 > 0$, mẫu $\\to 0^+$).',
          '2. Vậy đường thẳng $p = 100$ là tiệm cận đứng của đồ thị hàm số $C(p)$.',
          '3. Ý nghĩa thực tiễn: Khi tỉ lệ tảo độc cần loại bỏ càng tiến gần $100\\%$ thì chi phí tăng vọt lên vô cực — tức không thể loại bỏ hoàn toàn $100\\%$ tảo độc bằng nguồn ngân sách hữu hạn.',
        ],
        svgVisualId: 'g12-b3-vd2-algae',
        needsIllustration: true,
        illustrationHint: 'Đồ thị chi phí C(p) đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh minh họa hồ nước/tảo độc kế bên.',
      },
      {
        id: 'g12-b3-d4-ex2',
        label: 'Ví dụ 2 · Bài 1.19 (Tr.25)',
        title: 'Kinh tế: Chi phí sản xuất trung bình $f(x) = \\frac{2x + 50}{x}$',
        prompt: 'Chi phí sản xuất $x$ sản phẩm là $C(x) = 2x + 50$ (triệu đồng). Xét chi phí trung bình $f(x) = \\frac{C(x)}{x}$. Chứng tỏ $f(x)$ giảm, tìm $\\lim_{x \\to +\\infty} f(x)$ và nêu ý nghĩa.',
        solutionLines: [
          '1. Với $x > 0$, ta có $f(x) = \\frac{2x + 50}{x} = 2 + \\frac{50}{x}$.',
          "2. Đạo hàm $f'(x) = -\\frac{50}{x^2} < 0$ với mọi $x > 0$ nên $f(x)$ luôn giảm (nghịch biến) khi số lượng sản phẩm tăng.",
          '3. Giới hạn $\\lim_{x \\to +\\infty} f(x) = 2$ (đường thẳng $y = 2$ là TCN).',
          '4. Ý nghĩa: Quy mô sản xuất càng lớn thì chi phí trung bình trên mỗi sản phẩm càng giảm và tiến dần về ngưỡng sàn $2$ triệu đồng/sản phẩm, nhưng không bao giờ nhỏ hơn hay bằng $2$ triệu đồng.',
        ],
        svgVisualId: 'g12-b3-119-avgcost',
        needsIllustration: true,
        illustrationHint: 'Đồ thị chi phí trung bình f(x) đã vẽ bằng SVG; có thể Ctrl + V thêm ảnh xưởng gia dụng nếu muốn.',
      },
      {
        id: 'g12-b3-d4-ex3',
        label: 'Ví dụ 3 · Bài 1.20 (Tr.25)',
        title: 'Hình học thực tế: Chu vi mảnh vườn hình chữ nhật diện tích $144\\text{ m}^2$',
        prompt: 'Một mảnh vườn hình chữ nhật có diện tích $144\\text{ m}^2$, độ dài một cạnh là $x$ (m). a) Viết biểu thức chu vi $P(x)$. b) Tìm các tiệm cận của $y = P(x)$ và giải thích ý nghĩa thực tiễn.',
        solutionLines: [
          '1. Câu a) Với $x > 0$, cạnh còn lại của mảnh vườn là $\\frac{144}{x}$ (m). Chu vi mảnh vườn là $P(x) = 2\\left(x + \\frac{144}{x}\\right) = 2x + \\frac{288}{x}$ (m).',
          '2. Câu b) Tiệm cận đứng: $\\lim_{x \\to 0^+} P(x) = +\\infty \\Rightarrow$ TCĐ là trục tung $x = 0$.',
          '3. Tiệm cận xiên: $\\lim_{x \\to +\\infty} [P(x) - 2x] = \\lim_{x \\to +\\infty} \\frac{288}{x} = 0 \\Rightarrow$ TCX là $y = 2x$.',
          '4. Ý nghĩa: Nếu làm mảnh vườn quá hẹp ($x \\to 0^+$) thì cạnh kia dài vô hạn khiến chu vi hàng rào tăng vọt ra vô cực; còn nếu cạnh $x$ rất lớn thì cạnh kia không đáng kể nên chu vi xấp xỉ $2x$ (tối ưu nhất là hình vuông cạnh $12\\text{ m}$ cho chu vi nhỏ nhất $48\\text{ m}$).',
        ],
        svgVisualId: 'g12-b3-120-garden',
        needsIllustration: true,
        illustrationHint: 'Đồ thị P(x) với TCĐ x = 0 và TCX y = 2x đã vẽ bằng SVG; có thể Ctrl + V thêm ảnh mảnh vườn nếu cần.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson3Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b3',
    title: 'Thử thách cuối Bài 3: Đường tiệm cận của đồ thị hàm số (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b3-q1',
        label: 'Câu 1 · Bài 1.16 (Tr.25)',
        prompt: 'Đồ thị hàm số $y = \\frac{2x^2}{x^2 - 1}$ (Hình 1.26) có các đường tiệm cận nào?',
        options: [
          'TCN: $y = 2$; TCĐ: $x = -1$ và $x = 1$',
          'TCN: $y = 2$; TCĐ: $x = 1$',
          'TCN: $y = 0$; TCĐ: $x = -1$ và $x = 1$',
          'TCN: $y = 2$; không có TCĐ',
        ],
        correctIndex: 0,
        explanation: 'Ta có $\\lim_{x \\to \\pm\\infty} y = 2$ (TCN $y = 2$) và tại $x = \\pm 1$ tử bằng $2 \\neq 0$, mẫu bằng $0$ nên $x = -1$ và $x = 1$ là $2$ TCĐ.',
      },
      {
        id: 'ch-b3-q2',
        label: 'Câu 2 · Bài 1.17 (Tr.25)',
        prompt: 'Số đường tiệm cận đứng của đồ thị hàm số $y = \\frac{x^2 + 2x - 3}{x - 1}$ là:',
        options: ['$0$', '$1$', '$2$', '$3$'],
        correctIndex: 0,
        explanation: 'Với $x \\neq 1$, $y = x + 3$ có $\\lim_{x \\to 1} y = 4$ hữu hạn nên đồ thị không có tiệm cận đứng.',
      },
      {
        id: 'ch-b3-q3',
        label: 'Câu 3 · Bài 1.18a (Tr.25)',
        prompt: 'Tiệm cận ngang và tiệm cận đứng của đồ thị hàm số $y = \\frac{3 - x}{2x + 1}$ lần lượt là:',
        options: [
          'TCN: $y = -\\frac{1}{2}$; TCĐ: $x = -\\frac{1}{2}$',
          'TCN: $y = \\frac{3}{2}$; TCĐ: $x = -\\frac{1}{2}$',
          'TCN: $y = -\\frac{1}{2}$; TCĐ: $x = 3$',
          'TCN: $y = \\frac{1}{2}$; TCĐ: $x = \\frac{1}{2}$',
        ],
        correctIndex: 0,
        explanation: 'Viết lại $y = \\frac{-x + 3}{2x + 1}$: $\\lim_{x \\to \\pm\\infty} y = -\\frac{1}{2}$ (TCN) và mẫu bằng $0$ tại $x = -\\frac{1}{2}$ (tử $= \\frac{7}{2} \\neq 0$, TCĐ).',
      },
      {
        id: 'ch-b3-q4',
        label: 'Câu 4 · Bài 1.18b (Tr.25)',
        prompt: 'Đồ thị hàm số $y = \\frac{2x^2 + x - 1}{x + 2}$ có các đường tiệm cận là:',
        options: [
          'TCĐ: $x = -2$; TCX: $y = 2x - 3$',
          'TCĐ: $x = -2$; TCX: $y = 2x + 3$',
          'TCĐ: $x = -2$; TCN: $y = 2$',
          'TCĐ: $x = 2$; TCX: $y = 2x - 3$',
        ],
        correctIndex: 0,
        explanation: 'Chia đa thức: $y = 2x - 3 + \\frac{5}{x + 2}$, suy ra TCĐ là $x = -2$ và TCX là $y = 2x - 3$.',
      },
      {
        id: 'ch-b3-q5',
        label: 'Câu 5 · Bài 1.20 (Tr.25)',
        prompt: 'Hàm chu vi mảnh vườn diện tích $144\\text{ m}^2$ là $P(x) = 2x + \\frac{288}{x}$ ($x > 0$). Đồ thị $y = P(x)$ có tiệm cận xiên là đường thẳng nào?',
        options: ['$y = 2x$', '$y = x$', '$y = 2x + 288$', '$y = 144$'],
        correctIndex: 0,
        explanation: 'Vì $\\lim_{x \\to +\\infty} [P(x) - 2x] = \\lim_{x \\to +\\infty} \\frac{288}{x} = 0$, đường thẳng $y = 2x$ là tiệm cận xiên.',
      },
    ],
  };
}

export function buildGrade12Lesson3PracticePack(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson3Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'b3-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.16 & 1.17 (SGK Tr.25)',
      stem: 'Xét hai hàm số $f(x) = \\frac{2x^2}{x^2 - 1}$ (Hình 1.26) và $g(x) = \\frac{x^2 + 2x - 3}{x - 1}$. Kiểm tra tính đúng sai của bốn mệnh đề sau:',
      svgVisualId: 'g12-b3-h126-116',
      statements: [
        {
          key: 'a',
          text: 'Với hàm $f(x)$, ta có $\\lim_{x \\to -\\infty} f(x) = \\lim_{x \\to +\\infty} f(x) = 2$ nên $y = 2$ là tiệm cận ngang.',
          isTrue: true,
          explanation: 'Chia tử và mẫu cho $x^2$: $\\lim_{x \\to \\pm\\infty} \\frac{2}{1 - 1/x^2} = 2$.',
        },
        {
          key: 'b',
          text: 'Với hàm $f(x)$, ta có $\\lim_{x \\to 1^-} f(x) = -\\infty$ và $\\lim_{x \\to -1^+} f(x) = -\\infty$.',
          isTrue: true,
          explanation: 'Trên khoảng $(-1; 1)$, tử số $2x^2 \\ge 0$ còn mẫu số $x^2 - 1 < 0$, nên khi tiến sát hai đầu mút bên trong khoảng $(-1; 1)$ thì $f(x) \\to -\\infty$.',
        },
        {
          key: 'c',
          text: 'Đồ thị hàm số $f(x)$ có tổng cộng $3$ đường tiệm cận (gồm $1$ tiệm cận ngang và $2$ tiệm cận đứng).',
          isTrue: true,
          explanation: 'Gồm TCN $y = 2$ và hai TCĐ $x = -1, x = 1$.',
        },
        {
          key: 'd',
          text: 'Đường thẳng $x = 1$ là tiệm cận đứng chung của cả đồ thị hàm số $f(x)$ và đồ thị hàm số $g(x)$.',
          isTrue: false,
          explanation: 'Sai đối với $g(x)$: do $g(x) = x + 3$ với $x \\neq 1$ nên $\\lim_{x \\to 1} g(x) = 4$ hữu hạn, $x = 1$ KHÔNG là TCĐ của $g(x)$.',
        },
      ],
    },
    {
      id: 'b3-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.19 & 1.20 (SGK Tr.25)',
      stem: 'Xét hai mô hình thực tế: chi phí trung bình $f(x) = \\frac{2x + 50}{x}$ (triệu đồng/sp, $x > 0$) và chu vi mảnh vườn $P(x) = 2x + \\frac{288}{x}$ (mét, $x > 0$).',
      svgVisualId: 'g12-b3-120-garden',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị P(x) đã vẽ sẵn bằng SVG bên trên; bạn có thể Ctrl + V ảnh minh họa thực tế nếu muốn.',
      statements: [
        {
          key: 'a',
          text: 'Hàm chi phí trung bình $f(x)$ luôn giảm trên $(0; +\\infty)$ vì $f\'(x) = -\\frac{50}{x^2} < 0$.',
          isTrue: true,
          explanation: "Viết $f(x) = 2 + \\frac{50}{x}$ suy ra $f'(x) = -\\frac{50}{x^2} < 0$ với mọi $x > 0$.",
        },
        {
          key: 'b',
          text: 'Khi sản xuất đủ lớn, chi phí trung bình $f(x)$ có thể giảm xuống dưới $2$ triệu đồng/sản phẩm.',
          isTrue: false,
          explanation: 'Sai: với mọi $x > 0$, $\\frac{50}{x} > 0 \\Rightarrow f(x) = 2 + \\frac{50}{x} > 2$, chỉ tiến sát về $2$ chứ không thể nhỏ hơn $2$.',
        },
        {
          key: 'c',
          text: 'Đồ thị hàm chu vi $P(x)$ trên $(0; +\\infty)$ có tiệm cận đứng là $x = 0$ và tiệm cận xiên là $y = 2x$.',
          isTrue: true,
          explanation: 'Ta có $\\lim_{x \\to 0^+} P(x) = +\\infty$ và $\\lim_{x \\to +\\infty} [P(x) - 2x] = 0$.',
        },
        {
          key: 'd',
          text: 'Đồ thị hàm chu vi $P(x)$ có thêm một đường tiệm cận ngang là $y = 48$.',
          isTrue: false,
          explanation: 'Sai: $48\\text{ m}$ là giá trị nhỏ nhất của chu vi (khi $x = 12\\text{ m}$), không phải tiệm cận ngang vì $\\lim_{x \\to +\\infty} P(x) = +\\infty$.',
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'b3-sa-1',
      label: 'Câu 1 · Bài 1.16 (SGK Tr.25)',
      prompt: 'Đồ thị hàm số $y = \\frac{2x^2}{x^2 - 1}$ (Hình 1.26) có tổng cộng bao nhiêu đường tiệm cận (tính cả tiệm cận ngang và tiệm cận đứng)?',
      expectedValue: 3,
      tolerance: 0.01,
      displayAnswer: '3',
      unit: 'đường tiệm cận',
      explanation: 'Gồm $1$ tiệm cận ngang $y = 2$ và $2$ tiệm cận đứng $x = -1$, $x = 1$. Tổng cộng là $3$.',
    },
    {
      id: 'b3-sa-2',
      label: 'Câu 2 · Bài 1.18a (SGK Tr.25)',
      prompt: 'Biết đồ thị hàm số $y = \\frac{3 - x}{2x + 1}$ có tiệm cận ngang $y = a$ và tiệm cận đứng $x = b$. Tính tổng $a + b$.',
      expectedValue: -1,
      tolerance: 0.01,
      displayAnswer: '-1',
      explanation: 'Ta có $a = -\\frac{1}{2}$ và $b = -\\frac{1}{2}$, suy ra $a + b = -1$.',
    },
    {
      id: 'b3-sa-3',
      label: 'Câu 3 · Bài 1.18b (SGK Tr.25)',
      prompt: 'Đồ thị hàm số $y = \\frac{2x^2 + x - 1}{x + 2}$ có tiệm cận xiên là đường thẳng $y = ax + b$. Tính giá trị biểu thức $a - b$.',
      expectedValue: 5,
      tolerance: 0.01,
      displayAnswer: '5',
      explanation: 'Chia đa thức được $y = 2x - 3 + \\frac{5}{x + 2}$, nên $a = 2, b = -3 \\Rightarrow a - b = 2 - (-3) = 5$.',
    },
    {
      id: 'b3-sa-4',
      label: 'Câu 4 · Bài 1.19 (SGK Tr.25)',
      prompt: 'Với hàm chi phí $C(x) = 2x + 50$ (triệu đồng), khi công ty sản xuất $100$ sản phẩm thì chi phí sản xuất trung bình cho mỗi sản phẩm là bao nhiêu triệu đồng?',
      expectedValue: 2.5,
      tolerance: 0.01,
      displayAnswer: '2,5',
      unit: 'triệu đồng/sp',
      explanation: 'Thay $x = 100$ vào $f(x) = 2 + \\frac{50}{x}$: $f(100) = 2 + \\frac{50}{100} = 2{,}5$ triệu đồng/sản phẩm.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-16',
      code: 'Bài 1.16',
      sourceRef: 'SGK Tr.25',
      title: 'Đọc giới hạn và chỉ ra các tiệm cận từ đồ thị Hình 1.26',
      level: 'NB',
      promptLines: [
        'Hình 1.26 là đồ thị của hàm số $y = f(x) = \\frac{2x^2}{x^2 - 1}$. Sử dụng đồ thị này, hãy:',
        'a) Viết kết quả của các giới hạn: $\\lim_{x \\to -\\infty} f(x)$; $\\lim_{x \\to +\\infty} f(x)$; $\\lim_{x \\to 1^-} f(x)$; $\\lim_{x \\to -1^+} f(x)$ (và đối chiếu các giới hạn một bên còn lại).',
        'b) Chỉ ra các tiệm cận của đồ thị hàm số đã cho.',
      ],
      hints: [
        'Khi $x$ chạy ra xa về hai phía trái/phải ($\\pm\\infty$), hai nhánh đồ thị áp sát đường thẳng nằm ngang nào?',
        'Khi $x$ tiến sát $1$ từ bên trái ($1^-$) và $-1$ từ bên phải ($-1^+$), nhánh parabol úp ngược ở giữa lao xuống đâu?',
      ],
      solutionLines: [
        '1. Câu a) Từ đồ thị Hình 1.26, ta đọc trực tiếp các giới hạn:',
        '- $\\lim_{x \\to -\\infty} f(x) = 2$ và $\\lim_{x \\to +\\infty} f(x) = 2$.',
        '- $\\lim_{x \\to 1^-} f(x) = -\\infty$ và $\\lim_{x \\to -1^+} f(x) = -\\infty$ (ngoài ra $\\lim_{x \\to 1^+} f(x) = +\\infty$ và $\\lim_{x \\to -1^-} f(x) = +\\infty$).',
        '2. Câu b) Các đường tiệm cận của đồ thị hàm số:',
        '- Tiệm cận ngang: đường thẳng $y = 2$.',
        '- Tiệm cận đứng: hai đường thẳng $x = -1$ và $x = 1$.',
      ],
      svgVisualIds: ['g12-b3-h126-116'],
    },
    {
      id: 'essay-1-17',
      code: 'Bài 1.17',
      sourceRef: 'SGK Tr.25',
      title: 'Kiểm tra bẫy tiệm cận đứng: $y = \\frac{x^2 + 2x - 3}{x - 1}$ tại $x = 1$',
      level: 'TH',
      promptLines: [
        'Đường thẳng $x = 1$ có phải là tiệm cận đứng của đồ thị hàm số $y = \\frac{x^2 + 2x - 3}{x - 1}$ không? Giải thích rõ.',
      ],
      hints: [
        'Thử thay $x = 1$ vào tử số $x^2 + 2x - 3$: thấy tử cũng bằng $0$ (dạng vô định $\\frac{0}{0}$).',
        'Phân tích tử thành nhân tử $(x - 1)(x + 3)$ để khử dạng vô định rồi tính $\\lim_{x \\to 1^+} y$ và $\\lim_{x \\to 1^-} y$.',
      ],
      solutionLines: [
        '1. Tập xác định của hàm số là $D = \\mathbb{R} \\setminus \\{1\\}$.',
        '2. Với mọi $x \\neq 1$, ta rút gọn: $y = \\frac{x^2 + 2x - 3}{x - 1} = \\frac{(x - 1)(x + 3)}{x - 1} = x + 3$.',
        '3. Tính hai giới hạn một bên tại $x = 1$: $\\lim_{x \\to 1^+} y = \\lim_{x \\to 1^+} (x + 3) = 4$ và $\\lim_{x \\to 1^-} y = \\lim_{x \\to 1^-} (x + 3) = 4$.',
        '4. Vì cả hai giới hạn một bên đều hữu hạn (bằng $4$, không bằng $\\pm\\infty$), đường thẳng $x = 1$ KHÔNG phải là tiệm cận đứng của đồ thị hàm số.',
      ],
      svgVisualIds: ['g12-b3-117-hole'],
    },
    {
      id: 'essay-1-18',
      code: 'Bài 1.18',
      sourceRef: 'SGK Tr.25',
      title: 'Tìm đầy đủ các đường tiệm cận của hai hàm phân thức hữu tỉ',
      level: 'TH',
      promptLines: [
        'Tìm các tiệm cận của đồ thị các hàm số sau:',
        'a) $y = \\frac{3 - x}{2x + 1}$;',
        'b) $y = \\frac{2x^2 + x - 1}{x + 2}$.',
      ],
      hints: [
        'Câu a) là hàm bậc 1 trên bậc 1: có $1$ TCN và $1$ TCĐ (không có TCX). Chú ý thứ tự hệ số $-x + 3$ ở tử.',
        'Câu b) là hàm bậc 2 trên bậc 1: không có TCN, chia đa thức tìm thương $ax + b$ để xác định TCX và kiểm tra nghiệm mẫu $x = -2$ để tìm TCĐ.',
      ],
      solutionLines: [
        '1. Câu a) $y = \\frac{3 - x}{2x + 1}$ (TXĐ $D = \\mathbb{R} \\setminus \\left\\{-\\frac{1}{2}\\right\\}$):',
        '- Tiệm cận ngang: $\\lim_{x \\to \\pm\\infty} \\frac{3 - x}{2x + 1} = \\lim_{x \\to \\pm\\infty} \\frac{\\frac{3}{x} - 1}{2 + \\frac{1}{x}} = -\\frac{1}{2} \\Rightarrow$ TCN là $y = -\\frac{1}{2}$.',
        '- Tiệm cận đứng: $\\lim_{x \\to (-\\frac{1}{2})^+} \\frac{3 - x}{2x + 1} = +\\infty$ và $\\lim_{x \\to (-\\frac{1}{2})^-} \\frac{3 - x}{2x + 1} = -\\infty \\Rightarrow$ TCĐ là $x = -\\frac{1}{2}$.',
        '2. Câu b) $y = \\frac{2x^2 + x - 1}{x + 2}$ (TXĐ $D = \\mathbb{R} \\setminus \\{-2\\}$):',
        '- Chia đa thức: $y = \\frac{(2x - 3)(x + 2) + 5}{x + 2} = 2x - 3 + \\frac{5}{x + 2}$.',
        '- Tiệm cận đứng: $\\lim_{x \\to -2^+} y = +\\infty$, $\\lim_{x \\to -2^-} y = -\\infty \\Rightarrow$ TCĐ là $x = -2$.',
        '- Tiệm cận xiên: $\\lim_{x \\to \\pm\\infty} [y - (2x - 3)] = \\lim_{x \\to \\pm\\infty} \\frac{5}{x + 2} = 0 \\Rightarrow$ TCX là $y = 2x - 3$ (đồ thị không có tiệm cận ngang).',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-19',
      code: 'Bài 1.19',
      sourceRef: 'SGK Tr.25',
      title: 'Kinh tế: Chi phí sản xuất trung bình $f(x) = \\frac{2x + 50}{x}$ và ngưỡng sàn',
      level: 'VD',
      promptLines: [
        'Một công ty sản xuất đồ gia dụng ước tính chi phí để sản xuất $x$ (sản phẩm) là $C(x) = 2x + 50$ (triệu đồng).',
        'Khi đó $f(x) = \\frac{C(x)}{x}$ là chi phí sản xuất trung bình cho mỗi sản phẩm. Chứng tỏ rằng hàm số $f(x)$ giảm và $\\lim_{x \\to +\\infty} f(x) = 2$. Tính chất này nói lên điều gì?',
      ],
      hints: [
        'Viết gọn $f(x) = 2 + \\frac{50}{x}$ với $x > 0$ rồi tính đạo hàm $f\'(x)$ để chứng minh hàm nghịch biến.',
        'Tính $\\lim_{x \\to +\\infty} f(x)$ và liên hệ $y = 2$ với chi phí biến đổi tối thiểu cho mỗi sản phẩm.',
      ],
      solutionLines: [
        '1. Biểu thức chi phí sản xuất trung bình với $x > 0$: $f(x) = \\frac{2x + 50}{x} = 2 + \\frac{50}{x}$ (triệu đồng/sản phẩm).',
        "2. Chứng minh hàm số giảm: $f'(x) = -\\frac{50}{x^2} < 0$ với mọi $x > 0$, nên hàm số $f(x)$ nghịch biến (giảm) trên $(0; +\\infty)$.",
        '3. Tính giới hạn: $\\lim_{x \\to +\\infty} f(x) = \\lim_{x \\to +\\infty} \\left(2 + \\frac{50}{x}\\right) = 2$. Đường thẳng $y = 2$ là tiệm cận ngang của đồ thị $y = f(x)$.',
        '4. Ý nghĩa thực tiễn: Khi công ty sản xuất càng nhiều sản phẩm, chi phí trung bình cho mỗi sản phẩm càng giảm và tiến dần sát về $2$ triệu đồng/sản phẩm, nhưng không bao giờ giảm xuống dưới hay bằng $2$ triệu đồng (do $50$ triệu đồng chi phí cố định luôn dương dù chia nhỏ ra bao nhiêu sản phẩm).',
      ],
      svgVisualIds: ['g12-b3-119-avgcost'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị chi phí trung bình f(x) đã vẽ sẵn bằng SVG bên trên; bạn có thể Ctrl + V thêm ảnh minh họa sản xuất đồ gia dụng kế bên.',
    },
    {
      id: 'essay-1-20',
      code: 'Bài 1.20',
      sourceRef: 'SGK Tr.25',
      title: 'Hình học thực tế: Chu vi mảnh vườn diện tích $144\\text{ m}^2$ & 2 tiệm cận',
      level: 'VD',
      promptLines: [
        'Một mảnh vườn hình chữ nhật có diện tích bằng $144\\text{ m}^2$. Biết độ dài một cạnh của mảnh vườn là $x$ (m).',
        'a) Viết biểu thức tính chu vi $P(x)$ (mét) của mảnh vườn.',
        'b) Tìm các tiệm cận của đồ thị hàm số $y = P(x)$. Giải thích ý nghĩa thực tiễn của các kết quả này.',
      ],
      hints: [
        'Điều kiện độ dài cạnh là $x > 0$; cạnh còn lại bằng $\\frac{144}{x}$ (m), từ đó lập $P(x) = 2\\left(x + \\frac{144}{x}\\right)$.',
        'Kiểm tra hai đầu mút miền xác định $(0; +\\infty)$: $x \\to 0^+$ cho TCĐ, $x \\to +\\infty$ cho TCX.',
      ],
      solutionLines: [
        '1. Câu a) Điều kiện: $x > 0$. Độ dài cạnh còn lại là $\\frac{144}{x}$ (m).',
        '- Biểu thức chu vi mảnh vườn là: $P(x) = 2\\left(x + \\frac{144}{x}\\right) = 2x + \\frac{288}{x}$ (m).',
        '2. Câu b) Tìm các tiệm cận trên miền $(0; +\\infty)$:',
        '- Tiệm cận đứng: $\\lim_{x \\to 0^+} P(x) = \\lim_{x \\to 0^+} \\left(2x + \\frac{288}{x}\\right) = +\\infty \\Rightarrow$ đường thẳng $x = 0$ (trục tung) là tiệm cận đứng.',
        '- Tiệm cận xiên: $\\lim_{x \\to +\\infty} [P(x) - 2x] = \\lim_{x \\to +\\infty} \\frac{288}{x} = 0 \\Rightarrow$ đường thẳng $y = 2x$ là tiệm cận xiên (đồ thị không có tiệm cận ngang).',
        '3. Ý nghĩa thực tiễn: Khi một cạnh $x$ càng nhỏ tiến về $0$ (mảnh vườn cực hẹp), cạnh kia kéo dài vô hạn khiến chu vi hàng rào tăng vọt lên $+\\infty$; khi cạnh $x$ rất lớn thì cạnh kia rất nhỏ nên chu vi xấp xỉ đúng $2$ lần cạnh dài ($2x$).',
      ],
      svgVisualIds: ['g12-b3-120-garden'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị P(x) cùng TCĐ x = 0 và TCX y = 2x đã vẽ trực tiếp bằng SVG bên trên; bạn có thể Ctrl + V ảnh minh họa mảnh vườn thực tế kế bên.',
    },
  ];

  return {
    id: 'lesson-pack-c12-b3',
    gradeCode: '12',
    weekNumber: 3,
    title: 'Luyện tập cuối Bài 3: Đường tiệm cận của đồ thị hàm số',
    subtitle:
      'Trọn bộ Bài tập cuối Bài 3 (SGK Tr.25: Bài 1.16 → 1.20) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 40,
    linkedLessonLabel: 'Bài 3 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
`
);

// ============================================================================
// 3. WIRE LESSON 3 INTO learning-path-engine.ts
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/learning-path-engine.ts';
    let src = readClean(rel);

    if (!src.includes("from './grade12-ch1-lesson3'")) {
        src = src.replace(
            `} from './grade12-ch1-lesson2';`,
            `} from './grade12-ch1-lesson2';\nimport {\n  buildGrade12Lesson3Challenge,\n  buildGrade12Lesson3Units,\n} from './grade12-ch1-lesson3';`
        );

        src = src.replace(
            '  buildGrade12Lesson2Units,\n};',
            '  buildGrade12Lesson2Units,\n  buildGrade12Lesson3Challenge,\n  buildGrade12Lesson3Units,\n};'
        );
    }

    if (!src.includes('isGrade12Lesson3')) {
        src = src.replace(
            `        const isGrade12Lesson1 = toc.grade === 12 && ls.id === 'c12-b1';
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
        };`,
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
        };`
        );
    }

    writeFile(rel, src);
}

// ============================================================================
// 4. WIRE LESSON 3 INTO adaptive-sprint-engine.ts (SINGLE SOURCE OF TRUTH)
// ============================================================================
{
    const rel = 'src/modules/knowledge-tree/adaptive-sprint-engine.ts';
    let src = readClean(rel);

    if (!src.includes('buildGrade12Lesson3PracticePack')) {
        src = src.replace(
            "import { buildGrade12Week2Challenge } from './grade12-week2-challenge';",
            "import { buildGrade12Week2Challenge } from './grade12-week2-challenge';\nimport { buildGrade12Lesson3PracticePack } from './grade12-ch1-lesson3';"
        );

        src = src.replace(
            '  return null;\n}',
            `  if (lessonId === 'c12-b3') {
    return buildGrade12Lesson3PracticePack();
  }
  return null;
}`
        );

        writeFile(rel, src);
    } else {
        console.log('[OK] adaptive-sprint-engine.ts da noi Bai 3');
    }
}

// ============================================================================
// 5. BUMP STORAGE KEY TO v6 IN KnowledgeTreeHubClient.tsx SO BAI 3 LOADS FRESH
// ============================================================================
{
    const rel = 'src/components/lyceum/KnowledgeTreeHubClient.tsx';
    let src = readClean(rel);
    if (src.includes('aurelia_knowledge_tree_paths_v5')) {
        src = src.replace('aurelia_knowledge_tree_paths_v5', 'aurelia_knowledge_tree_paths_v6');
        writeFile(rel, src);
    }
}

// ============================================================================
// 6. UPDATE STEP 23 TEST TARGET (c12-b4 IS NOW THE NEXT UNFILLED LESSON)
// ============================================================================
{
    const rel = 'tests/knowledge-tree/step23-fullwidth-adaptive-sprint.test.ts';
    if (fs.existsSync(path.join(ROOT, rel))) {
        let src = readClean(rel);
        src = src
            .replace("expect(getRichLessonPracticePack('c12-b3')).toBeNull();", "expect(getRichLessonPracticePack('c12-b4')).toBeNull();")
            .replace('const lesson3 = grade12.chapters[0].lessons[2];', 'const lesson4 = grade12.chapters[0].lessons[3];')
            .replace('const counts = getLessonPracticeCounts(lesson3);', 'const counts = getLessonPracticeCounts(lesson4);')
            .replace("buildAdaptiveSprintPack(grade12, [lesson3.id], 'week', 'all')", "buildAdaptiveSprintPack(grade12, [lesson4.id], 'week', 'all')")
            .replace('Grade 12 Lesson 3', 'Grade 12 Lesson 4');
        writeFile(rel, src);
    }
}

// ============================================================================
// 7. VITEST UNIT TESTS FOR STEP 24 (GRADE 12 LESSON 3 + 3-LESSON ADAPTIVE SPRINT)
// ============================================================================
writeFile(
    'tests/knowledge-tree/step24-grade12-lesson3.test.ts',
    String.raw`import { describe, expect, it } from 'vitest';
import {
  buildFullCurriculumCatalog,
  buildGrade12Lesson3Challenge,
  buildGrade12Lesson3Units,
} from '@/modules/knowledge-tree/learning-path-engine';
import {
  buildAdaptiveSprintPack,
  getRichLessonPracticePack,
} from '@/modules/knowledge-tree/adaptive-sprint-engine';
import { isShortAnswerCorrect } from '@/modules/knowledge-tree/grade12-week1-challenge';

describe('Step 24 — Grade 12 Lesson 3 (Asymptotes, Pages 20-25) & Adaptive Sprint Integration', () => {
  it('wires 4 structured problem types and 5-question challenge into Grade 12 Lesson 3', () => {
    const units = buildGrade12Lesson3Units();
    expect(units).toHaveLength(4);
    expect(units[0].examples.length).toBeGreaterThanOrEqual(4);
    expect(units[2].examples.length).toBeGreaterThanOrEqual(4);

    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;
    const lesson3 = grade12.chapters[0].lessons[2];
    expect(lesson3.id).toBe('c12-b3');
    expect(lesson3.units).toHaveLength(4);
    expect(lesson3.lessonChallenge.questions).toHaveLength(5);
  });

  it('packs all 5 end-of-lesson exercises (Bài 1.16 -> 1.20) with 4 formats and accurate short-answer grading', () => {
    const pack = getRichLessonPracticePack('c12-b3');
    expect(pack).not.toBeNull();
    expect(pack!.essayExercises.map((e) => e.code)).toEqual([
      'Bài 1.16',
      'Bài 1.17',
      'Bài 1.18',
      'Bài 1.19',
      'Bài 1.20',
    ]);
    expect(pack!.trueFalseQuestions).toHaveLength(2);
    expect(pack!.shortAnswerQuestions).toHaveLength(4);

    expect(isShortAnswerCorrect('3', 3, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('-1', -1, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('5', 5, 0.01)).toBe(true);
    expect(isShortAnswerCorrect('2,5', 2.5, 0.01)).toBe(true);
  });

  it('seamlessly combines Lessons 1, 2, and 3 into a single deduplicated Adaptive Sprint', () => {
    const catalog = buildFullCurriculumCatalog();
    const grade12 = catalog.find((g) => g.gradeCode === '12')!;

    const combined = buildAdaptiveSprintPack(
      grade12,
      ['c12-b1', 'c12-b2', 'c12-b3'],
      'month',
      'all'
    );
    expect(combined.essayExercises).toHaveLength(20);
    expect(combined.mcqQuestions).toHaveLength(15);
    expect(combined.trueFalseQuestions).toHaveLength(6);
    expect(combined.shortAnswerQuestions).toHaveLength(12);
  });

  it('contains zero raw markdown double-asterisk tokens anywhere in Lesson 3', () => {
    const serialized = JSON.stringify({
      units: buildGrade12Lesson3Units(),
      challenge: buildGrade12Lesson3Challenge(),
      pack: getRichLessonPracticePack('c12-b3'),
    });
    expect(serialized).not.toContain('**');
  });
});
`
);

console.log('\n=== HOAN TAT STEP 24 (BAI 3 LOP 12: TIEM CAN + 11 DO THI SVG + LUYEN TAP 1.16->1.20) ===');