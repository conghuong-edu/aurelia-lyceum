function cleanCellMath(s: string): string {
  return s
    .trim()
    .replace(/^\$|\$$/g, '')
    .replace(/\\infty/g, '∞')
    .replace(/\\pi/g, 'π')
    .replace(/\\sqrt\{([^}]+)\}/g, '√$1')
    .replace(/\\dfrac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1/$2')
    .replace(/\\cdot/g, '·')
    .replace(/\\times/g, '×')
    .replace(/[{}]/g, '')
    .trim();
}

function splitTopLevelCommas(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() || out.length > 0) out.push(cur.trim());
  return out;
}

export function renderTkzTabSvg(source: string): string {
  const initMatch = source.match(/\\tkzTabInit(?:\[[^\]]*\])?\{([^}]+)\}\{([^}]+)\}/);
  if (!initMatch) return '';

  const rowDefs = splitTopLevelCommas(initMatch[1]).map((entry) => {
    const [lbl, hStr] = entry.split('/');
    return {
      label: cleanCellMath(lbl ?? ''),
      height: Math.max(0.6, Number(hStr) || 1),
    };
  });
  const xMarks = splitTopLevelCommas(initMatch[2]).map(cleanCellMath);

  const lineMatches = Array.from(source.matchAll(/\\tkzTabLine\{([\s\S]*?)\}/g)).map((m) =>
    splitTopLevelCommas(m[1])
  );
  const varMatches = Array.from(source.matchAll(/\\tkzTabVar\{([\s\S]*?)\}/g)).map((m) =>
    splitTopLevelCommas(m[1])
  );
  const imaMatches = Array.from(
    source.matchAll(/\\tkzTab(?:Ima|ImaFrom|Val|Tan|Slope)(?:\[[^\]]*\])?\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}/g)
  );
  const horizLineMatch = source.match(/\\draw\[[^\]]*\][\s\S]*?node\s*(?:\[[^\]]*\])?\{\s*\$?([^$}]*y\s*=[^$}]*)\$?\s*\}/);

  const n = Math.max(2, xMarks.length);
  const colW = Math.max(82, Math.min(120, Math.floor(560 / (n - 1))));
  const leftW = 72;
  const padX = 28;
  const totalW = leftW + padX * 2 + colW * (n - 1);
  const rowHeights = rowDefs.map((r, idx) => (idx === 0 ? 38 : Math.round(r.height * 54)));
  const totalH = rowHeights.reduce((a, b) => a + b, 0);
  const xs = xMarks.map((_, i) => leftW + padX + i * colW);

  const parts: string[] = [];
  parts.push(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      totalW +
      ' ' +
      totalH +
      '" class="al-svg-graphic w-full max-w-[700px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Bảng biến thiên tkz-tab">'
  );
  parts.push(
    '<defs>' +
      '<marker id="al-tkz-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,1 L8,4 L0,7 Z" fill="#E6C24A" /></marker>' +
      '<pattern id="al-tkz-hatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="#475569" stroke-width="1.4" /></pattern>' +
      '</defs>'
  );
  parts.push('<rect x="1" y="1" width="' + (totalW - 2) + '" height="' + (totalH - 2) + '" rx="6" fill="#0B1320" stroke="#334766" stroke-width="1.5" />');
  parts.push('<line x1="' + leftW + '" y1="1" x2="' + leftW + '" y2="' + (totalH - 1) + '" stroke="#334766" stroke-width="1.2" />');

  let curY = 0;
  let lineIdx = 0;
  let varIdx = 0;

  for (let r = 0; r < rowDefs.length; r += 1) {
    const rh = rowHeights[r];
    if (r > 0) {
      parts.push('<line x1="1" y1="' + curY + '" x2="' + (totalW - 1) + '" y2="' + curY + '" stroke="#334766" stroke-width="1.2" />');
    }
    parts.push('<text x="' + leftW / 2 + '" y="' + (curY + rh / 2 + 5) + '" text-anchor="middle" fill="#E6C24A" font-size="13" font-style="italic">' + rowDefs[r].label + '</text>');

    if (r === 0) {
      for (let i = 0; i < n; i += 1) {
        parts.push('<text x="' + xs[i] + '" y="' + (curY + rh / 2 + 5) + '" text-anchor="middle" fill="#F1ECE1" font-size="13">' + xMarks[i] + '</text>');
      }
    } else if (lineIdx < lineMatches.length && (r < rowDefs.length - 1 || varMatches.length === 0)) {
      const tokens = lineMatches[lineIdx];
      lineIdx += 1;
      // tkzTabLine tokens alternate node / interval: [node0, int0, node1, int1, ...]
      for (let t = 0; t < tokens.length; t += 1) {
        const tok = tokens[t];
        const isInterval = t % 2 === 1;
        const idx = Math.floor(t / 2);
        if (isInterval) {
          const x1 = xs[idx] ?? leftW;
          const x2 = xs[idx + 1] ?? totalW - padX;
          const midX = (x1 + x2) / 2;
          if (tok === 'h') {
            parts.push('<rect x="' + x1 + '" y="' + (curY + 1) + '" width="' + (x2 - x1) + '" height="' + (rh - 2) + '" fill="url(#al-tkz-hatch)" />');
          } else {
            const cleaned = cleanCellMath(tok);
            const col = cleaned === '+' ? '#34D399' : cleaned === '-' ? '#FB7185' : '#F1ECE1';
            parts.push('<text x="' + midX + '" y="' + (curY + rh / 2 + 5) + '" text-anchor="middle" fill="' + col + '" font-size="14" font-weight="700">' + cleaned + '</text>');
          }
        } else if (idx < xs.length) {
          const x = xs[idx];
          if (tok === 'z' || tok === '0') {
            parts.push('<line x1="' + x + '" y1="' + curY + '" x2="' + x + '" y2="' + (curY + rh) + '" stroke="#475569" stroke-dasharray="3 3" />');
            parts.push('<text x="' + x + '" y="' + (curY + rh / 2 + 5) + '" text-anchor="middle" fill="#F1ECE1" font-size="13">0</text>');
          } else if (tok === 't') {
            parts.push('<line x1="' + x + '" y1="' + curY + '" x2="' + x + '" y2="' + (curY + rh) + '" stroke="#475569" stroke-dasharray="3 3" />');
          } else if (tok === 'd') {
            parts.push('<line x1="' + (x - 2.5) + '" y1="' + curY + '" x2="' + (x - 2.5) + '" y2="' + (curY + rh) + '" stroke="#E6C24A" stroke-width="1.2" />');
            parts.push('<line x1="' + (x + 2.5) + '" y1="' + curY + '" x2="' + (x + 2.5) + '" y2="' + (curY + rh) + '" stroke="#E6C24A" stroke-width="1.2" />');
          } else if (tok) {
            parts.push('<text x="' + x + '" y="' + (curY + rh / 2 + 5) + '" text-anchor="middle" fill="#F1ECE1" font-size="12">' + cleanCellMath(tok) + '</text>');
          }
        }
      }
    } else if (varIdx < varMatches.length) {
      const tokens = varMatches[varIdx];
      varIdx += 1;
      const yTop = curY + 22;
      const yBot = curY + rh - 14;
      const yMid = curY + rh / 2 + 4;

      const parsedNodes = tokens.slice(0, n).map((tok, i) => {
        const partsSlash = tok.split('/');
        const code = (partsSlash[0] ?? '').trim();
        const leftVal = cleanCellMath(partsSlash[1] ?? '');
        const rightVal = cleanCellMath(partsSlash[2] ?? '');
        const hasD = code.includes('D') || code.includes('V');
        const hasH = code.includes('H');
        const isSkip = code === 'R';
        const leftHigh = code.startsWith('+');
        const rightHigh = code.endsWith('+');
        return { i, code, leftVal, rightVal, hasD, hasH, isSkip, leftHigh, rightHigh };
      });

      for (const nd of parsedNodes) {
        const x = xs[nd.i];
        if (nd.hasH && nd.i < n - 1) {
          parts.push('<rect x="' + x + '" y="' + (curY + 1) + '" width="' + (xs[nd.i + 1] - x) + '" height="' + (rh - 2) + '" fill="url(#al-tkz-hatch)" />');
        }
        if (nd.hasD) {
          parts.push('<line x1="' + (x - 2.5) + '" y1="' + curY + '" x2="' + (x - 2.5) + '" y2="' + (curY + rh) + '" stroke="#E6C24A" stroke-width="1.2" />');
          parts.push('<line x1="' + (x + 2.5) + '" y1="' + curY + '" x2="' + (x + 2.5) + '" y2="' + (curY + rh) + '" stroke="#E6C24A" stroke-width="1.2" />');
          if (nd.leftVal) {
            parts.push('<text x="' + (x - 8) + '" y="' + (nd.leftHigh ? yTop : yBot) + '" text-anchor="end" fill="#F1ECE1" font-size="12">' + nd.leftVal + '</text>');
          }
          if (nd.rightVal) {
            parts.push('<text x="' + (x + 8) + '" y="' + (nd.rightHigh ? yTop : yBot) + '" text-anchor="start" fill="#F1ECE1" font-size="12">' + nd.rightVal + '</text>');
          }
        } else if (!nd.isSkip && nd.leftVal) {
          const yPos = nd.code.startsWith('+') ? yTop : nd.code.startsWith('-') ? yBot : yMid;
          parts.push('<text x="' + x + '" y="' + yPos + '" text-anchor="middle" fill="#F1ECE1" font-size="12">' + nd.leftVal + '</text>');
        }
      }

      // Connect adjacent active variation nodes with arrows
      const active = parsedNodes.filter((nd) => !nd.isSkip);
      for (let k = 0; k < active.length - 1; k += 1) {
        const a = active[k];
        const b = active[k + 1];
        if (a.hasH) continue;
        const x1 = xs[a.i] + (a.hasD ? 24 : 18);
        const x2 = xs[b.i] - (b.hasD ? 24 : 18);
        const y1 = (a.hasD ? a.rightHigh : a.leftHigh) ? yTop + 6 : yBot - 8;
        const y2 = b.leftHigh ? yTop + 6 : yBot - 8;
        if (x2 > x1 + 8) {
          parts.push('<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#E6C24A" stroke-width="1.8" marker-end="url(#al-tkz-arrow)" />');
        }
      }

      // Intermediate values \tkzTabIma / \tkzTabVal
      for (const im of imaMatches) {
        const i1 = Math.max(0, Number(im[1]) - 1);
        const i2 = Math.min(n - 1, Number(im[2]) - 1);
        const val = cleanCellMath(im[4]);
        const midX = ((xs[i1] ?? leftW) + (xs[i2] ?? totalW - padX)) / 2;
        parts.push('<rect x="' + (midX - 18) + '" y="' + (yMid - 11) + '" width="36" height="18" rx="4" fill="#131D2E" stroke="#334766" />');
        parts.push('<text x="' + midX + '" y="' + (yMid + 2) + '" text-anchor="middle" fill="#38BDF8" font-size="11">' + val + '</text>');
      }

      // Optional horizontal equation line e.g. y = 1
      if (horizLineMatch) {
        parts.push('<line x1="' + leftW + '" y1="' + yMid + '" x2="' + (totalW - 6) + '" y2="' + yMid + '" stroke="#FB7185" stroke-width="1.3" stroke-dasharray="5 3" />');
        parts.push('<text x="' + (totalW - 12) + '" y="' + (yMid - 5) + '" text-anchor="end" fill="#FB7185" font-size="11">' + cleanCellMath(horizLineMatch[1]) + '</text>');
      }
    }

    curY += rh;
  }

  parts.push('</svg>');
  return parts.join('');
}

export function renderTabvarEnvSvg(inner: string, colSpec: string): string {
  const rows = inner
    .split(/\\\\/)
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.split('&').map((c) => c.trim()));
  if (rows.length === 0) return '';

  const cols = Math.max(...rows.map((r) => r.length));
  const specChars = colSpec.replace(/[^A-Za-z]/g, '');
  const cellW = 84;
  const w = Math.max(260, cols * cellW);
  const rowH = 42;
  const h = rows.length * rowH;

  const parts: string[] = [];
  parts.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" class="al-svg-graphic w-full max-w-[680px] rounded-lg border border-[#24324A] bg-[#0B1320]" role="img" aria-label="Bảng biến thiên tabvar">');
  parts.push('<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="6" fill="#0B1320" stroke="#334766" stroke-width="1.5" />');

  // Shaded U / N columns
  for (let c = 0; c < cols; c += 1) {
    const sc = specChars[c];
    if (sc === 'U' || sc === 'N') {
      parts.push('<rect x="' + c * cellW + '" y="' + rowH + '" width="' + cellW + '" height="' + (h - rowH) + '" fill="#1E293B" opacity="0.7" />');
    }
  }

  for (let r = 0; r < rows.length; r += 1) {
    const y = r * rowH;
    if (r > 0) {
      parts.push('<line x1="1" y1="' + y + '" x2="' + (w - 1) + '" y2="' + y + '" stroke="#334766" stroke-width="1.1" />');
    }
    for (let c = 0; c < rows[r].length; c += 1) {
      const raw = rows[r][c];
      const cx = c * cellW + cellW / 2;
      const cy = y + rowH / 2 + 5;
      const discontM = raw.match(/\\discont(?:\[[^\]]*\])?\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}/);
      let label = raw
        .replace(/\\niveau\{[^}]*\}\{[^}]*\}/g, '')
        .replace(/\\TV(?:center|stretch)\{([^}]*)\}/g, '$1')
        .replace(/\\croit(?![a-zA-Z])/g, '↗')
        .replace(/\\decroit(?![a-zA-Z])/g, '↘')
        .replace(/\\constante(?![a-zA-Z])/g, '→')
        .replace(/\\dbarre(?![a-zA-Z])/g, '‖')
        .replace(/\\barre\{([^}]*)\}/g, '|$1|');
      if (discontM) {
        label = cleanCellMath(discontM[1]) + ' ‖ ' + cleanCellMath(discontM[3]);
      } else {
        label = cleanCellMath(label);
      }
      const isArrow = label === '↗' || label === '↘' || label === '→';
      parts.push(
        '<text x="' +
          cx +
          '" y="' +
          cy +
          '" text-anchor="middle" fill="' +
          (c === 0 || isArrow ? '#E6C24A' : '#F1ECE1') +
          '" font-size="' +
          (isArrow ? '18' : '13') +
          '">' +
          label +
          '</text>'
      );
    }
  }

  parts.push('<line x1="' + cellW + '" y1="1" x2="' + cellW + '" y2="' + (h - 1) + '" stroke="#334766" stroke-width="1.2" />');
  parts.push('</svg>');
  return parts.join('');
}
