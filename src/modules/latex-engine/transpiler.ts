import katex from 'katex';
import {
  escapeHtmlText,
  mergeKatexMacros,
  sanitizeAureliaSvg,
  sanitizeMathExpression,
  sanitizeProseLatex,
  type CustomMacroEntry,
} from './sanitizer';
import { renderCasioKeycaps } from './casiovn';
import {
  THEME_BOX_REGISTRY,
  parseExTestV3Document,
  readBalancedArgs,
  type ExTestV3Question,
  type ThemeBoxMeta,
} from './ex-test-v3';
import {
  renderGraphTabVarCommand,
  renderIntervalSvg,
  renderTrigCircleSvg,
} from './svg-graphtabvar';
import { renderTabvarEnvSvg, renderTkzTabSvg } from './svg-tkz-tab';
import { renderPstPlotSvg } from './svg-plotter';
import { analyzeLuadrawBlock, type LuadrawSceneDescriptor } from './luadraw-bridge';

export type AureliaRenderBlock =
  | { kind: 'html'; html: string }
  | { kind: 'svg'; label: string; svg: string; rawTex: string }
  | { kind: 'box'; meta: ThemeBoxMeta; titleOverride?: string; bodyHtml: string }
  | { kind: 'immini'; reverse: boolean; leftHtml: string; rightBlocks: AureliaRenderBlock[] }
  | { kind: 'luadraw'; scene: LuadrawSceneDescriptor }
  | { kind: 'ex_question'; question: ExTestV3Question };

const GTV_COMMANDS = [
  'BBTbacmot',
  'BBTbachai',
  'BBTbacba',
  'BBTtrungphuong',
  'BBTptbacmot',
  'BBTptbachai',
  'BBThammu',
  'BBThamlog',
  'BBTcanbac',
  'BBTtuyetdoi',
  'DTbacmot',
  'DTbachai',
  'DTbacba',
  'DTtrungphuong',
  'DTptbacmot',
  'DTptbachai',
  'DThammu',
  'DTcanbac',
  'DTtuyetdoi',
];

const INTERVAL_COMMANDS = [
  'IntervalLR',
  'IntervalGLF',
  'IntervalGRF',
  'IntervalGL',
  'IntervalGR',
  'IntervalLF',
  'IntervalRF',
  'IntervalG',
  'IntervalL',
  'IntervalR',
  'Interval',
  'doan',
];

const BOX_ENV_NAMES = Object.keys(THEME_BOX_REGISTRY);

export function renderRichMathHtml(
  segment: string,
  customMacros?: Record<string, string> | CustomMacroEntry[]
): string {
  const macros = mergeKatexMacros(customMacros);
  const tokenRegex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\\])+?\$|\\\([\s\S]+?\\\))/g;
  let result = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(segment);

  const renderProseChunk = (rawChunk: string): string => {
    const withCasio = renderCasioKeycaps(rawChunk);
    // Preserve our trusted kbd/span tags while escaping raw text
    const safeTokens = withCasio.split(/(<kbd class="al-casio-key[^>]*>.*?<\/kbd>)/g);
    return safeTokens
      .map((part) => {
        if (part.startsWith('<kbd class="al-casio-key')) return part;
        const escaped = escapeHtmlText(part).replace(/\n/g, '<br />');
        return sanitizeProseLatex(escaped);
      })
      .join('');
  };

  while (match !== null) {
    result += renderProseChunk(segment.slice(lastIdx, match.index));
    const token = match[0];
    let expr = token;
    let displayMode = false;

    if (token.startsWith('$$') && token.endsWith('$$')) {
      expr = token.slice(2, -2);
      displayMode = true;
    } else if (token.startsWith('\\[') && token.endsWith('\\]')) {
      expr = token.slice(2, -2);
      displayMode = true;
    } else if (token.startsWith('\\(') && token.endsWith('\\)')) {
      expr = token.slice(2, -2);
      displayMode = false;
    } else if (token.startsWith('$') && token.endsWith('$')) {
      expr = token.slice(1, -1);
      displayMode = false;
    }

    const sanitizedExpr = sanitizeMathExpression(expr);
    result += katex.renderToString(sanitizedExpr, {
      displayMode,
      throwOnError: false,
      strict: false,
      macros,
    });

    lastIdx = match.index + token.length;
    match = tokenRegex.exec(segment);
  }

  result += renderProseChunk(segment.slice(lastIdx));
  return result;
}

function normalizeListEnvs(raw: string): string {
  let out = raw;
  // Convert listEX / enumEX / enumEXV / taskEX / itemchoice to clean structured lines
  out = out.replace(/\\begin\{(?:listEX|enumEX|enumEXV|taskEX|itemchoice)\}(?:\[[^\]]*\])?(?:\(\d+\))?/g, '\n');
  out = out.replace(/\\end\{(?:listEX|enumEX|enumEXV|taskEX|itemchoice)\}/g, '\n');
  out = out.replace(/\\itemch(?![a-zA-Z])/g, '\n• ');
  out = out.replace(/\\item\*\(\d+\)/g, '\n• ');
  out = out.replace(/\\item!/g, '\n★ ');
  out = out.replace(/\\item(?![a-zA-Z])/g, '\n• ');
  out = out.replace(/\\ctham(?:true|false)(?![a-zA-Z])/g, '');
  return out;
}

export function transpileAureliaLatex(
  rawInput: string,
  customMacros?: Record<string, string> | CustomMacroEntry[]
): AureliaRenderBlock[] {
  const blocks: AureliaRenderBlock[] = [];
  let working = normalizeListEnvs(rawInput);

  // If raw contains full \begin{ex} or \begin{bt} questions, parse & emit structured question blocks
  if (/\\begin\{(?:ex|bt)\}/.test(working)) {
    const questions = parseExTestV3Document(working);
    if (questions.length > 0) {
      for (const q of questions) {
        blocks.push({ kind: 'ex_question', question: q });
      }
      const remainder = working.replace(/\\begin\{(ex|bt)\}[\s\S]*?\\end\{\1\}/g, '').trim();
      if (!remainder) return blocks;
      working = remainder;
    }
  }

  // Extract \immini / \imminiL / \impicinpar
  const imminiRe = /\\(imminiL|immini|impicinpar)(?![a-zA-Z])/;
  const imMatch = imminiRe.exec(working);
  if (imMatch) {
    const before = working.slice(0, imMatch.index).trim();
    if (before) blocks.push(...transpileAureliaLatex(before, customMacros));
    const res = readBalancedArgs(working, imMatch.index + imMatch[0].length, 2);
    const reverse = imMatch[1] === 'imminiL';
    blocks.push({
      kind: 'immini',
      reverse,
      leftHtml: renderRichMathHtml(res.args[0] ?? '', customMacros),
      rightBlocks: transpileAureliaLatex(res.args[1] ?? '', customMacros),
    });
    const after = working.slice(res.end).trim();
    if (after) blocks.push(...transpileAureliaLatex(after, customMacros));
    return blocks;
  }

  // Placeholders for embedded block visuals & boxes
  const extracted = new Map<string, AureliaRenderBlock>();
  let seq = 0;
  const stash = (block: AureliaRenderBlock): string => {
    seq += 1;
    const key = '@@AURELIA_BLK_' + seq + '@@';
    extracted.set(key, block);
    return '\n' + key + '\n';
  };

  // 1. luadraw environments
  working = working.replace(/\\begin\{luadraw\}[\s\S]*?\\end\{luadraw\}/g, (m) => {
    return stash({ kind: 'luadraw', scene: analyzeLuadrawBlock(m) });
  });

  // 2. tabvar environments
  working = working.replace(
    /\\begin\{tabvar\}\{([^}]*)\}([\s\S]*?)\\end\{tabvar\}/g,
    (m, colSpec: string, inner: string) => {
      const svg = renderTabvarEnvSvg(inner, colSpec);
      if (!svg) return m;
      return stash({ kind: 'svg', label: 'tabvar', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
  );

  // 3. pspicture / psgraph environments
  working = working.replace(
    /\\begin\{(pspicture|psgraph)\}[\s\S]*?\\end\{\1\}/g,
    (m) => {
      const svg = renderPstPlotSvg(m);
      return stash({ kind: 'svg', label: 'pst-plot', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
  );

  // 4. tikzpicture (detect tkz-tab, trucLG, or general tikz plot)
  working = working.replace(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g, (m) => {
    if (/\\tkzTabInit/.test(m)) {
      const svg = renderTkzTabSvg(m);
      if (svg) return stash({ kind: 'svg', label: 'tkz-tab', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
    if (/\\trucLG/.test(m)) {
      const pts: Array<{ angleDeg: number; count: number; color: string }> = [];
      for (const pm of m.matchAll(/\\pointLG\{([^}]+)\}\{([^}]+)\}\{[^}]*\}\{([^}]+)\}/g)) {
        pts.push({
          angleDeg: Number(pm[1]) || 0,
          count: Number(pm[2]) || 1,
          color: pm[3].trim() === 'red' ? '#FB7185' : pm[3].trim() === 'blue' ? '#38BDF8' : '#E6C24A',
        });
      }
      const svg = renderTrigCircleSvg(pts);
      return stash({ kind: 'svg', label: 'trucLG', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
    const svg = renderPstPlotSvg(m);
    return stash({ kind: 'svg', label: 'tikzpicture', svg: sanitizeAureliaSvg(svg), rawTex: m });
  });

  // 5. Standalone \tkzTabInit blocks (outside tikzpicture)
  if (/\\tkzTabInit/.test(working)) {
    const svg = renderTkzTabSvg(working);
    if (svg) {
      working = working.replace(/\\tkzTab[A-Za-z]+(?:\[[^\]]*\])?(?:\{[^}]*\})+/g, '');
      blocks.push({ kind: 'svg', label: 'tkz-tab', svg: sanitizeAureliaSvg(svg), rawTex: rawInput });
    }
  }

  // 6. graphtabvar commands (\BBT*, \DT*)
  const gtvRe = new RegExp('\\\\(' + GTV_COMMANDS.join('|') + ')(?![a-zA-Z])', 'g');
  let gtvMatch: RegExpExecArray | null = gtvRe.exec(working);
  while (gtvMatch !== null) {
    const cmd = gtvMatch[1];
    const argCount = cmd.includes('ptbachai')
      ? 5
      : cmd.includes('bacba') || cmd.includes('ptbacmot')
      ? 4
      : cmd.includes('bachai') || cmd.includes('trungphuong')
      ? 3
      : cmd.includes('bacmot')
      ? 2
      : 1;
    const res = readBalancedArgs(working, gtvMatch.index + gtvMatch[0].length, argCount);
    const svg = renderGraphTabVarCommand(cmd, res.args, res.opt ?? undefined);
    const token = stash({
      kind: 'svg',
      label: 'graphtabvar · \\' + cmd,
      svg: sanitizeAureliaSvg(svg),
      rawTex: working.slice(gtvMatch.index, res.end),
    });
    working = working.slice(0, gtvMatch.index) + token + working.slice(res.end);
    gtvRe.lastIndex = gtvMatch.index + token.length;
    gtvMatch = gtvRe.exec(working);
  }

  // 7. ex_test Interval commands
  const intRe = new RegExp('\\\\(' + INTERVAL_COMMANDS.join('|') + ')(?![a-zA-Z])', 'g');
  let intMatch: RegExpExecArray | null = intRe.exec(working);
  while (intMatch !== null) {
    const cmd = intMatch[1];
    const maxArgs = cmd === 'doan' ? 4 : cmd === 'IntervalLR' ? 2 : 2;
    const res = readBalancedArgs(working, intMatch.index + intMatch[0].length, maxArgs);
    const argsForSvg = cmd === 'doan' && res.args.length >= 3 ? [res.args[1], res.args[2]] : res.args;
    const svg = renderIntervalSvg(cmd, argsForSvg);
    const token = stash({
      kind: 'svg',
      label: 'ex_test · \\' + cmd,
      svg: sanitizeAureliaSvg(svg),
      rawTex: working.slice(intMatch.index, res.end),
    });
    working = working.slice(0, intMatch.index) + token + working.slice(res.end);
    intRe.lastIndex = intMatch.index + token.length;
    intMatch = intRe.exec(working);
  }

  // 8. Theme.tex 20+ box environments
  const boxRe = new RegExp(
    '\\\\begin\\{(' + BOX_ENV_NAMES.join('|') + ')\\}(?:\\[([^\\]]*)\\])?([\\s\\S]*?)\\\\end\\{\\1\\}',
    'g'
  );
  working = working.replace(boxRe, (_m, env: string, optTitle: string | undefined, inner: string) => {
    const meta = THEME_BOX_REGISTRY[env];
    return stash({
      kind: 'box',
      meta,
      titleOverride: optTitle?.trim() || undefined,
      bodyHtml: renderRichMathHtml(inner.trim(), customMacros),
    });
  });

  // Split back into ordered blocks
  const segments = working.split(/(@@AURELIA_BLK_\d+@@)/g);
  for (const seg of segments) {
    const trimmed = seg.trim();
    if (!trimmed) continue;
    const stashed = extracted.get(trimmed);
    if (stashed) {
      blocks.push(stashed);
    } else {
      blocks.push({ kind: 'html', html: renderRichMathHtml(seg, customMacros) });
    }
  }

  return blocks;
}
