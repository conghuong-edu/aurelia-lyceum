function fmtNum(v: number): string {
  if (!Number.isFinite(v)) return v > 0 ? '+∞' : '-∞';
  const rounded = Math.round(v * 100) / 100;
  if (Object.is(rounded, -0)) return '0';
  return Number.isInteger(rounded) ? String(rounded) : String(rounded).replace('.', ',');
}

function parseNum(s: string | undefined, fallback = 0): number {
  if (!s) return fallback;
  const cleaned = s.trim().replace(/,/g, '.');
  if (cleaned.includes('/')) {
    const [n, d] = cleaned.split('/').map(Number);
    if (Number.isFinite(n) && Number.isFinite(d) && d !== 0) return n / d;
  }
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : fallback;
}

interface BbtSpec {
  title: string;
  xMarks: string[];
  signs: string[]; // aligned to intervals/markers (length = 2 * xMarks.length - 3)
  yValues: Array<{ text: string; level: 'high' | 'mid' | 'low'; discontLeft?: string; discontRight?: string }>;
  discontIndices: number[];
}

function renderBbtSvg(spec: BbtSpec): string {
  const n = spec.xMarks.length;
  const colW = Math.max(88, Math.min(125, Math.floor(580 / Math.max(1, n - 1))));
  const leftW = 64;
  const padX = 28;
  const totalW = leftW + padX * 2 + colW * (n - 1);
  const h1 = 36;
  const h2 = 36;
  const h3 = 128;
  const totalH = h1 + h2 + h3;

  const xs = spec.xMarks.map((_, i) => leftW + padX + i * colW);
  const parts: string[] = [];

  parts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      totalW +
      ' ' +
      totalH +
      '" class="al-svg-graphic w-full max-w-[680px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="' +
      spec.title.replace(/"/g, '&quot;') +
      '">'
  );
  parts.push(
    '<defs><marker id="al-bbt-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L8,4 L0,7 Z" fill="#E6C24A" /></marker></defs>'
  );

  // Outer frame & row lines
  parts.push('<rect x="1" y="1" width="' + (totalW - 2) + '" height="' + (totalH - 2) + '" rx="6" fill="#0B1320" stroke="#334766" stroke-width="1.5" />');
  parts.push('<line x1="' + leftW + '" y1="1" x2="' + leftW + '" y2="' + (totalH - 1) + '" stroke="#334766" stroke-width="1.2" />');
  parts.push('<line x1="1" y1="' + h1 + '" x2="' + (totalW - 1) + '" y2="' + h1 + '" stroke="#334766" stroke-width="1.2" />');
  parts.push('<line x1="1" y1="' + (h1 + h2) + '" x2="' + (totalW - 1) + '" y2="' + (h1 + h2) + '" stroke="#334766" stroke-width="1.2" />');

  // Row labels
  parts.push('<text x="' + leftW / 2 + '" y="' + (h1 / 2 + 5) + '" text-anchor="middle" fill="#E6C24A" font-size="14" font-style="italic">x</text>');
  parts.push('<text x="' + leftW / 2 + '" y="' + (h1 + h2 / 2 + 5) + '" text-anchor="middle" fill="#E6C24A" font-size="14" font-style="italic">y′</text>');
  parts.push('<text x="' + leftW / 2 + '" y="' + (h1 + h2 + h3 / 2 + 5) + '" text-anchor="middle" fill="#E6C24A" font-size="14" font-style="italic">y</text>');

  // X marks + vertical discontinuity bars
  for (let i = 0; i < n; i += 1) {
    const x = xs[i];
    parts.push('<text x="' + x + '" y="' + (h1 / 2 + 5) + '" text-anchor="middle" fill="#F1ECE1" font-size="13">' + spec.xMarks[i] + '</text>');
    const isDiscont = spec.discontIndices.includes(i);
    if (isDiscont) {
      parts.push('<line x1="' + (x - 2.5) + '" y1="' + h1 + '" x2="' + (x - 2.5) + '" y2="' + (totalH - 2) + '" stroke="#E6C24A" stroke-width="1.2" />');
      parts.push('<line x1="' + (x + 2.5) + '" y1="' + h1 + '" x2="' + (x + 2.5) + '" y2="' + (totalH - 2) + '" stroke="#E6C24A" stroke-width="1.2" />');
    } else if (i > 0 && i < n - 1) {
      parts.push('<text x="' + x + '" y="' + (h1 + h2 / 2 + 5) + '" text-anchor="middle" fill="#F1ECE1" font-size="13">0</text>');
    }
  }

  // Interval signs
  for (let i = 0; i < n - 1; i += 1) {
    const midX = (xs[i] + xs[i + 1]) / 2;
    const sign = spec.signs[i] ?? '+';
    const color = sign === '+' ? '#34D399' : '#FB7185';
    parts.push('<text x="' + midX + '" y="' + (h1 + h2 / 2 + 5) + '" text-anchor="middle" fill="' + color + '" font-size="15" font-weight="700">' + sign + '</text>');
  }

  // Y positions & arrows
  const yCoord = (lvl: 'high' | 'mid' | 'low'): number =>
    lvl === 'high' ? h1 + h2 + 24 : lvl === 'low' ? totalH - 18 : h1 + h2 + h3 / 2 + 4;

  for (let i = 0; i < n; i += 1) {
    const ySpec = spec.yValues[i] ?? { text: '', level: 'mid' as const };
    const x = xs[i];
    if (spec.discontIndices.includes(i)) {
      const yL = ySpec.discontLeft === '+∞' ? yCoord('high') : yCoord('low');
      const yR = ySpec.discontRight === '+∞' ? yCoord('high') : yCoord('low');
      parts.push('<text x="' + (x - 8) + '" y="' + yL + '" text-anchor="end" fill="#F1ECE1" font-size="12">' + (ySpec.discontLeft ?? '') + '</text>');
      parts.push('<text x="' + (x + 8) + '" y="' + yR + '" text-anchor="start" fill="#F1ECE1" font-size="12">' + (ySpec.discontRight ?? '') + '</text>');
    } else {
      parts.push('<text x="' + x + '" y="' + yCoord(ySpec.level) + '" text-anchor="middle" fill="#F1ECE1" font-size="13">' + ySpec.text + '</text>');
    }
  }

  // Draw monotonic arrows between nodes
  for (let i = 0; i < n - 1; i += 1) {
    const leftDiscont = spec.discontIndices.includes(i);
    const rightDiscont = spec.discontIndices.includes(i + 1);
    const sign = spec.signs[i] ?? '+';
    const x1 = xs[i] + (leftDiscont ? 26 : 18);
    const x2 = xs[i + 1] - (rightDiscont ? 26 : 18);
    const y1 = sign === '+' ? yCoord('low') - 8 : yCoord('high') + 6;
    const y2 = sign === '+' ? yCoord('high') + 8 : yCoord('low') - 10;
    if (x2 > x1 + 8) {
      parts.push(
        '<line x1="' +
          x1 +
          '" y1="' +
          y1 +
          '" x2="' +
          x2 +
          '" y2="' +
          y2 +
          '" stroke="#E6C24A" stroke-width="1.8" marker-end="url(#al-bbt-arrow)" />'
      );
    }
  }

  parts.push('</svg>');
  return parts.join('');
}

function renderFunctionPlotSvg(
  title: string,
  fn: (x: number) => number,
  opts: {
    xMin?: number;
    xMax?: number;
    yMin?: number;
    yMax?: number;
    vAsymptotes?: number[];
    hAsymptotes?: number[];
    oblique?: { m: number; b: number };
    points?: Array<{ x: number; y: number }>;
    color?: string;
  } = {}
): string {
  const xMin = opts.xMin ?? -5;
  const xMax = opts.xMax ?? 5;
  const yMin = opts.yMin ?? -5;
  const yMax = opts.yMax ?? 5;
  const w = 360;
  const h = 280;
  const pad = 28;
  const mapX = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (w - pad * 2);
  const mapY = (y: number) => h - pad - ((y - yMin) / (yMax - yMin)) * (h - pad * 2);
  const strokeColor = opts.color ?? '#E6C24A';

  const parts: string[] = [];
  parts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" class="al-svg-graphic w-full max-w-[380px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="' +
      title.replace(/"/g, '&quot;') +
      '">'
  );

  // Subtle grid
  for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx += 1) {
    const px = mapX(gx);
    parts.push('<line x1="' + px.toFixed(1) + '" y1="' + pad + '" x2="' + px.toFixed(1) + '" y2="' + (h - pad) + '" stroke="#1C2A40" stroke-width="0.8" />');
  }
  for (let gy = Math.ceil(yMin); gy <= Math.floor(yMax); gy += 1) {
    const py = mapY(gy);
    parts.push('<line x1="' + pad + '" y1="' + py.toFixed(1) + '" x2="' + (w - pad) + '" y2="' + py.toFixed(1) + '" stroke="#1C2A40" stroke-width="0.8" />');
  }

  // Axes
  const x0 = mapX(0);
  const y0 = mapY(0);
  if (y0 >= pad && y0 <= h - pad) {
    parts.push('<line x1="' + pad + '" y1="' + y0.toFixed(1) + '" x2="' + (w - pad) + '" y2="' + y0.toFixed(1) + '" stroke="#94A3B8" stroke-width="1.3" />');
    parts.push('<text x="' + (w - pad + 6) + '" y="' + (y0 + 4).toFixed(1) + '" fill="#94A3B8" font-size="12" font-style="italic">x</text>');
  }
  if (x0 >= pad && x0 <= w - pad) {
    parts.push('<line x1="' + x0.toFixed(1) + '" y1="' + (h - pad) + '" x2="' + x0.toFixed(1) + '" y2="' + pad + '" stroke="#94A3B8" stroke-width="1.3" />');
    parts.push('<text x="' + (x0 + 6).toFixed(1) + '" y="' + (pad - 6) + '" fill="#94A3B8" font-size="12" font-style="italic">y</text>');
  }
  parts.push('<text x="' + (x0 - 12).toFixed(1) + '" y="' + (y0 + 14).toFixed(1) + '" fill="#94A3B8" font-size="11">O</text>');

  // Asymptotes
  for (const va of opts.vAsymptotes ?? []) {
    if (va > xMin && va < xMax) {
      const px = mapX(va);
      parts.push('<line x1="' + px.toFixed(1) + '" y1="' + pad + '" x2="' + px.toFixed(1) + '" y2="' + (h - pad) + '" stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="5 4" />');
    }
  }
  for (const ha of opts.hAsymptotes ?? []) {
    if (ha > yMin && ha < yMax) {
      const py = mapY(ha);
      parts.push('<line x1="' + pad + '" y1="' + py.toFixed(1) + '" x2="' + (w - pad) + '" y2="' + py.toFixed(1) + '" stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="5 4" />');
    }
  }
  if (opts.oblique) {
    const { m, b } = opts.oblique;
    const py1 = mapY(m * xMin + b);
    const py2 = mapY(m * xMax + b);
    parts.push('<line x1="' + pad + '" y1="' + py1.toFixed(1) + '" x2="' + (w - pad) + '" y2="' + py2.toFixed(1) + '" stroke="#38BDF8" stroke-width="1.2" stroke-dasharray="5 4" />');
  }

  // Sample curve segments (break at discontinuities or out-of-bounds)
  const steps = 280;
  let d = '';
  let penDown = false;
  let prevY = 0;
  for (let i = 0; i <= steps; i += 1) {
    const x = xMin + ((xMax - xMin) * i) / steps;
    const y = fn(x);
    const inRange = Number.isFinite(y) && y >= yMin - 0.5 && y <= yMax + 0.5;
    if (!inRange || (penDown && Math.abs(y - prevY) > (yMax - yMin) * 0.6)) {
      penDown = false;
      continue;
    }
    const px = mapX(x).toFixed(1);
    const py = mapY(y).toFixed(1);
    d += (penDown ? ' L ' : ' M ') + px + ' ' + py;
    penDown = true;
    prevY = y;
  }
  if (d) {
    parts.push('<path d="' + d.trim() + '" fill="none" stroke="' + strokeColor + '" stroke-width="2.2" />');
  }

  // Highlight special points with dashed projections
  for (const pt of opts.points ?? []) {
    if (pt.x >= xMin && pt.x <= xMax && pt.y >= yMin && pt.y <= yMax) {
      const px = mapX(pt.x);
      const py = mapY(pt.y);
      parts.push('<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="#64748B" stroke-width="1" stroke-dasharray="3 3" />');
      parts.push('<line x1="' + px.toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + x0.toFixed(1) + '" y2="' + py.toFixed(1) + '" stroke="#64748B" stroke-width="1" stroke-dasharray="3 3" />');
      parts.push('<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="3.5" fill="#E6C24A" stroke="#0B1320" stroke-width="1" />');
    }
  }

  parts.push('</svg>');
  return parts.join('');
}

export function renderGraphTabVarCommand(cmd: string, args: string[], colorOpt?: string): string {
  const nums = args.map((a) => parseNum(a, 0));

  switch (cmd) {
    case 'BBTbacmot': {
      const [a] = nums;
      const sign = a >= 0 ? '+' : '-';
      return renderBbtSvg({
        title: 'BBT hàm bậc nhất',
        xMarks: ['-∞', '+∞'],
        signs: [sign],
        yValues: sign === '+'
          ? [{ text: '-∞', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '+∞', level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'BBTbachai': {
      const [a, b, c] = nums;
      const x0 = a !== 0 ? -b / (2 * a) : 0;
      const y0 = a * x0 * x0 + b * x0 + c;
      const up = a >= 0;
      return renderBbtSvg({
        title: 'BBT hàm bậc hai',
        xMarks: ['-∞', fmtNum(x0), '+∞'],
        signs: up ? ['-', '+'] : ['+', '-'],
        yValues: up
          ? [{ text: '+∞', level: 'high' }, { text: fmtNum(y0), level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '-∞', level: 'low' }, { text: fmtNum(y0), level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'BBTbacba': {
      const [a, b, c, d] = nums;
      const disc = b * b - 3 * a * c;
      const evalF = (x: number) => a * x * x * x + b * x * x + c * x + d;
      if (a !== 0 && disc > 1e-9) {
        const s = Math.sqrt(disc);
        const r1 = (-b - s) / (3 * a);
        const r2 = (-b + s) / (3 * a);
        const [x1, x2] = r1 < r2 ? [r1, r2] : [r2, r1];
        const y1 = evalF(x1);
        const y2 = evalF(x2);
        const pos = a > 0;
        return renderBbtSvg({
          title: 'BBT hàm bậc ba',
          xMarks: ['-∞', fmtNum(x1), fmtNum(x2), '+∞'],
          signs: pos ? ['+', '-', '+'] : ['-', '+', '-'],
          yValues: pos
            ? [
                { text: '-∞', level: 'low' },
                { text: fmtNum(y1), level: 'high' },
                { text: fmtNum(y2), level: 'low' },
                { text: '+∞', level: 'high' },
              ]
            : [
                { text: '+∞', level: 'high' },
                { text: fmtNum(y1), level: 'low' },
                { text: fmtNum(y2), level: 'high' },
                { text: '-∞', level: 'low' },
              ],
          discontIndices: [],
        });
      }
      const pos = a >= 0;
      return renderBbtSvg({
        title: 'BBT hàm bậc ba đơn điệu',
        xMarks: ['-∞', '+∞'],
        signs: [pos ? '+' : '-'],
        yValues: pos
          ? [{ text: '-∞', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '+∞', level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'BBTtrungphuong': {
      const [a, b, c] = nums;
      const evalF = (x: number) => a * Math.pow(x, 4) + b * x * x + c;
      if (a * b < 0) {
        const r = Math.sqrt(-b / (2 * a));
        const yR = evalF(r);
        const pos = a > 0;
        return renderBbtSvg({
          title: 'BBT hàm trùng phương',
          xMarks: ['-∞', fmtNum(-r), '0', fmtNum(r), '+∞'],
          signs: pos ? ['-', '+', '-', '+'] : ['+', '-', '+', '-'],
          yValues: pos
            ? [
                { text: '+∞', level: 'high' },
                { text: fmtNum(yR), level: 'low' },
                { text: fmtNum(c), level: 'high' },
                { text: fmtNum(yR), level: 'low' },
                { text: '+∞', level: 'high' },
              ]
            : [
                { text: '-∞', level: 'low' },
                { text: fmtNum(yR), level: 'high' },
                { text: fmtNum(c), level: 'low' },
                { text: fmtNum(yR), level: 'high' },
                { text: '-∞', level: 'low' },
              ],
          discontIndices: [],
        });
      }
      const pos = a >= 0;
      return renderBbtSvg({
        title: 'BBT hàm trùng phương 1 cực trị',
        xMarks: ['-∞', '0', '+∞'],
        signs: pos ? ['-', '+'] : ['+', '-'],
        yValues: pos
          ? [{ text: '+∞', level: 'high' }, { text: fmtNum(c), level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '-∞', level: 'low' }, { text: fmtNum(c), level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'BBTptbacmot': {
      const [a, b, c, d] = nums;
      const x0 = c !== 0 ? -d / c : 0;
      const det = a * d - b * c;
      const ha = c !== 0 ? a / c : 0;
      const pos = det > 0;
      return renderBbtSvg({
        title: 'BBT hàm phân thức bậc nhất/bậc nhất',
        xMarks: ['-∞', fmtNum(x0), '+∞'],
        signs: pos ? ['+', '+'] : ['-', '-'],
        yValues: [
          { text: fmtNum(ha), level: pos ? 'low' : 'high' },
          { text: '', level: 'mid', discontLeft: pos ? '+∞' : '-∞', discontRight: pos ? '-∞' : '+∞' },
          { text: fmtNum(ha), level: pos ? 'high' : 'low' },
        ],
        discontIndices: [1],
      });
    }
    case 'BBTptbachai': {
      const [a, b, c, m, n] = nums;
      const x0 = m !== 0 ? -n / m : 0;
      const A = a * m;
      const B = 2 * a * n;
      const C = b * n - c * m;
      const disc = B * B - 4 * A * C;
      const evalF = (x: number) => (a * x * x + b * x + c) / (m * x + n);
      if (A !== 0 && disc > 1e-9) {
        const s = Math.sqrt(disc);
        const r1 = (-B - s) / (2 * A);
        const r2 = (-B + s) / (2 * A);
        const [x1, x2] = r1 < r2 ? [r1, r2] : [r2, r1];
        const pos = A > 0;
        return renderBbtSvg({
          title: 'BBT hàm phân thức bậc hai/bậc nhất',
          xMarks: ['-∞', fmtNum(x1), fmtNum(x0), fmtNum(x2), '+∞'],
          signs: pos ? ['+', '-', '-', '+'] : ['-', '+', '+', '-'],
          yValues: [
            { text: pos ? '-∞' : '+∞', level: pos ? 'low' : 'high' },
            { text: fmtNum(evalF(x1)), level: pos ? 'high' : 'low' },
            { text: '', level: 'mid', discontLeft: pos ? '-∞' : '+∞', discontRight: pos ? '+∞' : '-∞' },
            { text: fmtNum(evalF(x2)), level: pos ? 'low' : 'high' },
            { text: pos ? '+∞' : '-∞', level: pos ? 'high' : 'low' },
          ],
          discontIndices: [2],
        });
      }
      const pos = A >= 0;
      return renderBbtSvg({
        title: 'BBT hàm phân thức bậc hai/bậc nhất',
        xMarks: ['-∞', fmtNum(x0), '+∞'],
        signs: pos ? ['+', '+'] : ['-', '-'],
        yValues: [
          { text: pos ? '-∞' : '+∞', level: pos ? 'low' : 'high' },
          { text: '', level: 'mid', discontLeft: pos ? '+∞' : '-∞', discontRight: pos ? '-∞' : '+∞' },
          { text: pos ? '+∞' : '-∞', level: pos ? 'high' : 'low' },
        ],
        discontIndices: [1],
      });
    }
    case 'BBThammu': {
      const a = nums[0] > 0 ? nums[0] : 2;
      const inc = a > 1;
      return renderBbtSvg({
        title: 'BBT hàm mũ',
        xMarks: ['-∞', '+∞'],
        signs: [inc ? '+' : '-'],
        yValues: inc
          ? [{ text: '0', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '+∞', level: 'high' }, { text: '0', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'BBThamlog': {
      const a = nums[0] > 0 ? nums[0] : 2;
      const inc = a > 1;
      return renderBbtSvg({
        title: 'BBT hàm logarit',
        xMarks: ['0', '+∞'],
        signs: [inc ? '+' : '-'],
        yValues: inc
          ? [{ text: '-∞', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '+∞', level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [0],
      });
    }
    case 'BBTcanbac': {
      const n = Math.max(2, Math.round(nums[0] || 2));
      const even = n % 2 === 0;
      return renderBbtSvg({
        title: 'BBT hàm căn bậc ' + n,
        xMarks: even ? ['0', '+∞'] : ['-∞', '+∞'],
        signs: ['+'],
        yValues: even
          ? [{ text: '0', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '-∞', level: 'low' }, { text: '+∞', level: 'high' }],
        discontIndices: [],
      });
    }
    case 'BBTtuyetdoi': {
      const a = nums[0] || 1;
      const up = a >= 0;
      return renderBbtSvg({
        title: 'BBT hàm trị tuyệt đối',
        xMarks: ['-∞', '0', '+∞'],
        signs: up ? ['-', '+'] : ['+', '-'],
        yValues: up
          ? [{ text: '+∞', level: 'high' }, { text: '0', level: 'low' }, { text: '+∞', level: 'high' }]
          : [{ text: '-∞', level: 'low' }, { text: '0', level: 'high' }, { text: '-∞', level: 'low' }],
        discontIndices: [],
      });
    }
    case 'DTbacmot': {
      const [a, b] = nums;
      return renderFunctionPlotSvg('Đồ thị bậc nhất', (x) => a * x + b, { color: colorOpt });
    }
    case 'DTbachai': {
      const [a, b, c] = nums;
      const vx = a !== 0 ? -b / (2 * a) : 0;
      const vy = a * vx * vx + b * vx + c;
      return renderFunctionPlotSvg('Đồ thị bậc hai', (x) => a * x * x + b * x + c, {
        points: [{ x: vx, y: vy }],
        color: colorOpt,
      });
    }
    case 'DTbacba': {
      const [a, b, c, d] = nums;
      const evalF = (x: number) => a * x * x * x + b * x * x + c * x + d;
      const pts: Array<{ x: number; y: number }> = [];
      const disc = b * b - 3 * a * c;
      if (a !== 0 && disc > 0) {
        const s = Math.sqrt(disc);
        const x1 = (-b - s) / (3 * a);
        const x2 = (-b + s) / (3 * a);
        pts.push({ x: x1, y: evalF(x1) }, { x: x2, y: evalF(x2) });
      }
      return renderFunctionPlotSvg('Đồ thị bậc ba', evalF, { points: pts, color: colorOpt });
    }
    case 'DTtrungphuong': {
      const [a, b, c] = nums;
      const evalF = (x: number) => a * Math.pow(x, 4) + b * x * x + c;
      const pts = [{ x: 0, y: c }];
      if (a * b < 0) {
        const r = Math.sqrt(-b / (2 * a));
        pts.push({ x: -r, y: evalF(-r) }, { x: r, y: evalF(r) });
      }
      return renderFunctionPlotSvg('Đồ thị trùng phương', evalF, { points: pts, color: colorOpt });
    }
    case 'DTptbacmot': {
      const [a, b, c, d] = nums;
      const va = c !== 0 ? -d / c : 0;
      const ha = c !== 0 ? a / c : 0;
      return renderFunctionPlotSvg('Đồ thị phân thức 1/1', (x) => (a * x + b) / (c * x + d), {
        vAsymptotes: [va],
        hAsymptotes: [ha],
        color: colorOpt,
      });
    }
    case 'DTptbachai': {
      const [a, b, c, m, n] = nums;
      const va = m !== 0 ? -n / m : 0;
      const k = m !== 0 ? a / m : 0;
      const q = m !== 0 ? (b - k * n) / m : 0;
      return renderFunctionPlotSvg('Đồ thị phân thức 2/1', (x) => (a * x * x + b * x + c) / (m * x + n), {
        vAsymptotes: [va],
        oblique: { m: k, b: q },
        color: colorOpt,
      });
    }
    case 'DThammu': {
      const a = nums[0] > 0 ? nums[0] : 2;
      return renderFunctionPlotSvg('Đồ thị hàm mũ', (x) => Math.pow(a, x), {
        hAsymptotes: [0],
        points: [{ x: 0, y: 1 }],
        color: colorOpt,
      });
    }
    case 'DTcanbac': {
      const n = Math.max(2, Math.round(nums[0] || 2));
      return renderFunctionPlotSvg(
        'Đồ thị hàm căn',
        (x) => (n % 2 === 0 ? (x < 0 ? Number.NaN : Math.pow(x, 1 / n)) : Math.sign(x) * Math.pow(Math.abs(x), 1 / n)),
        { color: colorOpt }
      );
    }
    case 'DTtuyetdoi': {
      const a = nums[0] || 1;
      return renderFunctionPlotSvg('Đồ thị trị tuyệt đối', (x) => a * Math.abs(x), {
        points: [{ x: 0, y: 0 }],
        color: colorOpt,
      });
    }
    default:
      return '';
  }
}

export function renderIntervalSvg(cmd: string, args: string[]): string {
  const w = 360;
  const h = 68;
  const leftLabel = args[0] ?? 'a';
  const rightLabel = args[1] ?? (args[0] ?? 'b');
  const isTwoPoint = cmd === 'IntervalLR' || cmd === 'doan' || args.length >= 2;
  const openLeft = cmd.endsWith('L') || cmd.endsWith('LF') || cmd.includes('GL');
  const openRight = cmd.endsWith('R') || cmd.endsWith('RF') || cmd.includes('GR');

  const parts: string[] = [];
  parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" class="al-svg-graphic w-full max-w-[380px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Trục số khoảng đoạn">');
  parts.push('<defs><pattern id="al-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="#475569" stroke-width="1.5" /></pattern></defs>');
  parts.push('<line x1="20" y1="34" x2="340" y2="34" stroke="#94A3B8" stroke-width="1.8" />');
  parts.push('<polygon points="340,34 331,29 331,39" fill="#94A3B8" />');

  if (isTwoPoint) {
    const x1 = 110;
    const x2 = 250;
    parts.push('<rect x="24" y="24" width="' + (x1 - 24) + '" height="20" fill="url(#al-hatch)" opacity="0.7" />');
    parts.push('<rect x="' + x2 + '" y="24" width="' + (330 - x2) + '" height="20" fill="url(#al-hatch)" opacity="0.7" />');
    parts.push('<line x1="' + x1 + '" y1="34" x2="' + x2 + '" y2="34" stroke="#E6C24A" stroke-width="3.2" />');
    parts.push('<text x="' + x1 + '" y="39" text-anchor="middle" fill="#E6C24A" font-size="18" font-weight="700">' + (openLeft ? '(' : '[') + '</text>');
    parts.push('<text x="' + x2 + '" y="39" text-anchor="middle" fill="#E6C24A" font-size="18" font-weight="700">' + (openRight ? ')' : ']') + '</text>');
    parts.push('<text x="' + x1 + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + leftLabel.replace(/\$/g, '') + '</text>');
    parts.push('<text x="' + x2 + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + rightLabel.replace(/\$/g, '') + '</text>');
  } else {
    const xm = 180;
    const shadeLeft = cmd.includes('R');
    if (shadeLeft) {
      parts.push('<rect x="24" y="24" width="' + (xm - 24) + '" height="20" fill="url(#al-hatch)" opacity="0.7" />');
      parts.push('<line x1="' + xm + '" y1="34" x2="332" y2="34" stroke="#E6C24A" stroke-width="3.2" />');
    } else {
      parts.push('<rect x="' + xm + '" y="24" width="' + (330 - xm) + '" height="20" fill="url(#al-hatch)" opacity="0.7" />');
      parts.push('<line x1="24" y1="34" x2="' + xm + '" y2="34" stroke="#E6C24A" stroke-width="3.2" />');
    }
    parts.push('<circle cx="' + xm + '" cy="34" r="4.5" fill="' + (cmd.endsWith('F') ? '#0B1320' : '#E6C24A') + '" stroke="#E6C24A" stroke-width="2" />');
    parts.push('<text x="' + xm + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + leftLabel.replace(/\$/g, '') + '</text>');
  }

  parts.push('</svg>');
  return parts.join('');
}

export function renderTrigCircleSvg(points: Array<{ angleDeg: number; count: number; color: string }>): string {
  const size = 240;
  const cx = 120;
  const cy = 120;
  const r = 82;
  const parts: string[] = [];

  parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + ' ' + size + '" class="al-svg-graphic w-full max-w-[240px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Đường tròn lượng giác">');
  parts.push('<line x1="20" y1="' + cy + '" x2="220" y2="' + cy + '" stroke="#94A3B8" stroke-width="1.2" />');
  parts.push('<line x1="' + cx + '" y1="220" x2="' + cx + '" y2="20" stroke="#94A3B8" stroke-width="1.2" />');
  parts.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#38BDF8" stroke-width="1.6" />');
  parts.push('<text x="216" y="' + (cy - 6) + '" fill="#94A3B8" font-size="11">cos</text>');
  parts.push('<text x="' + (cx + 6) + '" y="26" fill="#94A3B8" font-size="11">sin</text>');
  parts.push('<text x="' + (cx + r + 5) + '" y="' + (cy + 14) + '" fill="#F1ECE1" font-size="11">A</text>');

  for (const p of points) {
    const count = Math.max(1, Math.min(24, p.count));
    const step = 360 / count;
    for (let k = 0; k < count; k += 1) {
      const deg = p.angleDeg + k * step;
      const rad = (deg * Math.PI) / 180;
      const px = cx + r * Math.cos(rad);
      const py = cy - r * Math.sin(rad);
      parts.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + px.toFixed(1) + '" y2="' + py.toFixed(1) + '" stroke="' + p.color + '" stroke-width="1" stroke-dasharray="3 3" opacity="0.65" />');
      parts.push('<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.5" fill="' + p.color + '" stroke="#0B1320" stroke-width="1.2" />');
    }
  }

  parts.push('</svg>');
  return parts.join('');
}
