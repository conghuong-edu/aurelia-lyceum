export function evalPostScriptRpn(expr: string, xVal: number): number {
  const stack: number[] = [];
  const tokens = expr.trim().split(/\s+/).filter(Boolean);

  for (const tok of tokens) {
    if (tok === 'x' || tok === 't') {
      stack.push(xVal);
    } else if (tok === 'Pi' || tok === 'pi') {
      stack.push(Math.PI);
    } else if (tok === 'dup') {
      if (stack.length > 0) stack.push(stack[stack.length - 1]);
    } else if (tok === 'neg') {
      if (stack.length > 0) stack.push(-(stack.pop() ?? 0));
    } else if (tok === 'abs') {
      if (stack.length > 0) stack.push(Math.abs(stack.pop() ?? 0));
    } else if (tok === 'sqrt') {
      if (stack.length > 0) stack.push(Math.sqrt(stack.pop() ?? 0));
    } else if (tok === 'sin') {
      if (stack.length > 0) stack.push(Math.sin(stack.pop() ?? 0));
    } else if (tok === 'cos') {
      if (stack.length > 0) stack.push(Math.cos(stack.pop() ?? 0));
    } else if (tok === 'exp') {
      if (stack.length > 0) stack.push(Math.exp(stack.pop() ?? 0));
    } else if (tok === 'ln') {
      if (stack.length > 0) stack.push(Math.log(stack.pop() ?? 1));
    } else if (tok === 'add') {
      const b = stack.pop() ?? 0;
      const a = stack.pop() ?? 0;
      stack.push(a + b);
    } else if (tok === 'sub') {
      const b = stack.pop() ?? 0;
      const a = stack.pop() ?? 0;
      stack.push(a - b);
    } else if (tok === 'mul') {
      const b = stack.pop() ?? 1;
      const a = stack.pop() ?? 1;
      stack.push(a * b);
    } else if (tok === 'div') {
      const b = stack.pop() ?? 1;
      const a = stack.pop() ?? 0;
      stack.push(b === 0 ? Number.NaN : a / b);
    } else if (tok === 'exp2' || tok === 'pow') {
      const b = stack.pop() ?? 1;
      const a = stack.pop() ?? 0;
      stack.push(Math.pow(a, b));
    } else {
      const num = Number(tok);
      if (Number.isFinite(num)) stack.push(num);
    }
  }

  return stack.length > 0 ? stack[stack.length - 1] : Number.NaN;
}

export function evalAlgebraicExpr(expr: string, xVal: number): number {
  const cleaned = expr
    .trim()
    .replace(/\\x/g, 'x')
    .replace(/\^/g, '**')
    .replace(/\bsin\b/g, 'Math.sin')
    .replace(/\bcos\b/g, 'Math.cos')
    .replace(/\btan\b/g, 'Math.tan')
    .replace(/\bsqrt\b/g, 'Math.sqrt')
    .replace(/\babs\b/g, 'Math.abs')
    .replace(/\bexp\b/g, 'Math.exp')
    .replace(/\bln\b/g, 'Math.log')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/(\d)(x|t|\()/g, '$1*$2');

  if (!/^[0-9x t+\-*/().,Math.sincotaqrexbplgPI\s*]+$/.test(cleaned)) {
    return Number.NaN;
  }

  try {
    const fn = new Function('x', 't', '"use strict"; return (' + cleaned + ');') as (
      x: number,
      t: number
    ) => number;
    return Number(fn(xVal, xVal));
  } catch {
    return Number.NaN;
  }
}

export function renderPstPlotSvg(source: string): string {
  const boxMatch = source.match(/\\psBoxplot(?:\[[^\]]*\])?\{([^}]+)\}/);
  if (boxMatch) {
    const vals = boxMatch[1]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter(Number.isFinite)
      .sort((a, b) => a - b);
    if (vals.length >= 2) {
      const min = vals[0];
      const max = vals[vals.length - 1];
      const q = (p: number) => vals[Math.min(vals.length - 1, Math.floor(p * (vals.length - 1)))];
      const q1 = q(0.25);
      const med = q(0.5);
      const q3 = q(0.75);
      const span = Math.max(1e-6, max - min);
      const mapX = (v: number) => 36 + ((v - min) / span) * 288;
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110" class="al-svg-graphic w-full max-w-[380px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Biểu đồ hộp psBoxplot">' +
        '<line x1="' + mapX(min).toFixed(1) + '" y1="50" x2="' + mapX(q1).toFixed(1) + '" y2="50" stroke="#94A3B8" stroke-width="2" />' +
        '<line x1="' + mapX(q3).toFixed(1) + '" y1="50" x2="' + mapX(max).toFixed(1) + '" y2="50" stroke="#94A3B8" stroke-width="2" />' +
        '<rect x="' + mapX(q1).toFixed(1) + '" y="30" width="' + Math.max(4, mapX(q3) - mapX(q1)).toFixed(1) + '" height="40" fill="#131D2E" stroke="#E6C24A" stroke-width="2" />' +
        '<line x1="' + mapX(med).toFixed(1) + '" y1="30" x2="' + mapX(med).toFixed(1) + '" y2="70" stroke="#38BDF8" stroke-width="2.5" />' +
        '<text x="' + mapX(min).toFixed(1) + '" y="92" text-anchor="middle" fill="#F1ECE1" font-size="11">' + min + '</text>' +
        '<text x="' + mapX(med).toFixed(1) + '" y="92" text-anchor="middle" fill="#38BDF8" font-size="11">' + med + '</text>' +
        '<text x="' + mapX(max).toFixed(1) + '" y="92" text-anchor="middle" fill="#F1ECE1" font-size="11">' + max + '</text>' +
        '</svg>'
      );
    }
  }

  const bbox = source.match(/\\begin\{(?:pspicture|psgraph)\}(?:\[[^\]]*\])?\(([-\d.]+),([-\d.]+)\)\(([-\d.]+),([-\d.]+)\)/);
  const xMin = bbox ? Number(bbox[1]) : -5;
  const yMin = bbox ? Number(bbox[2]) : -5;
  const xMax = bbox ? Number(bbox[3]) : 5;
  const yMax = bbox ? Number(bbox[4]) : 5;

  const w = 360;
  const h = 260;
  const pad = 28;
  const mapX = (x: number) => pad + ((x - xMin) / Math.max(1e-6, xMax - xMin)) * (w - pad * 2);
  const mapY = (y: number) => h - pad - ((y - yMin) / Math.max(1e-6, yMax - yMin)) * (h - pad * 2);

  const parts: string[] = [];
  parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" class="al-svg-graphic w-full max-w-[380px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Đồ thị PSTricks / TikZ">');

  // Axes
  const x0 = mapX(0);
  const y0 = mapY(0);
  parts.push('<line x1="' + pad + '" y1="' + y0.toFixed(1) + '" x2="' + (w - pad) + '" y2="' + y0.toFixed(1) + '" stroke="#94A3B8" stroke-width="1.2" />');
  parts.push('<line x1="' + x0.toFixed(1) + '" y1="' + (h - pad) + '" x2="' + x0.toFixed(1) + '" y2="' + pad + '" stroke="#94A3B8" stroke-width="1.2" />');

  // \psplot[opts]{x1}{x2}{expr}
  const psPlotRe = /\\psplot(?:\[([^\]]*)\])?\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}/g;
  for (const m of source.matchAll(psPlotRe)) {
    const opts = m[1] ?? '';
    const a = Number(m[2]);
    const b = Number(m[3]);
    const expr = m[4];
    const isAlg = /algebraic/i.test(opts);
    const isPolar = /polarplot/i.test(opts);
    let d = '';
    let down = false;
    for (let i = 0; i <= 180; i += 1) {
      const t = a + ((b - a) * i) / 180;
      const val = isAlg ? evalAlgebraicExpr(expr, t) : evalPostScriptRpn(expr, t);
      const x = isPolar ? val * Math.cos(t) : t;
      const y = isPolar ? val * Math.sin(t) : val;
      if (!Number.isFinite(x) || !Number.isFinite(y) || y < yMin - 2 || y > yMax + 2) {
        down = false;
        continue;
      }
      d += (down ? ' L ' : ' M ') + mapX(x).toFixed(1) + ' ' + mapY(y).toFixed(1);
      down = true;
    }
    if (d) parts.push('<path d="' + d.trim() + '" fill="none" stroke="#E6C24A" stroke-width="2.2" />');
  }

  // \parametricplot[opts]{t1}{t2}{xExpr | yExpr}
  const paramRe = /\\parametricplot(?:\[([^\]]*)\])?\{([^}]+)\}\{([^}]+)\}\{([^}]+)\}/g;
  for (const m of source.matchAll(paramRe)) {
    const a = Number(m[2]);
    const b = Number(m[3]);
    const [fx, fy] = m[4].split('|');
    if (fx && fy) {
      let d = '';
      let down = false;
      for (let i = 0; i <= 180; i += 1) {
        const t = a + ((b - a) * i) / 180;
        const x = evalAlgebraicExpr(fx, t);
        const y = evalAlgebraicExpr(fy, t);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          down = false;
          continue;
        }
        d += (down ? ' L ' : ' M ') + mapX(x).toFixed(1) + ' ' + mapY(y).toFixed(1);
        down = true;
      }
      if (d) parts.push('<path d="' + d.trim() + '" fill="none" stroke="#38BDF8" stroke-width="2" />');
    }
  }

  // \psline(x1,y1)(x2,y2)
  const lineRe = /\\psline(?:\[[^\]]*\])?\(([-\d.]+),([-\d.]+)\)\(([-\d.]+),([-\d.]+)\)/g;
  for (const m of source.matchAll(lineRe)) {
    parts.push(
      '<line x1="' + mapX(Number(m[1])).toFixed(1) +
        '" y1="' + mapY(Number(m[2])).toFixed(1) +
        '" x2="' + mapX(Number(m[3])).toFixed(1) +
        '" y2="' + mapY(Number(m[4])).toFixed(1) +
        '" stroke="#38BDF8" stroke-width="1.6" />'
    );
  }

  // TikZ \draw ... plot[domain=a:b] (\x, {expr})
  const tikzPlotRe = /\\draw(?:\[([^\]]*)\])?[\s\S]*?plot\s*(?:\[([^\]]*)\])?\s*\(\s*\\x\s*,\s*\{([^}]+)\}\s*\)/g;
  for (const m of source.matchAll(tikzPlotRe)) {
    const domStr = ((m[1] ?? '') + ',' + (m[2] ?? '')).match(/domain\s*=\s*([-\d.]+)\s*:\s*([-\d.]+)/);
    const a = domStr ? Number(domStr[1]) : xMin;
    const b = domStr ? Number(domStr[2]) : xMax;
    const expr = m[3];
    let d = '';
    let down = false;
    for (let i = 0; i <= 180; i += 1) {
      const x = a + ((b - a) * i) / 180;
      const y = evalAlgebraicExpr(expr, x);
      if (!Number.isFinite(y) || y < yMin - 2 || y > yMax + 2) {
        down = false;
        continue;
      }
      d += (down ? ' L ' : ' M ') + mapX(x).toFixed(1) + ' ' + mapY(y).toFixed(1);
      down = true;
    }
    if (d) parts.push('<path d="' + d.trim() + '" fill="none" stroke="#E6C24A" stroke-width="2.2" />');
  }

  // TikZ \fill (x,y) circle(...)
  const fillCircleRe = /\\fill(?:\[[^\]]*\])?\s*\(([-\d.]+),([-\d.]+)\)\s*circle/g;
  for (const m of source.matchAll(fillCircleRe)) {
    parts.push('<circle cx="' + mapX(Number(m[1])).toFixed(1) + '" cy="' + mapY(Number(m[2])).toFixed(1) + '" r="3.8" fill="#E6C24A" />');
  }

  // Labels \rput(x,y){text} / \uput[ang](x,y){text}
  const putRe = /\\(?:rput|uput)(?:\[[^\]]*\])?\(([-\d.]+),([-\d.]+)\)\{([^}]+)\}/g;
  for (const m of source.matchAll(putRe)) {
    const txt = m[3].replace(/\$/g, '').trim();
    parts.push('<text x="' + mapX(Number(m[1])).toFixed(1) + '" y="' + (mapY(Number(m[2])) - 6).toFixed(1) + '" fill="#F1ECE1" font-size="11">' + txt + '</text>');
  }

  parts.push('</svg>');
  return parts.join('');
}
