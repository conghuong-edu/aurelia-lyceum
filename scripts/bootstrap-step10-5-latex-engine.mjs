import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function writeFile(relPath, content) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content.replace(/\r\n/g, '\n'), 'utf8');
    console.log('[WRITE]', relPath);
}

// ============================================================================
// 1. SANITIZER & THEME.TEX / EX_TEST KATEX MACROS
// ============================================================================
writeFile(
    'src/modules/latex-engine/sanitizer.ts',
    `export interface CustomMacroEntry {
  name: string;
  expansion: string;
  arity?: number;
  category?: string;
  description?: string;
  isActive?: boolean;
}

export const THEME_KATEX_MACROS: Record<string, string> = {
  '\\\\vt': '\\\\overrightarrow{#1}',
  '\\\\vec': '\\\\overrightarrow{#1}',
  '\\\\vect': '\\\\overrightarrow{#1}',
  '\\\\hoac': '\\\\left[\\\\begin{aligned}#1\\\\end{aligned}\\\\right.',
  '\\\\heva': '\\\\left\\\\{\\\\begin{aligned}#1\\\\end{aligned}\\\\right.',
  '\\\\parallel': '\\\\mathrel{//}',
  '\\\\nparallel': '\\\\mathrel{\\\\not//}',
  '\\\\backsim': '\\\\backsim',
  '\\\\widearc': '\\\\overset{\\\\frown}{#1}',
  '\\\\wideOarc': '\\\\overset{\\\\frown}{#1}',
  '\\\\arc': '\\\\overset{\\\\frown}{#1}',
  '\\\\R': '\\\\mathbb{R}',
  '\\\\N': '\\\\mathbb{N}',
  '\\\\Z': '\\\\mathbb{Z}',
  '\\\\Q': '\\\\mathbb{Q}',
  '\\\\C': '\\\\mathbb{C}',
  '\\\\duong': '\\\\mathbb{R}^+',
  '\\\\am': '\\\\mathbb{R}^-',
  '\\\\circT': '\\\\textcircled{Đ}',
  '\\\\circF': '\\\\textcircled{S}',
  '\\\\circEX': '\\\\textcircled{#1}',
  '\\\\squareEX': '\\\\boxed{#1}',
  '\\\\dapsoSA': '\\\\boxed{#1}',
  '\\\\dangersign': '\\\\triangle\\\\!\\\\!\\\\!\\\\text{!}',
  '\\\\tg': '\\\\tan',
  '\\\\cotg': '\\\\cot',
  '\\\\arctg': '\\\\arctan',
  '\\\\arccotg': '\\\\operatorname{arccot}',
  '\\\\sh': '\\\\sinh',
  '\\\\ch': '\\\\cosh',
  '\\\\th': '\\\\tanh',
  '\\\\limx': '\\\\lim_{x \\\\to #1}',
  '\\\\dx': '\\\\,\\\\mathrm{d}x',
  '\\\\dt': '\\\\,\\\\mathrm{d}t',
  '\\\\du': '\\\\,\\\\mathrm{d}u',
  '\\\\dy': '\\\\,\\\\mathrm{d}y',
};

const BARE_MATH_COMMANDS = [
  'infty',
  'Rightarrow',
  'Leftrightarrow',
  'leftarrow',
  'rightarrow',
  'forall',
  'exists',
  'emptyset',
  'varnothing',
  'subset',
  'subseteq',
  'supset',
  'neq',
  'leq',
  'geq',
  'approx',
  'equiv',
  'times',
  'cdot',
  'pm',
  'mp',
  'alpha',
  'beta',
  'gamma',
  'delta',
  'Delta',
  'theta',
  'lambda',
  'omega',
  'Omega',
  'varphi',
];

export function mergeKatexMacros(
  customMacros?: Record<string, string> | CustomMacroEntry[]
): Record<string, string> {
  const merged: Record<string, string> = { ...THEME_KATEX_MACROS };
  if (!customMacros) return merged;
  if (Array.isArray(customMacros)) {
    for (const item of customMacros) {
      if (item.isActive === false) continue;
      const key = item.name.startsWith('\\\\') ? item.name : '\\\\' + item.name;
      merged[key] = item.expansion;
    }
    return merged;
  }
  for (const [k, v] of Object.entries(customMacros)) {
    const key = k.startsWith('\\\\') ? k : '\\\\' + k;
    merged[key] = v;
  }
  return merged;
}

export function sanitizeMathExpression(expr: string): string {
  let out = expr;

  // Strip optional width parameters like \\widearc[0.85em]{AB}, \\wideOarc[0.7em]{AB}, \\widehat[0.9em]{ABC}
  out = out.replace(/\\\\(widearc|wideOarc|widehat|widetilde)\\s*\\[[^\\]]*\\]/g, '\\\\$1');

  // Normalize Vietnamese decimal braces: 1{,}27 -> 1,27
  out = out.replace(/\\{\\s*,\\s*\\}/g, ',');

  // Normalize LaTeX quotes
  out = out.replace(/\\\\lq\\\\lq/g, '“').replace(/\\\\rq\\\\rq/g, '”');

  // Normalize \\heva / \\hoac inner \\\\ alignment if user omits &
  out = out.replace(/\\\\(heva|hoac)\\s*\\{([\\s\\S]*?)\\}/g, (_m, cmd: string, body: string) => {
    const cleanedBody = body.replace(/\\r?\\n/g, ' ').trim();
    return '\\\\' + cmd + '{' + cleanedBody + '}';
  });

  // Repair stripped backslashes on high-risk math tokens (e.g. (-infty; -1) -> (-\\infty; -1))
  for (const cmd of BARE_MATH_COMMANDS) {
    const re = new RegExp('(?<![\\\\\\\\a-zA-Z])' + cmd + '(?![a-zA-Z])', 'g');
    out = out.replace(re, '\\\\' + cmd);
  }

  // Repair double-escaped common spacing artifacts
  out = out.replace(/\\\\left\\s*\\\\\\[/g, '\\\\left[').replace(/\\\\right\\s*\\\\\\]/g, '\\\\right]');

  return out.trim();
}

export function sanitizeProseLatex(text: string): string {
  let out = text;
  out = out.replace(/\\\\lq\\\\lq/g, '“').replace(/\\\\rq\\\\rq/g, '”');
  out = out.replace(/\\x60\\x60/g, '“').replace(/''/g, '”');
  out = out.replace(/\\\\dangersign(?![a-zA-Z])/g, '⚠️');
  out = out.replace(/\\\\circT(?![a-zA-Z])/g, 'Ⓓ');
  out = out.replace(/\\\\circF(?![a-zA-Z])/g, 'Ⓢ');
  out = out.replace(/\\\\circEX\\{([^}]+)\\}/g, '($1)');
  out = out.replace(/\\\\squareEX\\{([^}]+)\\}/g, '[$1]');
  out = out.replace(/\\\\dapsoSA\\{([^}]+)\\}/g, 'Đáp số: $1');
  out = out.replace(/\\\\fbox\\{([^}]+)\\}/g, '<span class="al-fbox">$1</span>');
  out = out.replace(/\\\\textbf\\{([^}]+)\\}/g, '<strong>$1</strong>');
  out = out.replace(/\\\\textit\\{([^}]+)\\}/g, '<em>$1</em>');
  out = out.replace(/\\\\underline\\{([^}]+)\\}/g, '<span class="underline decoration-[#E6C24A]">$1</span>');
  out = out.replace(/\\\\emph\\{([^}]+)\\}/g, '<em>$1</em>');
  out = out.replace(/\\\\newline(?![a-zA-Z])/g, '\\n');
  out = out.replace(/\\\\par(?![a-zA-Z])/g, '\\n');
  return out;
}

export function sanitizeAureliaSvg(svg: string): string {
  return svg
    .replace(/<script[\\s\\S]*?<\\/script>/gi, '')
    .replace(/\\son[a-z]+\\s*=\\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/javascript:/gi, '');
}

export function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
`
);

// ============================================================================
// 2. CASIOVN.STY KEYCAP RENDERER (50+ KEYS + \key{...})
// ============================================================================
writeFile(
    'src/modules/latex-engine/casiovn.ts',
    `export interface CasioKeySpec {
  label: string;
  tone: 'dark' | 'shift' | 'alpha' | 'accent' | 'nav' | 'num';
  aria: string;
}

export const CASIO_COMMAND_MAP: Record<string, CasioKeySpec> = {
  onk: { label: 'ON', tone: 'dark', aria: 'ON' },
  ack: { label: 'AC', tone: 'accent', aria: 'AC' },
  delk: { label: 'DEL', tone: 'accent', aria: 'DEL' },
  shiftk: { label: 'SHIFT', tone: 'shift', aria: 'SHIFT' },
  alphak: { label: 'ALPHA', tone: 'alpha', aria: 'ALPHA' },
  menuk: { label: 'MENU', tone: 'dark', aria: 'MENU' },
  modek: { label: 'MODE', tone: 'dark', aria: 'MODE' },
  setupk: { label: 'SETUP', tone: 'dark', aria: 'SETUP' },
  calck: { label: 'CALC', tone: 'dark', aria: 'CALC' },
  engk: { label: 'ENG', tone: 'dark', aria: 'ENG' },
  optnk: { label: 'OPTN', tone: 'dark', aria: 'OPTN' },
  stok: { label: 'STO', tone: 'dark', aria: 'STO' },
  rclk: { label: 'RCL', tone: 'dark', aria: 'RCL' },
  convertk: { label: 'S⇔D', tone: 'dark', aria: 'S to D' },
  morerememberk: { label: 'M+', tone: 'dark', aria: 'M+' },
  ansk: { label: 'Ans', tone: 'num', aria: 'Ans' },
  abovek: { label: '▲', tone: 'nav', aria: 'Up' },
  belowk: { label: '▼', tone: 'nav', aria: 'Down' },
  leftk: { label: '◀', tone: 'nav', aria: 'Left' },
  rightk: { label: '▶', tone: 'nav', aria: 'Right' },
  intk: { label: '∫□', tone: 'dark', aria: 'Integral' },
  vark: { label: 'x', tone: 'dark', aria: 'Variable x' },
  dfrack: { label: '□/□', tone: 'dark', aria: 'Fraction' },
  sqrtk: { label: '√□', tone: 'dark', aria: 'Square root' },
  exp2k: { label: 'x²', tone: 'dark', aria: 'Square' },
  expk: { label: 'x^□', tone: 'dark', aria: 'Power' },
  inversek: { label: 'x⁻¹', tone: 'dark', aria: 'Inverse' },
  logk: { label: 'log□', tone: 'dark', aria: 'Log base' },
  log10k: { label: 'log', tone: 'dark', aria: 'Log 10' },
  lnk: { label: 'ln', tone: 'dark', aria: 'Natural log' },
  sink: { label: 'sin', tone: 'dark', aria: 'sin' },
  cosk: { label: 'cos', tone: 'dark', aria: 'cos' },
  tank: { label: 'tan', tone: 'dark', aria: 'tan' },
  circk: { label: '° ′ ″', tone: 'dark', aria: 'DMS' },
  signk: { label: '(−)', tone: 'dark', aria: 'Negative sign' },
  openk: { label: '(', tone: 'dark', aria: 'Open parenthesis' },
  closek: { label: ')', tone: 'dark', aria: 'Close parenthesis' },
  mul10expk: { label: '×10ˣ', tone: 'num', aria: 'Times 10 to the x' },
  addk: { label: '+', tone: 'num', aria: 'Plus' },
  subk: { label: '−', tone: 'num', aria: 'Minus' },
  mulk: { label: '×', tone: 'num', aria: 'Multiply' },
  divk: { label: '÷', tone: 'num', aria: 'Divide' },
  equalk: { label: '=', tone: 'accent', aria: 'Equals' },
  dotk: { label: '.', tone: 'num', aria: 'Decimal point' },
  zerok: { label: '0', tone: 'num', aria: '0' },
  onek: { label: '1', tone: 'num', aria: '1' },
  twok: { label: '2', tone: 'num', aria: '2' },
  threek: { label: '3', tone: 'num', aria: '3' },
  fourk: { label: '4', tone: 'num', aria: '4' },
  fivek: { label: '5', tone: 'num', aria: '5' },
  sixk: { label: '6', tone: 'num', aria: '6' },
  sevenk: { label: '7', tone: 'num', aria: '7' },
  eightk: { label: '8', tone: 'num', aria: '8' },
  ninek: { label: '9', tone: 'num', aria: '9' },
  absk: { label: 'Abs', tone: 'dark', aria: 'Abs' },
  factk: { label: 'x!', tone: 'dark', aria: 'Factorial' },
  hypk: { label: 'hyp', tone: 'dark', aria: 'Hyperbolic' },
};

const GENERIC_KEYMAP: Record<string, CasioKeySpec> = {
  SHIFT: CASIO_COMMAND_MAP.shiftk,
  ALPHA: CASIO_COMMAND_MAP.alphak,
  MENU: CASIO_COMMAND_MAP.menuk,
  MODE: CASIO_COMMAND_MAP.modek,
  OPTN: CASIO_COMMAND_MAP.optnk,
  CALC: CASIO_COMMAND_MAP.calck,
  AC: CASIO_COMMAND_MAP.ack,
  DEL: CASIO_COMMAND_MAP.delk,
  ON: CASIO_COMMAND_MAP.onk,
  STO: CASIO_COMMAND_MAP.stok,
  RCL: CASIO_COMMAND_MAP.rclk,
  ENG: CASIO_COMMAND_MAP.engk,
  'S<=>D': CASIO_COMMAND_MAP.convertk,
  SD: CASIO_COMMAND_MAP.convertk,
  'M+': CASIO_COMMAND_MAP.morerememberk,
  Ans: CASIO_COMMAND_MAP.ansk,
  ANS: CASIO_COMMAND_MAP.ansk,
  UP: CASIO_COMMAND_MAP.abovek,
  DOWN: CASIO_COMMAND_MAP.belowk,
  LEFT: CASIO_COMMAND_MAP.leftk,
  RIGHT: CASIO_COMMAND_MAP.rightk,
  '=': CASIO_COMMAND_MAP.equalk,
};

function renderKeycapHtml(spec: CasioKeySpec): string {
  const safeLabel = spec.label
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const safeAria = spec.aria.replace(/"/g, '&quot;');
  return '<kbd class="al-casio-key al-casio-' + spec.tone + '" aria-label="Casio ' + safeAria + '">' + safeLabel + '</kbd>';
}

export function renderCasioKeycaps(input: string): string {
  let out = input;

  // Generic \\key{...}
  out = out.replace(/\\\\key\\{([^}]+)\\}/g, (_m, rawKey: string) => {
    const trimmed = rawKey.trim();
    const mapped = GENERIC_KEYMAP[trimmed] ?? GENERIC_KEYMAP[trimmed.toUpperCase()];
    if (mapped) return renderKeycapHtml(mapped);
    const isDigit = /^[0-9.+\\-×÷]$/.test(trimmed);
    return renderKeycapHtml({
      label: trimmed,
      tone: isDigit ? 'num' : 'dark',
      aria: trimmed,
    });
  });

  // All 50+ named commands (sort longest first to avoid prefix collision e.g. log10k vs logk)
  const cmdNames = Object.keys(CASIO_COMMAND_MAP).sort((a, b) => b.length - a.length);
  const cmdRegex = new RegExp('\\\\\\\\(' + cmdNames.join('|') + ')(?![a-zA-Z0-9])', 'g');
  out = out.replace(cmdRegex, (_m, name: string) => {
    const spec = CASIO_COMMAND_MAP[name];
    return spec ? renderKeycapHtml(spec) : _m;
  });

  return out;
}
`
);

// ============================================================================
// 3. EX_TEST V3.1 + THEME.TEX + DPS MACRO (7 FORMATS, ID6, QR KEYS, 20+ BOXES)
// ============================================================================
writeFile(
    'src/modules/latex-engine/ex-test-v3.ts',
    `import type { CognitiveLevel } from './types';

export type ExTestV3Format =
  | 'choice'
  | 'choice_underline'
  | 'choiceN'
  | 'choiceTF'
  | 'shortans'
  | 'match'
  | 'chc_group'
  | 'essay';

export interface Id6Metadata {
  raw: string;
  grade: string;
  subject: string;
  chapter: string;
  levelCode: string;
  cognitiveLevel: CognitiveLevel;
  lesson: string;
  form: string;
}

export interface ExTestOptionItem {
  text: string;
  isTrue: boolean;
  locked: boolean;
}

export interface ExTestMatchPair {
  leftIndex: number;
  leftText: string;
  rightText: string;
}

export interface ExTestSubQuestion {
  format: ExTestV3Format;
  stem: string;
  options: ExTestOptionItem[];
  shortAnswers: string[];
  matchPairs: ExTestMatchPair[];
  solution: string;
  dapso?: string;
}

export interface ExTestV3Question {
  env: 'ex' | 'bt';
  format: ExTestV3Format;
  lockedQuestion: boolean;
  id6: Id6Metadata | null;
  optnFlags: Record<string, string>;
  columns: number;
  stem: string;
  options: ExTestOptionItem[];
  shortAnswers: string[];
  matchPairs: ExTestMatchPair[];
  subQuestions: ExTestSubQuestion[];
  solution: string;
  dapso?: string;
  rawTex: string;
}

export interface QrKeyExports {
  unT: string;
  tnMaker: string;
  qm2025: string;
}

export interface ThemeBoxMeta {
  env: string;
  title: string;
  accent: 'gold' | 'cyan' | 'emerald' | 'amber' | 'rose' | 'slate';
}

export const THEME_BOX_REGISTRY: Record<string, ThemeBoxMeta> = {
  vd: { env: 'vd', title: 'Ví dụ', accent: 'gold' },
  vidu: { env: 'vidu', title: 'Ví dụ', accent: 'gold' },
  dn: { env: 'dn', title: 'Định nghĩa', accent: 'cyan' },
  kn: { env: 'kn', title: 'Khái niệm', accent: 'cyan' },
  dl: { env: 'dl', title: 'Định lí', accent: 'gold' },
  hq: { env: 'hq', title: 'Hệ quả', accent: 'emerald' },
  tc: { env: 'tc', title: 'Tính chất', accent: 'emerald' },
  cg: { env: 'cg', title: 'Chú giải', accent: 'slate' },
  cgds: { env: 'cgds', title: 'Chú giải Đúng/Sai', accent: 'slate' },
  baitoan: { env: 'baitoan', title: 'Bài toán', accent: 'gold' },
  btvn: { env: 'btvn', title: 'Bài tập về nhà', accent: 'amber' },
  dang: { env: 'dang', title: 'Dạng toán', accent: 'gold' },
  luuy: { env: 'luuy', title: 'Lưu ý', accent: 'rose' },
  chuy: { env: 'chuy', title: 'Chú ý', accent: 'amber' },
  ghichu: { env: 'ghichu', title: 'Ghi chú', accent: 'slate' },
  box1: { env: 'box1', title: 'Hộp kiến thức 1', accent: 'gold' },
  box2: { env: 'box2', title: 'Hộp kiến thức 2', accent: 'cyan' },
  box3: { env: 'box3', title: 'Hộp kiến thức 3', accent: 'emerald' },
  box4: { env: 'box4', title: 'Hộp kiến thức 4', accent: 'amber' },
  box5: { env: 'box5', title: 'Hộp kiến thức 5', accent: 'rose' },
  box6: { env: 'box6', title: 'Hộp kiến thức 6', accent: 'slate' },
  box7: { env: 'box7', title: 'Hộp kiến thức 7', accent: 'gold' },
  shapes1: { env: 'shapes1', title: 'Khung nổi bật 1', accent: 'gold' },
  shapes2: { env: 'shapes2', title: 'Khung nổi bật 2', accent: 'cyan' },
  leftnote: { env: 'leftnote', title: 'Ghi chú lề', accent: 'slate' },
  GV: { env: 'GV', title: 'Ghi chú Giáo viên', accent: 'rose' },
  HS: { env: 'HS', title: 'Ghi chú Học sinh', accent: 'emerald' },
  LOPKHA: { env: 'LOPKHA', title: 'Nâng cao / Lớp khá', accent: 'amber' },
};

const ID6_REGEX = /\\b([0-9])([DHCTK])([0-9A-Z])([YBKGTNHVC])([0-9A-Z])-([0-9A-Z])\\b/;

export function parseId6Code(rawTex: string): Id6Metadata | null {
  const m = rawTex.match(ID6_REGEX);
  if (!m) return null;
  const levelCode = m[4];
  let cognitiveLevel: CognitiveLevel = 'TH';
  if (levelCode === 'Y' || levelCode === 'N') cognitiveLevel = 'NB';
  else if (levelCode === 'B' || levelCode === 'H') cognitiveLevel = 'TH';
  else if (levelCode === 'K' || levelCode === 'V') cognitiveLevel = 'VD';
  else if (levelCode === 'G' || levelCode === 'C' || levelCode === 'T') cognitiveLevel = 'VDC';

  return {
    raw: m[0],
    grade: m[1],
    subject: m[2],
    chapter: m[3],
    levelCode,
    cognitiveLevel,
    lesson: m[5],
    form: m[6],
  };
}

export function normalizeShortAnswer(raw: string): string {
  return raw
    .trim()
    .replace(/^\\$|\\$$/g, '')
    .replace(/\\{\\s*,\\s*\\}/g, ',')
    .replace(/\\s+/g, '')
    .trim();
}

function readOptionalBracket(text: string, start: number): { value: string | null; end: number } {
  let i = start;
  while (i < text.length && /\\s/.test(text[i])) i += 1;
  if (text[i] !== '[') return { value: null, end: i };
  let depth = 0;
  const begin = i + 1;
  while (i < text.length) {
    if (text[i] === '\\\\') {
      i += 2;
      continue;
    }
    if (text[i] === '[') depth += 1;
    else if (text[i] === ']') {
      depth -= 1;
      if (depth === 0) return { value: text.slice(begin, i), end: i + 1 };
    }
    i += 1;
  }
  return { value: null, end: start };
}

export function readBalancedArgs(
  text: string,
  start: number,
  maxArgs: number
): { opt: string | null; args: string[]; end: number } {
  const optRes = readOptionalBracket(text, start);
  let cursor = optRes.end;
  const args: string[] = [];

  for (let k = 0; k < maxArgs; k += 1) {
    while (cursor < text.length && /\\s/.test(text[cursor])) cursor += 1;
    if (text[cursor] !== '{') break;
    let depth = 0;
    const contentStart = cursor + 1;
    let i = cursor;
    while (i < text.length) {
      if (text[i] === '\\\\') {
        i += 2;
        continue;
      }
      if (text[i] === '{') depth += 1;
      else if (text[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          args.push(text.slice(contentStart, i));
          cursor = i + 1;
          break;
        }
      }
      i += 1;
    }
  }

  return { opt: optRes.value, args, end: cursor };
}

function cleanOption(raw: string): ExTestOptionItem {
  const locked = /##/.test(raw);
  const isTrue = /\\\\True(?![a-zA-Z])/.test(raw);
  const text = raw
    .replace(/##/g, '')
    .replace(/\\\\True(?![a-zA-Z])\\s*/g, '')
    .trim();
  return { text, isTrue, locked };
}

function parseOptnFlags(text: string): Record<string, string> {
  const flags: Record<string, string> = {};
  const m = text.match(/\\\\OPTN\\{([^}]+)\\}/);
  if (!m) return flags;
  for (const pair of m[1].split(',')) {
    const [k, v] = pair.split('=').map((s) => s.trim());
    if (k && v !== undefined) flags[k] = v;
  }
  return flags;
}

function parseSingleQuestionBody(bodyRaw: string): Omit<ExTestV3Question, 'env' | 'lockedQuestion' | 'id6' | 'rawTex'> {
  const optnFlags = parseOptnFlags(bodyRaw);
  let working = bodyRaw.replace(/\\\\OPTN\\{[^}]+\\}/g, '').trim();

  // Extract \\loigiai{...}
  let solution = '';
  const lgMatch = /\\\\loigiai(?![a-zA-Z])/.exec(working);
  if (lgMatch) {
    const res = readBalancedArgs(working, lgMatch.index + 8, 1);
    solution = (res.args[0] ?? '').trim();
    working = (working.slice(0, lgMatch.index) + working.slice(res.end)).trim();
  }

  // Extract \\dapso[...]{...}
  let dapso: string | undefined;
  const dsMatch = /\\\\dapso(?![a-zA-Z])/.exec(working);
  if (dsMatch) {
    const res = readBalancedArgs(working, dsMatch.index + 6, 1);
    dapso = (res.args[0] ?? '').trim();
    working = (working.slice(0, dsMatch.index) + working.slice(res.end)).trim();
  }

  // Check nested {chc}
  const chcRegex = /\\\\begin\\{chc\\}([\\s\\S]*?)\\\\end\\{chc\\}/g;
  const chcMatches = Array.from(working.matchAll(chcRegex));
  if (chcMatches.length > 0) {
    const stem = working
      .replace(/\\\\sochc\\{[^}]*\\}/g, '')
      .replace(chcRegex, '')
      .trim();
    const subQuestions: ExTestSubQuestion[] = chcMatches.map((cm) => {
      const sub = parseSingleQuestionBody(cm[1]);
      return {
        format: sub.format,
        stem: sub.stem,
        options: sub.options,
        shortAnswers: sub.shortAnswers,
        matchPairs: sub.matchPairs,
        solution: sub.solution,
        dapso: sub.dapso,
      };
    });
    return {
      format: 'chc_group',
      optnFlags,
      columns: 1,
      stem,
      options: [],
      shortAnswers: [],
      matchPairs: [],
      subQuestions,
      solution,
      dapso,
    };
  }

  // Check \\match + \\with
  const matchCmd = /\\\\match(?![a-zA-Z])/.exec(working);
  if (matchCmd) {
    const stem = working.slice(0, matchCmd.index).trim();
    const rest = working.slice(matchCmd.index);
    const leftItems: string[] = [];
    const rightItems: string[] = [];
    const withIdx = rest.search(/\\\\with(?![a-zA-Z])/);
    const leftPart = withIdx >= 0 ? rest.slice(0, withIdx) : rest;
    const rightPart = withIdx >= 0 ? rest.slice(withIdx) : '';

    const leftRes = readBalancedArgs(leftPart, 6, 10);
    leftItems.push(...leftRes.args.map((s) => s.trim()));
    if (rightPart) {
      const rightRes = readBalancedArgs(rightPart, 5, 10);
      rightItems.push(...rightRes.args.map((s) => s.trim()));
    }

    const matchPairs: ExTestMatchPair[] = leftItems.map((l, idx) => ({
      leftIndex: idx + 1,
      leftText: l,
      rightText: rightItems[idx] ?? '',
    }));

    return {
      format: 'match',
      optnFlags,
      columns: 2,
      stem,
      options: [],
      shortAnswers: [],
      matchPairs,
      subQuestions: [],
      solution,
      dapso,
    };
  }

  // Check \\choiceTF / \\choiceTFt / \\choiceTFn
  const tfCmd = /\\\\(choiceTFt|choiceTFn|choiceTF)(?![a-zA-Z])/.exec(working);
  if (tfCmd) {
    const stem = working.slice(0, tfCmd.index).trim();
    const res = readBalancedArgs(working, tfCmd.index + tfCmd[0].length, 8);
    const cols = res.opt && /^[124]/.test(res.opt) ? Number(res.opt[0]) : 1;
    return {
      format: 'choiceTF',
      optnFlags,
      columns: cols,
      stem,
      options: res.args.map(cleanOption),
      shortAnswers: [],
      matchPairs: [],
      subQuestions: [],
      solution,
      dapso,
    };
  }

  // Check \\choiceN (multi-select 1) 2) 3))
  const cnCmd = /\\\\choiceN(?![a-zA-Z])/.exec(working);
  if (cnCmd) {
    const stem = working.slice(0, cnCmd.index).trim();
    const res = readBalancedArgs(working, cnCmd.index + cnCmd[0].length, 8);
    const cols = res.opt && /^[124]$/.test(res.opt) ? Number(res.opt) : 2;
    return {
      format: 'choiceN',
      optnFlags,
      columns: cols,
      stem,
      options: res.args.map(cleanOption),
      shortAnswers: [],
      matchPairs: [],
      subQuestions: [],
      solution,
      dapso,
    };
  }

  // Check \\choice / \\motcot / \\haicot / \\boncot
  const mcCmd = /\\\\(choice|motcot|haicot|boncot)(?![a-zA-Z])/.exec(working);
  if (mcCmd) {
    const res = readBalancedArgs(working, mcCmd.index + mcCmd[0].length, 6);
    if (mcCmd[1] === 'choice' && res.args.length === 1) {
      // English single underline \\choice{phrase}
      const underlined = working.replace(
        /\\\\choice\\{([^}]+)\\}/g,
        '<span class="underline decoration-[#E6C24A] font-semibold">$1</span>'
      );
      return {
        format: 'choice_underline',
        optnFlags,
        columns: 1,
        stem: underlined,
        options: [{ text: res.args[0].trim(), isTrue: true, locked: false }],
        shortAnswers: [],
        matchPairs: [],
        subQuestions: [],
        solution,
        dapso,
      };
    }
    const stem = working.slice(0, mcCmd.index).trim();
    let cols = 2;
    if (mcCmd[1] === 'motcot' || res.opt === '1') cols = 1;
    else if (mcCmd[1] === 'haicot' || res.opt === '2') cols = 2;
    else if (mcCmd[1] === 'boncot' || res.opt === '4') cols = 4;

    return {
      format: 'choice',
      optnFlags,
      columns: cols,
      stem,
      options: res.args.map(cleanOption),
      shortAnswers: [],
      matchPairs: [],
      subQuestions: [],
      solution,
      dapso,
    };
  }

  // Check \\shortans or \\SA (including multiple inside listEX)
  const saMatches = Array.from(working.matchAll(/\\\\(shortans|SA)(?![a-zA-Z])/g));
  if (saMatches.length > 0) {
    const shortAnswers: string[] = [];
    let cleanedStem = working;
    for (let idx = saMatches.length - 1; idx >= 0; idx -= 1) {
      const m = saMatches[idx];
      const pos = m.index ?? 0;
      const res = readBalancedArgs(cleanedStem, pos + m[0].length, 1);
      if (res.args[0] !== undefined) {
        shortAnswers.unshift(normalizeShortAnswer(res.args[0]));
      }
      cleanedStem = (cleanedStem.slice(0, pos) + cleanedStem.slice(res.end)).trim();
    }
    return {
      format: 'shortans',
      optnFlags,
      columns: 1,
      stem: cleanedStem,
      options: [],
      shortAnswers,
      matchPairs: [],
      subQuestions: [],
      solution,
      dapso,
    };
  }

  return {
    format: 'essay',
    optnFlags,
    columns: 1,
    stem: working,
    options: [],
    shortAnswers: [],
    matchPairs: [],
    subQuestions: [],
    solution,
    dapso,
  };
}

export function parseExTestV3Document(rawTex: string): ExTestV3Question[] {
  const results: ExTestV3Question[] = [];
  const blockRegex = /\\\\begin\\{(ex|bt)\\}([\\s\\S]*?)\\\\end\\{\\1\\}/g;
  let m: RegExpExecArray | null = blockRegex.exec(rawTex);

  while (m !== null) {
    const env = m[1] as 'ex' | 'bt';
    const fullBlock = m[0];
    let inner = m[2];
    const id6 = parseId6Code(fullBlock);
    const lockedQuestion = /^\\s*(?:%[^\\n]*\\n\\s*)*##/.test(inner) || /\\\\begin\\{(?:ex|bt)\\}\\[[^\\]]*##/.test(fullBlock);

    inner = inner.replace(/^\\s*%\\s*\\[[^\\]]+\\]/, '');
    // Strip % comments after extracting ID6
    inner = inner
      .split(/\\r?\\n/)
      .map((line) => line.replace(/(?<!\\\\)%.*$/, ''))
      .join('\\n')
      .trim();

    if (inner.startsWith('[')) {
      const opt = readOptionalBracket(inner, 0);
      inner = inner.slice(opt.end).trim();
    }
    inner = inner.replace(/^##\\s*/, '');

    const parsed = parseSingleQuestionBody(inner);
    results.push({
      env,
      lockedQuestion,
      id6,
      rawTex: fullBlock,
      ...parsed,
    });

    m = blockRegex.exec(rawTex);
  }

  return results;
}

export function generateQrKeys(questions: ExTestV3Question[], examCode = '101'): QrKeyExports {
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const p1: string[] = [];
  const p2: string[] = [];
  const p3: string[] = [];

  for (const q of questions) {
    if (q.format === 'choice') {
      const idx = q.options.findIndex((o) => o.isTrue);
      p1.push(idx >= 0 ? (letters[idx] ?? 'A') : 'A');
    } else if (q.format === 'choiceN') {
      const idxs = q.options
        .map((o, i) => (o.isTrue ? String(i + 1) : ''))
        .filter(Boolean)
        .join('');
      p1.push(idxs || '1');
    } else if (q.format === 'choiceTF') {
      const tf = q.options.map((o) => (o.isTrue ? 'D' : 'S')).join('');
      p2.push(tf || 'DDDD');
    } else if (q.format === 'shortans') {
      p3.push(q.shortAnswers[0] ?? '0');
    }
  }

  const unT = 'UnT|' + examCode + '|P1:' + p1.join('') + '|P2:' + p2.join('-') + '|P3:' + p3.join(';');
  const tnMaker = examCode + '#' + p1.join('') + '#' + p2.join(',') + '#' + p3.join('|');
  const qm2025 = 'QM2025;' + examCode + ';I=' + p1.join('') + ';II=' + p2.join('/') + ';III=' + p3.join(';');

  return { unT, tnMaker, qm2025 };
}
`
);

// ============================================================================
// 4. GRAPHTABVAR.STY + EX_TEST INTERVAL / TRUCLG SVG ENGINE
// ============================================================================
writeFile(
    'src/modules/latex-engine/svg-graphtabvar.ts',
    `function fmtNum(v: number): string {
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
    parts.push('<text x="' + x1 + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + leftLabel.replace(/\\$/g, '') + '</text>');
    parts.push('<text x="' + x2 + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + rightLabel.replace(/\\$/g, '') + '</text>');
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
    parts.push('<text x="' + xm + '" y="58" text-anchor="middle" fill="#F1ECE1" font-size="12">' + leftLabel.replace(/\\$/g, '') + '</text>');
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
`
);

// ============================================================================
// 5. TKZ-TAB.STY & TABVAR SVG RENDERER
// ============================================================================
writeFile(
    'src/modules/latex-engine/svg-tkz-tab.ts',
    `function cleanCellMath(s: string): string {
  return s
    .trim()
    .replace(/^\\$|\\$$/g, '')
    .replace(/\\\\infty/g, '∞')
    .replace(/\\\\pi/g, 'π')
    .replace(/\\\\sqrt\\{([^}]+)\\}/g, '√$1')
    .replace(/\\\\dfrac\\{([^}]+)\\}\\{([^}]+)\\}/g, '$1/$2')
    .replace(/\\\\frac\\{([^}]+)\\}\\{([^}]+)\\}/g, '$1/$2')
    .replace(/\\\\cdot/g, '·')
    .replace(/\\\\times/g, '×')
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
  const initMatch = source.match(/\\\\tkzTabInit(?:\\[[^\\]]*\\])?\\{([^}]+)\\}\\{([^}]+)\\}/);
  if (!initMatch) return '';

  const rowDefs = splitTopLevelCommas(initMatch[1]).map((entry) => {
    const [lbl, hStr] = entry.split('/');
    return {
      label: cleanCellMath(lbl ?? ''),
      height: Math.max(0.6, Number(hStr) || 1),
    };
  });
  const xMarks = splitTopLevelCommas(initMatch[2]).map(cleanCellMath);

  const lineMatches = Array.from(source.matchAll(/\\\\tkzTabLine\\{([\\s\\S]*?)\\}/g)).map((m) =>
    splitTopLevelCommas(m[1])
  );
  const varMatches = Array.from(source.matchAll(/\\\\tkzTabVar\\{([\\s\\S]*?)\\}/g)).map((m) =>
    splitTopLevelCommas(m[1])
  );
  const imaMatches = Array.from(
    source.matchAll(/\\\\tkzTab(?:Ima|ImaFrom|Val|Tan|Slope)(?:\\[[^\\]]*\\])?\\{([^}]*)\\}\\{([^}]*)\\}\\{([^}]*)\\}\\{([^}]*)\\}/g)
  );
  const horizLineMatch = source.match(/\\\\draw\\[[^\\]]*\\][\\s\\S]*?node\\s*(?:\\[[^\\]]*\\])?\\{\\s*\\$?([^$}]*y\\s*=[^$}]*)\\$?\\s*\\}/);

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

      // Intermediate values \\tkzTabIma / \\tkzTabVal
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
    .split(/\\\\\\\\/)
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
      const discontM = raw.match(/\\\\discont(?:\\[[^\\]]*\\])?\\{([^}]*)\\}\\{([^}]*)\\}\\{([^}]*)\\}/);
      let label = raw
        .replace(/\\\\niveau\\{[^}]*\\}\\{[^}]*\\}/g, '')
        .replace(/\\\\TV(?:center|stretch)\\{([^}]*)\\}/g, '$1')
        .replace(/\\\\croit(?![a-zA-Z])/g, '↗')
        .replace(/\\\\decroit(?![a-zA-Z])/g, '↘')
        .replace(/\\\\constante(?![a-zA-Z])/g, '→')
        .replace(/\\\\dbarre(?![a-zA-Z])/g, '‖')
        .replace(/\\\\barre\\{([^}]*)\\}/g, '|$1|');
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
`
);

// ============================================================================
// 6. PST-PLOT (ALGEBRAIC + POSTSCRIPT RPN) & BASIC TIKZPICTURE SVG PLOTTER
// ============================================================================
writeFile(
    'src/modules/latex-engine/svg-plotter.ts',
    `export function evalPostScriptRpn(expr: string, xVal: number): number {
  const stack: number[] = [];
  const tokens = expr.trim().split(/\\s+/).filter(Boolean);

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
    .replace(/\\\\x/g, 'x')
    .replace(/\\^/g, '**')
    .replace(/\\bsin\\b/g, 'Math.sin')
    .replace(/\\bcos\\b/g, 'Math.cos')
    .replace(/\\btan\\b/g, 'Math.tan')
    .replace(/\\bsqrt\\b/g, 'Math.sqrt')
    .replace(/\\babs\\b/g, 'Math.abs')
    .replace(/\\bexp\\b/g, 'Math.exp')
    .replace(/\\bln\\b/g, 'Math.log')
    .replace(/\\bpi\\b/gi, 'Math.PI')
    .replace(/(\\d)(x|t|\\()/g, '$1*$2');

  if (!/^[0-9x t+\\-*/().,Math.sincotaqrexbplgPI\\s*]+$/.test(cleaned)) {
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
  const boxMatch = source.match(/\\\\psBoxplot(?:\\[[^\\]]*\\])?\\{([^}]+)\\}/);
  if (boxMatch) {
    const vals = boxMatch[1]
      .trim()
      .split(/[\\s,]+/)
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

  const bbox = source.match(/\\\\begin\\{(?:pspicture|psgraph)\\}(?:\\[[^\\]]*\\])?\\(([-\\d.]+),([-\\d.]+)\\)\\(([-\\d.]+),([-\\d.]+)\\)/);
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

  // \\psplot[opts]{x1}{x2}{expr}
  const psPlotRe = /\\\\psplot(?:\\[([^\\]]*)\\])?\\{([^}]+)\\}\\{([^}]+)\\}\\{([^}]+)\\}/g;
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

  // \\parametricplot[opts]{t1}{t2}{xExpr | yExpr}
  const paramRe = /\\\\parametricplot(?:\\[([^\\]]*)\\])?\\{([^}]+)\\}\\{([^}]+)\\}\\{([^}]+)\\}/g;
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

  // \\psline(x1,y1)(x2,y2)
  const lineRe = /\\\\psline(?:\\[[^\\]]*\\])?\\(([-\\d.]+),([-\\d.]+)\\)\\(([-\\d.]+),([-\\d.]+)\\)/g;
  for (const m of source.matchAll(lineRe)) {
    parts.push(
      '<line x1="' + mapX(Number(m[1])).toFixed(1) +
        '" y1="' + mapY(Number(m[2])).toFixed(1) +
        '" x2="' + mapX(Number(m[3])).toFixed(1) +
        '" y2="' + mapY(Number(m[4])).toFixed(1) +
        '" stroke="#38BDF8" stroke-width="1.6" />'
    );
  }

  // TikZ \\draw ... plot[domain=a:b] (\\x, {expr})
  const tikzPlotRe = /\\\\draw(?:\\[([^\\]]*)\\])?[\\s\\S]*?plot\\s*(?:\\[([^\\]]*)\\])?\\s*\\(\\s*\\\\x\\s*,\\s*\\{([^}]+)\\}\\s*\\)/g;
  for (const m of source.matchAll(tikzPlotRe)) {
    const domStr = ((m[1] ?? '') + ',' + (m[2] ?? '')).match(/domain\\s*=\\s*([-\\d.]+)\\s*:\\s*([-\\d.]+)/);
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

  // TikZ \\fill (x,y) circle(...)
  const fillCircleRe = /\\\\fill(?:\\[[^\\]]*\\])?\\s*\\(([-\\d.]+),([-\\d.]+)\\)\\s*circle/g;
  for (const m of source.matchAll(fillCircleRe)) {
    parts.push('<circle cx="' + mapX(Number(m[1])).toFixed(1) + '" cy="' + mapY(Number(m[2])).toFixed(1) + '" r="3.8" fill="#E6C24A" />');
  }

  // Labels \\rput(x,y){text} / \\uput[ang](x,y){text}
  const putRe = /\\\\(?:rput|uput)(?:\\[[^\\]]*\\])?\\(([-\\d.]+),([-\\d.]+)\\)\\{([^}]+)\\}/g;
  for (const m of source.matchAll(putRe)) {
    const txt = m[3].replace(/\\$/g, '').trim();
    parts.push('<text x="' + mapX(Number(m[1])).toFixed(1) + '" y="' + (mapY(Number(m[2])) - 6).toFixed(1) + '" fill="#F1ECE1" font-size="11">' + txt + '</text>');
  }

  parts.push('</svg>');
  return parts.join('');
}
`
);

// ============================================================================
// 7. LUADRAW 3D HYBRID BRIDGE (THREE.JS BASIC PREVIEW + COMPLEX PLACEHOLDER)
// ============================================================================
writeFile(
    'src/modules/latex-engine/luadraw-bridge.ts',
    `export type LuadrawPrimitiveType = 'cube' | 'pyramid' | 'cylinder' | 'cone' | 'sphere' | 'prism';

export interface LuadrawSceneDescriptor {
  mode: 'three_preview' | 'complex_placeholder';
  title: string;
  primitive: LuadrawPrimitiveType;
  complexReasons: string[];
  rawCode: string;
}

const COMPLEX_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: /\\bcutfacet\\b/i, label: 'cutfacet (cắt đa diện)' },
  { re: /\\bclip3d\\b/i, label: 'clip3d (cắt không gian 3D)' },
  { re: /dandelin/i, label: 'Mặt cầu Dandelin' },
  { re: /\\bintersection3d\\b|\\bintersec\\b/i, label: 'Giao tuyến mặt cong phức tạp' },
  { re: /\\bsurface\\b|\\bparametric3d\\b/i, label: 'Mặt tham số 3D bậc cao' },
];

export function analyzeLuadrawBlock(rawCode: string): LuadrawSceneDescriptor {
  const complexReasons: string[] = [];
  for (const p of COMPLEX_PATTERNS) {
    if (p.re.test(rawCode)) complexReasons.push(p.label);
  }

  let primitive: LuadrawPrimitiveType = 'cube';
  if (/sphere|ball|mặt cầu/i.test(rawCode)) primitive = 'sphere';
  else if (/cone|nón/i.test(rawCode)) primitive = 'cone';
  else if (/cylinder|trụ/i.test(rawCode)) primitive = 'cylinder';
  else if (/pyramid|chóp|tetra/i.test(rawCode)) primitive = 'pyramid';
  else if (/prism|lăng trụ/i.test(rawCode)) primitive = 'prism';

  if (complexReasons.length > 0) {
    return {
      mode: 'complex_placeholder',
      title: 'Khối 3D phức tạp (luadraw)',
      primitive,
      complexReasons,
      rawCode,
    };
  }

  return {
    mode: 'three_preview',
    title: 'Xem trước hình học 3D (Three.js)',
    primitive,
    complexReasons: [],
    rawCode,
  };
}
`
);

// ============================================================================
// 8. UNIFIED TRANSPILER (COORDINATES SANITIZER + ALL 3 GROUPS + LUADRAW)
// ============================================================================
writeFile(
    'src/modules/latex-engine/transpiler.ts',
    `import katex from 'katex';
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
  const tokenRegex = /(\\$\\$[\\s\\S]+?\\$\\$|\\\\\\[[\\s\\S]+?\\\\\\]|\\$(?:\\\\.|[^$\\\\])+?\\$|\\\\\\([\\s\\S]+?\\\\\\))/g;
  let result = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(segment);

  const renderProseChunk = (rawChunk: string): string => {
    const withCasio = renderCasioKeycaps(rawChunk);
    // Preserve our trusted kbd/span tags while escaping raw text
    const safeTokens = withCasio.split(/(<kbd class="al-casio-key[^>]*>.*?<\\/kbd>)/g);
    return safeTokens
      .map((part) => {
        if (part.startsWith('<kbd class="al-casio-key')) return part;
        const escaped = escapeHtmlText(part).replace(/\\n/g, '<br />');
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
    } else if (token.startsWith('\\\\[') && token.endsWith('\\\\]')) {
      expr = token.slice(2, -2);
      displayMode = true;
    } else if (token.startsWith('\\\\(') && token.endsWith('\\\\)')) {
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
  out = out.replace(/\\\\begin\\{(?:listEX|enumEX|enumEXV|taskEX|itemchoice)\\}(?:\\[[^\\]]*\\])?(?:\\(\\d+\\))?/g, '\\n');
  out = out.replace(/\\\\end\\{(?:listEX|enumEX|enumEXV|taskEX|itemchoice)\\}/g, '\\n');
  out = out.replace(/\\\\itemch(?![a-zA-Z])/g, '\\n• ');
  out = out.replace(/\\\\item\\*\\(\\d+\\)/g, '\\n• ');
  out = out.replace(/\\\\item!/g, '\\n★ ');
  out = out.replace(/\\\\item(?![a-zA-Z])/g, '\\n• ');
  out = out.replace(/\\\\ctham(?:true|false)(?![a-zA-Z])/g, '');
  return out;
}

export function transpileAureliaLatex(
  rawInput: string,
  customMacros?: Record<string, string> | CustomMacroEntry[]
): AureliaRenderBlock[] {
  const blocks: AureliaRenderBlock[] = [];
  let working = normalizeListEnvs(rawInput);

  // If raw contains full \\begin{ex} or \\begin{bt} questions, parse & emit structured question blocks
  if (/\\\\begin\\{(?:ex|bt)\\}/.test(working)) {
    const questions = parseExTestV3Document(working);
    if (questions.length > 0) {
      for (const q of questions) {
        blocks.push({ kind: 'ex_question', question: q });
      }
      const remainder = working.replace(/\\\\begin\\{(ex|bt)\\}[\\s\\S]*?\\\\end\\{\\1\\}/g, '').trim();
      if (!remainder) return blocks;
      working = remainder;
    }
  }

  // Extract \\immini / \\imminiL / \\impicinpar
  const imminiRe = /\\\\(imminiL|immini|impicinpar)(?![a-zA-Z])/;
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
    return '\\n' + key + '\\n';
  };

  // 1. luadraw environments
  working = working.replace(/\\\\begin\\{luadraw\\}[\\s\\S]*?\\\\end\\{luadraw\\}/g, (m) => {
    return stash({ kind: 'luadraw', scene: analyzeLuadrawBlock(m) });
  });

  // 2. tabvar environments
  working = working.replace(
    /\\\\begin\\{tabvar\\}\\{([^}]*)\\}([\\s\\S]*?)\\\\end\\{tabvar\\}/g,
    (m, colSpec: string, inner: string) => {
      const svg = renderTabvarEnvSvg(inner, colSpec);
      if (!svg) return m;
      return stash({ kind: 'svg', label: 'tabvar', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
  );

  // 3. pspicture / psgraph environments
  working = working.replace(
    /\\\\begin\\{(pspicture|psgraph)\\}[\\s\\S]*?\\\\end\\{\\1\\}/g,
    (m) => {
      const svg = renderPstPlotSvg(m);
      return stash({ kind: 'svg', label: 'pst-plot', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
  );

  // 4. tikzpicture (detect tkz-tab, trucLG, or general tikz plot)
  working = working.replace(/\\\\begin\\{tikzpicture\\}[\\s\\S]*?\\\\end\\{tikzpicture\\}/g, (m) => {
    if (/\\\\tkzTabInit/.test(m)) {
      const svg = renderTkzTabSvg(m);
      if (svg) return stash({ kind: 'svg', label: 'tkz-tab', svg: sanitizeAureliaSvg(svg), rawTex: m });
    }
    if (/\\\\trucLG/.test(m)) {
      const pts: Array<{ angleDeg: number; count: number; color: string }> = [];
      for (const pm of m.matchAll(/\\\\pointLG\\{([^}]+)\\}\\{([^}]+)\\}\\{[^}]*\\}\\{([^}]+)\\}/g)) {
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

  // 5. Standalone \\tkzTabInit blocks (outside tikzpicture)
  if (/\\\\tkzTabInit/.test(working)) {
    const svg = renderTkzTabSvg(working);
    if (svg) {
      working = working.replace(/\\\\tkzTab[A-Za-z]+(?:\\[[^\\]]*\\])?(?:\\{[^}]*\\})+/g, '');
      blocks.push({ kind: 'svg', label: 'tkz-tab', svg: sanitizeAureliaSvg(svg), rawTex: rawInput });
    }
  }

  // 6. graphtabvar commands (\\BBT*, \\DT*)
  const gtvRe = new RegExp('\\\\\\\\(' + GTV_COMMANDS.join('|') + ')(?![a-zA-Z])', 'g');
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
      label: 'graphtabvar · \\\\' + cmd,
      svg: sanitizeAureliaSvg(svg),
      rawTex: working.slice(gtvMatch.index, res.end),
    });
    working = working.slice(0, gtvMatch.index) + token + working.slice(res.end);
    gtvRe.lastIndex = gtvMatch.index + token.length;
    gtvMatch = gtvRe.exec(working);
  }

  // 7. ex_test Interval commands
  const intRe = new RegExp('\\\\\\\\(' + INTERVAL_COMMANDS.join('|') + ')(?![a-zA-Z])', 'g');
  let intMatch: RegExpExecArray | null = intRe.exec(working);
  while (intMatch !== null) {
    const cmd = intMatch[1];
    const maxArgs = cmd === 'doan' ? 4 : cmd === 'IntervalLR' ? 2 : 2;
    const res = readBalancedArgs(working, intMatch.index + intMatch[0].length, maxArgs);
    const argsForSvg = cmd === 'doan' && res.args.length >= 3 ? [res.args[1], res.args[2]] : res.args;
    const svg = renderIntervalSvg(cmd, argsForSvg);
    const token = stash({
      kind: 'svg',
      label: 'ex_test · \\\\' + cmd,
      svg: sanitizeAureliaSvg(svg),
      rawTex: working.slice(intMatch.index, res.end),
    });
    working = working.slice(0, intMatch.index) + token + working.slice(res.end);
    intRe.lastIndex = intMatch.index + token.length;
    intMatch = intRe.exec(working);
  }

  // 8. Theme.tex 20+ box environments
  const boxRe = new RegExp(
    '\\\\\\\\begin\\\\{(' + BOX_ENV_NAMES.join('|') + ')\\\\}(?:\\\\[([^\\\\]]*)\\\\])?([\\\\s\\\\S]*?)\\\\\\\\end\\\\{\\\\1\\\\}',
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
  const segments = working.split(/(@@AURELIA_BLK_\\d+@@)/g);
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
`
);

// ============================================================================
// 9. UPDATE SRC/MODULES/LATEX-ENGINE/INDEX.TS (BACKWARD-COMPATIBLE EXPORTS)
// ============================================================================
writeFile(
    'src/modules/latex-engine/index.ts',
    `export * from './types';
export * from './hash';
export * from './freeze-assets';
export * from './guardrails';
export * from './parser';
export * from './sanitizer';
export * from './casiovn';
export * from './ex-test-v3';
export * from './svg-graphtabvar';
export * from './svg-tkz-tab';
export * from './svg-plotter';
export * from './luadraw-bridge';
export * from './transpiler';
`
);

// ============================================================================
// 10. LUADRAW HYBRID 3D CARD (INTERACTIVE THREE.JS PROJECTION + DRAG/DROP)
// ============================================================================
writeFile(
    'src/components/math/LuadrawHybridCard.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { LuadrawPrimitiveType, LuadrawSceneDescriptor } from '@/modules/latex-engine/luadraw-bridge';
import { sanitizeAureliaSvg } from '@/modules/latex-engine/sanitizer';

interface Props {
  scene: LuadrawSceneDescriptor;
}

function buildPrimitiveWireframe(primitive: LuadrawPrimitiveType): {
  vertices: THREE.Vector3[];
  edges: Array<[number, number]>;
} {
  if (primitive === 'pyramid') {
    return {
      vertices: [
        new THREE.Vector3(-1, -0.8, -1),
        new THREE.Vector3(1, -0.8, -1),
        new THREE.Vector3(1, -0.8, 1),
        new THREE.Vector3(-1, -0.8, 1),
        new THREE.Vector3(0, 1.15, 0),
      ],
      edges: [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [0, 4], [1, 4], [2, 4], [3, 4],
      ],
    };
  }
  if (primitive === 'prism') {
    return {
      vertices: [
        new THREE.Vector3(-1, -0.9, -0.6),
        new THREE.Vector3(1, -0.9, -0.6),
        new THREE.Vector3(0, -0.9, 1.0),
        new THREE.Vector3(-1, 0.9, -0.6),
        new THREE.Vector3(1, 0.9, -0.6),
        new THREE.Vector3(0, 0.9, 1.0),
      ],
      edges: [
        [0, 1], [1, 2], [2, 0],
        [3, 4], [4, 5], [5, 3],
        [0, 3], [1, 4], [2, 5],
      ],
    };
  }
  if (primitive === 'cone' || primitive === 'cylinder' || primitive === 'sphere') {
    const segs = 12;
    const vertices: THREE.Vector3[] = [];
    const edges: Array<[number, number]> = [];
    if (primitive === 'cone') {
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push(new THREE.Vector3(Math.cos(a), -0.9, Math.sin(a)));
        edges.push([i, (i + 1) % segs]);
      }
      const apexIdx = vertices.length;
      vertices.push(new THREE.Vector3(0, 1.15, 0));
      for (let i = 0; i < segs; i += 3) edges.push([i, apexIdx]);
      return { vertices, edges };
    }
    if (primitive === 'cylinder') {
      for (let i = 0; i < segs; i += 1) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push(new THREE.Vector3(Math.cos(a), -0.9, Math.sin(a)));
        vertices.push(new THREE.Vector3(Math.cos(a), 0.9, Math.sin(a)));
        edges.push([i * 2, ((i + 1) % segs) * 2]);
        edges.push([i * 2 + 1, ((i + 1) % segs) * 2 + 1]);
        if (i % 3 === 0) edges.push([i * 2, i * 2 + 1]);
      }
      return { vertices, edges };
    }
    // Sphere latitude/longitude rings
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      vertices.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
      edges.push([i, (i + 1) % segs]);
    }
    const base = vertices.length;
    for (let i = 0; i < segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      vertices.push(new THREE.Vector3(Math.cos(a), Math.sin(a), 0));
      edges.push([base + i, base + ((i + 1) % segs)]);
    }
    return { vertices, edges };
  }
  // Default cube
  return {
    vertices: [
      new THREE.Vector3(-0.9, -0.9, -0.9),
      new THREE.Vector3(0.9, -0.9, -0.9),
      new THREE.Vector3(0.9, 0.9, -0.9),
      new THREE.Vector3(-0.9, 0.9, -0.9),
      new THREE.Vector3(-0.9, -0.9, 0.9),
      new THREE.Vector3(0.9, -0.9, 0.9),
      new THREE.Vector3(0.9, 0.9, 0.9),
      new THREE.Vector3(-0.9, 0.9, 0.9),
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
  };
}

export function LuadrawHybridCard({ scene }: Props) {
  const [rotY, setRotY] = useState(0.55);
  const [rotX, setRotX] = useState(0.35);
  const [droppedSvg, setDroppedSvg] = useState<string | null>(null);
  const [droppedImageUrl, setDroppedImageUrl] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);

  const projected = useMemo(() => {
    const { vertices, edges } = buildPrimitiveWireframe(scene.primitive);
    const euler = new THREE.Euler(rotX, rotY, 0, 'YXZ');
    const pts = vertices.map((v) => {
      const p = v.clone().applyEuler(euler);
      const scale = 125 / (4.2 - p.z);
      return { x: 140 + p.x * scale, y: 110 - p.y * scale, z: p.z };
    });
    return { pts, edges };
  }, [scene.primitive, rotX, rotY]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDroppedImageUrl(null);
        setDroppedSvg(sanitizeAureliaSvg(String(reader.result ?? '')));
      };
      reader.readAsText(file);
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setDroppedSvg(null);
        setDroppedImageUrl(String(reader.result ?? ''));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="my-2 rounded-xl border border-[#24324A] bg-[#0B1320]/90 p-3.5 text-[#F1ECE1]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24324A] pb-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[#E6C24A]/15 px-2 py-0.5 text-xs font-semibold text-[#E6C24A]">
            luadraw 3D
          </span>
          <span className="text-sm font-medium">{scene.title}</span>
        </div>
        <button
          type="button"
          onClick={() => setShowCode((v) => !v)}
          className="text-xs text-[#E6C24A] hover:underline"
        >
          {showCode ? 'Ẩn mã luadraw' : 'Xem mã luadraw'}
        </button>
      </div>

      {droppedSvg ? (
        <div className="mt-3 overflow-x-auto" dangerouslySetInnerHTML={{ __html: droppedSvg }} />
      ) : droppedImageUrl ? (
        <div
          className="mt-3 h-56 w-full rounded-lg border border-[#24324A] bg-[#131D2E] bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: 'url("' + droppedImageUrl + '")' }}
          role="img"
          aria-label="Ảnh luadraw đã tải lên"
        />
      ) : scene.mode === 'three_preview' ? (
        <div className="mt-3 flex flex-col items-center gap-2 sm:flex-row">
          <svg
            viewBox="0 0 280 220"
            className="w-full max-w-[280px] rounded-lg border border-[#24324A] bg-[#131D2E]"
            role="img"
            aria-label={'Hình 3D ' + scene.primitive}
          >
            {projected.edges.map(([a, b], idx) => {
              const pa = projected.pts[a];
              const pb = projected.pts[b];
              const avgZ = (pa.z + pb.z) / 2;
              return (
                <line
                  key={idx}
                  x1={pa.x.toFixed(1)}
                  y1={pa.y.toFixed(1)}
                  x2={pb.x.toFixed(1)}
                  y2={pb.y.toFixed(1)}
                  stroke={avgZ < 0 ? '#38BDF8' : '#E6C24A'}
                  strokeWidth={avgZ < 0 ? 1.2 : 2}
                  strokeDasharray={avgZ < 0 ? '4 3' : undefined}
                />
              );
            })}
          </svg>
          <div className="flex flex-col gap-2 text-xs text-[#F1ECE1]/80">
            <label className="flex flex-col gap-1">
              Xoay ngang (Y)
              <input
                type="range"
                min={-3.14}
                max={3.14}
                step={0.05}
                value={rotY}
                onChange={(e) => setRotY(Number(e.target.value))}
                className="accent-[#E6C24A]"
              />
            </label>
            <label className="flex flex-col gap-1">
              Góc nghiêng (X)
              <input
                type="range"
                min={-1.4}
                max={1.4}
                step={0.05}
                value={rotX}
                onChange={(e) => setRotX(Number(e.target.value))}
                className="accent-[#E6C24A]"
              />
            </label>
            <p className="text-[11px] text-[#94A3B8]">
              Khối cơ bản ({scene.primitive}) render tức thì 0đ qua Three.js.
            </p>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className="mt-3 rounded-lg border border-dashed border-[#E6C24A]/60 bg-[#131D2E]/80 p-4 text-center"
        >
          <p className="text-sm font-medium text-[#E6C24A]">
            Phát hiện phép dựng 3D chuyên sâu: {scene.complexReasons.join(', ')}
          </p>
          <p className="mt-1 text-xs text-[#F1ECE1]/75">
            Kéo-thả tệp ảnh <strong>.SVG</strong> hoặc <strong>.PNG</strong> đã biên dịch từ LuaLaTeX vào khung này để thay thế ngay.
          </p>
          <label className="mt-3 inline-block cursor-pointer rounded-md border border-[#E6C24A]/60 bg-[#0B1320] px-3 py-1.5 text-xs font-medium text-[#E6C24A] hover:bg-[#E6C24A]/10">
            Chọn tệp SVG / PNG
            <input
              type="file"
              accept=".svg,image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
        </div>
      )}

      {showCode && (
        <pre className="al-scrollbar mt-2 max-h-40 overflow-auto rounded bg-[#131D2E] p-2.5 text-[12px] text-[#F1ECE1]/90">
          {scene.rawCode}
        </pre>
      )}
    </div>
  );
}
`
);

// ============================================================================
// 11. UPGRADE MATHLATEXVIEW.TSX (100% BACKWARD-COMPATIBLE PROPS)
// ============================================================================
writeFile(
    'src/components/math/MathLatexView.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';
import { sanitizeSvgMarkup } from '@/modules/latex-engine/freeze-assets';
import {
  renderRichMathHtml,
  transpileAureliaLatex,
  type AureliaRenderBlock,
  type CustomMacroEntry,
} from '@/modules/latex-engine';
import { LuadrawHybridCard } from '@/components/math/LuadrawHybridCard';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  content: string;
  assets?: QuestionAssetDraft[];
  compact?: boolean;
  customMacros?: Record<string, string> | CustomMacroEntry[];
  richMode?: boolean;
}

const BOX_ACCENT_CLASS: Record<string, string> = {
  gold: 'border-[#E6C24A]/70 bg-[#131D2E]/95',
  cyan: 'border-[#38BDF8]/60 bg-[#131D2E]/95',
  emerald: 'border-emerald-400/60 bg-[#131D2E]/95',
  amber: 'border-amber-400/60 bg-[#131D2E]/95',
  rose: 'border-rose-400/60 bg-[#131D2E]/95',
  slate: 'border-slate-500/60 bg-[#131D2E]/95',
};

function RenderBlockNode({
  block,
  customMacros,
}: {
  block: AureliaRenderBlock;
  customMacros?: Record<string, string> | CustomMacroEntry[];
}) {
  if (block.kind === 'html') {
    return <div className="break-words" dangerouslySetInnerHTML={{ __html: block.html }} />;
  }

  if (block.kind === 'svg') {
    return (
      <div className="my-2 rounded-lg border border-[#24324A] bg-[#0B1320]/85 p-3">
        <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: block.svg }} />
        <div className="mt-1.5 text-[11px] font-medium text-[#1E6F8C]">{block.label}</div>
      </div>
    );
  }

  if (block.kind === 'box') {
    const cls = BOX_ACCENT_CLASS[block.meta.accent] ?? BOX_ACCENT_CLASS.gold;
    return (
      <div className={'my-2.5 rounded-xl border-l-4 border border-[#24324A] p-3.5 ' + cls}>
        <div className="mb-1.5 text-xs font-bold uppercase tracking-wide text-[#E6C24A]">
          {block.titleOverride ?? block.meta.title}
        </div>
        <div className="break-words text-sm" dangerouslySetInnerHTML={{ __html: block.bodyHtml }} />
      </div>
    );
  }

  if (block.kind === 'immini') {
    return (
      <div className="my-2.5 grid grid-cols-1 items-start gap-4 md:grid-cols-12">
        <div
          className={block.reverse ? 'md:order-2 md:col-span-7 break-words' : 'md:order-1 md:col-span-7 break-words'}
          dangerouslySetInnerHTML={{ __html: block.leftHtml }}
        />
        <div className={block.reverse ? 'md:order-1 md:col-span-5 space-y-2' : 'md:order-2 md:col-span-5 space-y-2'}>
          {block.rightBlocks.map((rb, i) => (
            <RenderBlockNode key={i} block={rb} customMacros={customMacros} />
          ))}
        </div>
      </div>
    );
  }

  if (block.kind === 'luadraw') {
    return <LuadrawHybridCard scene={block.scene} />;
  }

  // Structured ex_test v3.1 question preview
  const q = block.question;
  const labelsMcq = ['A.', 'B.', 'C.', 'D.', 'E.', 'F.'];
  const labelsTf = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)'];

  return (
    <div className="my-3 rounded-xl border border-[#24324A] bg-[#131D2E]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-[#E6C24A]/15 px-2 py-0.5 font-semibold text-[#E6C24A]">
          {q.env === 'bt' ? 'Tự luận (bt)' : q.format}
        </span>
        {q.id6 && (
          <span className="rounded bg-[#0B1320] px-2 py-0.5 font-mono text-[#38BDF8]">
            ID6: {q.id6.raw} · {q.id6.cognitiveLevel}
          </span>
        )}
        {q.lockedQuestion && (
          <span className="rounded bg-rose-500/20 px-2 py-0.5 text-rose-300">Khóa trộn (##)</span>
        )}
      </div>

      <div
        className="break-words"
        dangerouslySetInnerHTML={{ __html: renderRichMathHtml(q.stem, customMacros) }}
      />

      {q.options.length > 0 && q.format !== 'choice_underline' && (
        <div
          className={
            q.columns === 4
              ? 'grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4'
              : q.columns === 2
              ? 'grid grid-cols-1 gap-2 sm:grid-cols-2'
              : 'grid grid-cols-1 gap-2'
          }
        >
          {q.options.map((opt, idx) => {
            const prefix =
              q.format === 'choiceTF'
                ? labelsTf[idx] ?? idx + 1 + ')'
                : q.format === 'choiceN'
                ? idx + 1 + ')'
                : labelsMcq[idx] ?? idx + 1 + '.';
            return (
              <div
                key={idx}
                className={
                  'rounded-lg border px-3 py-2 text-sm ' +
                  (opt.isTrue
                    ? 'border-emerald-400/70 bg-emerald-950/30'
                    : 'border-[#24324A] bg-[#0B1320]/70')
                }
              >
                <span className="mr-1.5 font-bold text-[#E6C24A]">{prefix}</span>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(opt.text, customMacros),
                  }}
                />
                {opt.locked && <span className="ml-1.5 text-[10px] text-rose-300">[##]</span>}
              </div>
            );
          })}
        </div>
      )}

      {q.shortAnswers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {q.shortAnswers.map((ans, idx) => (
            <span
              key={idx}
              className="rounded-md border border-[#E6C24A]/60 bg-[#0B1320] px-2.5 py-1 text-xs font-semibold text-[#E6C24A]"
            >
              Đáp án ngắn {q.shortAnswers.length > 1 ? idx + 1 : ''}: {ans}
            </span>
          ))}
        </div>
      )}

      {q.matchPairs.length > 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {q.matchPairs.map((pair) => (
            <React.Fragment key={pair.leftIndex}>
              <div className="rounded border border-[#24324A] bg-[#0B1320]/70 px-3 py-2 text-sm">
                <strong className="mr-1.5 text-[#E6C24A]">{pair.leftIndex}.</strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(pair.leftText, customMacros),
                  }}
                />
              </div>
              <div className="rounded border border-[#24324A] bg-[#0B1320]/70 px-3 py-2 text-sm">
                <strong className="mr-1.5 text-[#38BDF8]">↔</strong>
                <span
                  dangerouslySetInnerHTML={{
                    __html: renderRichMathHtml(pair.rightText, customMacros),
                  }}
                />
              </div>
            </React.Fragment>
          ))}
        </div>
      )}

      {q.subQuestions.length > 0 && (
        <div className="space-y-2 border-l-2 border-[#E6C24A]/40 pl-3">
          {q.subQuestions.map((sub, sIdx) => (
            <div key={sIdx} className="rounded-lg bg-[#0B1320]/60 p-2.5 text-sm">
              <div className="mb-1 text-xs font-semibold text-[#E6C24A]">Câu con {sIdx + 1}</div>
              <div
                dangerouslySetInnerHTML={{
                  __html: renderRichMathHtml(sub.stem, customMacros),
                }}
              />
            </div>
          ))}
        </div>
      )}

      {q.solution && (
        <details className="rounded-lg border border-[#24324A] bg-[#0B1320]/60 p-2.5 text-sm">
          <summary className="cursor-pointer font-semibold text-[#E6C24A]">Lời giải</summary>
          <div className="mt-2 space-y-2">
            {transpileAureliaLatex(q.solution, customMacros).map((sb, sIdx) => (
              <RenderBlockNode key={sIdx} block={sb} customMacros={customMacros} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function MathLatexView({
  content,
  assets = [],
  compact = false,
  customMacros,
  richMode = true,
}: Props) {
  const { t } = useAppContext();
  const [expandedSlot, setExpandedSlot] = useState<string | null>(null);

  const parts = useMemo(() => content.split(/(\\[\\[ASSET:[A-Z]+_\\d+\\]\\])/g), [content]);
  const assetMap = useMemo(() => {
    const map = new Map<string, QuestionAssetDraft>();
    for (const a of assets) map.set(a.slotKey, a);
    return map;
  }, [assets]);

  return (
    <div className={compact ? 'al-body space-y-2' : 'al-body space-y-3'}>
      {parts.map((part, idx) => {
        const slotMatch = part.match(/^\\[\\[ASSET:([A-Z]+_\\d+)\\]\\]$/);
        if (slotMatch) {
          const slotKey = slotMatch[1];
          const asset = assetMap.get(slotKey);
          if (!asset) {
            return (
              <span key={idx} className="al-label rounded bg-[#0B1320] px-2 py-0.5 text-[#E6C24A]">
                [{slotKey}]
              </span>
            );
          }

          const isOpen = expandedSlot === slotKey;
          return (
            <div key={idx} className="my-2 rounded-lg border border-[#24324A] bg-[#0B1320]/80 p-3">
              <div
                className="overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: sanitizeSvgMarkup(asset.svgContent) }}
              />
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="al-label text-[#1E6F8C]">
                  {asset.slotKey} ({asset.assetType})
                </span>
                <button
                  type="button"
                  onClick={() => setExpandedSlot(isOpen ? null : slotKey)}
                  className="al-label text-[#E6C24A] hover:underline"
                >
                  {isOpen ? t('ingest.hideRawTex') : t('ingest.toggleRawTex')}
                </button>
              </div>
              {isOpen && (
                <pre className="al-scrollbar mt-2 max-h-40 overflow-auto rounded bg-[#131D2E] p-2.5 text-[12px] text-[#F1ECE1]/90">
                  {asset.latexSource}
                </pre>
              )}
            </div>
          );
        }

        if (!part.trim()) return null;

        if (!richMode) {
          return (
            <div
              key={idx}
              className="break-words"
              dangerouslySetInnerHTML={{ __html: renderRichMathHtml(part, customMacros) }}
            />
          );
        }

        const blocks = transpileAureliaLatex(part, customMacros);
        return (
          <React.Fragment key={idx}>
            {blocks.map((blk, bIdx) => (
              <RenderBlockNode key={bIdx} block={blk} customMacros={customMacros} />
            ))}
          </React.Fragment>
        );
      })}
    </div>
  );
}
`
);

// ============================================================================
// 12. SUPABASE MIGRATION FOR DYNAMIC MACROS WITH FULL RLS
// ============================================================================
writeFile(
    'supabase/migrations/20261213_009_step10_5_latex_macros.sql',
    `-- Step 10.5: Aurelia LaTeX Studio dynamic macro table + RLS
CREATE TABLE IF NOT EXISTS public.latex_custom_macros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  macro_name TEXT NOT NULL UNIQUE,
  expansion TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Theme.tex',
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.latex_custom_macros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "latex_macros_read_active" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_read_active"
  ON public.latex_custom_macros
  FOR SELECT
  USING (is_active = TRUE OR EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_insert" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_insert"
  ON public.latex_custom_macros
  FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_update" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_update"
  ON public.latex_custom_macros
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));

DROP POLICY IF EXISTS "latex_macros_admin_delete" ON public.latex_custom_macros;
CREATE POLICY "latex_macros_admin_delete"
  ON public.latex_custom_macros
  FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role = 'admin'
  ));
`
);

// ============================================================================
// 13. API ROUTE: /api/olympus/latex-macros (GET / POST / DELETE)
// ============================================================================
writeFile(
    'src/app/api/olympus/latex-macros/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';

const upsertMacroSchema = z.object({
  macroName: z
    .string()
    .min(2)
    .max(40)
    .regex(/^\\\\?[a-zA-Z]+$/, 'Macro name must contain letters only'),
  expansion: z.string().min(1).max(300),
  category: z.string().min(1).max(40).default('Theme.tex'),
  description: z.string().max(200).default(''),
  isActive: z.boolean().default(true),
});

const deleteSchema = z.object({
  macroName: z.string().min(2).max(40),
});

export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('latex_custom_macros')
    .select('id, macro_name, expansion, category, description, is_active, updated_at')
    .order('macro_name', { ascending: true });

  if (error) {
    return NextResponse.json({ macros: [], fallback: true, note: error.message });
  }
  return NextResponse.json({ macros: data ?? [], fallback: false });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = upsertMacroSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid macro payload.' }, { status: 400 });
  }

  const normalizedName = parsed.data.macroName.startsWith('\\\\')
    ? parsed.data.macroName
    : '\\\\' + parsed.data.macroName;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('latex_custom_macros')
    .upsert(
      {
        macro_name: normalizedName,
        expansion: parsed.data.expansion.trim(),
        category: parsed.data.category.trim(),
        description: parsed.data.description.trim(),
        is_active: parsed.data.isActive,
        updated_by: session.profile.id,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'macro_name' }
    )
    .select('id, macro_name, expansion, category, description, is_active, updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, macro: data });
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (session.role !== 'admin' || !session.profile) {
    return NextResponse.json({ error: 'Admin role required.' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid macroName.' }, { status: 400 });
  }

  const normalizedName = parsed.data.macroName.startsWith('\\\\')
    ? parsed.data.macroName
    : '\\\\' + parsed.data.macroName;

  const supabase = await createClient();
  const { error } = await supabase
    .from('latex_custom_macros')
    .delete()
    .eq('macro_name', normalizedName);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deleted: normalizedName });
}
`
);

// ============================================================================
// 14. /olympus/latex-studio CLIENT & SERVER PAGE
// ============================================================================
writeFile(
    'src/components/olympus/LatexStudioClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { MathLatexView } from '@/components/math/MathLatexView';
import {
  THEME_KATEX_MACROS,
  generateQrKeys,
  parseExTestV3Document,
  type CustomMacroEntry,
} from '@/modules/latex-engine';
import { useAppContext } from '@/i18n/AppProviders';

export interface CustomMacroRow {
  id: string;
  macro_name: string;
  expansion: string;
  category: string;
  description: string;
  is_active: boolean;
  updated_at?: string;
}

interface Props {
  initialMacros: CustomMacroRow[];
}

const SANDBOX_PRESETS: Array<{ id: string; label: string; code: string }> = [
  {
    id: 'groupA',
    label: 'Nhóm A: ex_test v3.1 + Theme + ID6',
    code: [
      '\\\\begin{dl}[Định lí cực trị]',
      'Nếu $f\\x27(x)$ đổi dấu khi qua $x_0$ và $f(x)$ liên tục trên $(-infty; +infty)$ thì $x_0$ là điểm cực trị. Ký hiệu vectơ $\\\\vt{AB}$, góc $\\\\widearc[0.85em]{AB}$, hệ $\\\\heva{x+y=2\\\\\\\\x-y=0}$.',
      '\\\\end{dl}',
      '',
      '\\\\begin{ex}%[2D1V2-1]',
      'Cho hàm số $y=x^3-3x+1$. Khẳng định nào sau đây đúng trên $(-infty; +infty)$?',
      '\\\\choice[2]',
      '{\\\\True Đồng biến trên $(-infty; -1)$ và $(1; +infty)$}',
      '{Nghịch biến trên $\\\\R$}',
      '{##Cố định: Có 1 cực trị}',
      '{Không có cực trị}',
      '\\\\loigiai{Ta có $y\\x27=3x^2-3=0 \\\\Leftrightarrow \\\\hoac{x=-1\\\\\\\\x=1}$.}',
      '\\\\end{ex}',
      '',
      '\\\\begin{ex}%[2D1H3-2]',
      'Xét tính đúng sai của các mệnh đề sau:',
      '\\\\choiceTF',
      '{\\\\True Giá trị cực đại bằng $3$}',
      '{Giá trị cực tiểu bằng $-2$}',
      '{\\\\True Hàm số đạt cực tiểu tại $x=1$}',
      '{Đồ thị cắt trục tung tại $(0;2)$}',
      '\\\\end{ex}',
      '',
      '\\\\begin{ex}%[2D1K4-1]',
      'Tìm giá trị lớn nhất của $f(x)$ (làm tròn đến hàng phần trăm).',
      '\\\\shortans{$1{,}27$}',
      '\\\\end{ex}',
    ].join('\\n'),
  },
  {
    id: 'groupB_gtv',
    label: 'Nhóm B: graphtabvar + Interval + trucLG',
    code: [
      '\\\\immini{',
      'Bảng biến thiên và đồ thị của hàm số bậc ba $y=x^3-3x+1$ và phân thức $y=\\\\dfrac{x^2-2x+2}{x-1}$:',
      '\\\\BBTbacba{1}{0}{-3}{1}',
      '\\\\IntervalLR{-1}{1}',
      '}{',
      '\\\\DTptbachai{1}{-2}{2}{1}{-1}',
      '\\\\begin{tikzpicture}',
      '\\\\trucLG',
      '\\\\pointLG{30}{4}{M}{red}',
      '\\\\end{tikzpicture}',
      '}',
    ].join('\\n'),
  },
  {
    id: 'groupB_tkz',
    label: 'Nhóm B: tkz-tab + tabvar + pst-plot',
    code: [
      '\\\\begin{tikzpicture}',
      '\\\\tkzTabInit[lgt=1.2,espcl=2.2]{$x$/0.7,$y\\x27$/0.7,$y$/2}{$-\\\\infty$,$-1$,$1$,$+\\\\infty$}',
      '\\\\tkzTabLine{,+,0,-,d,-,0,+,}',
      '\\\\tkzTabVar{-/$-\\\\infty$,+/$3$,-D+/$-\\\\infty$/$+\\\\infty$,-/$-1$,+/$+\\\\infty$}',
      '\\\\tkzTabIma{1}{2}{0}{$1$}',
      '\\\\draw[red] (0,0) node{$y=2$};',
      '\\\\end{tikzpicture}',
      '',
      '\\\\begin{tabvar}{|C|CCCCC|}',
      'x & -\\\\infty & & 0 & & +\\\\infty \\\\\\\\',
      'y & +\\\\infty & \\\\decroit & 0 & \\\\croit & +\\\\infty',
      '\\\\end{tabvar}',
      '',
      '\\\\begin{pspicture}(-4,-2)(4,5)',
      '\\\\psplot{-3}{3}{x dup mul 2 div}',
      '\\\\end{pspicture}',
    ].join('\\n'),
  },
  {
    id: 'groupC_casio',
    label: 'Nhóm C: casiovn + luadraw 3D',
    code: [
      '\\\\begin{luuy}[Quy trình bấm Casio 580VN X]',
      'Nhấn \\\\menuk \\\\ninek \\\\twok \\\\twok, nhập hệ số rồi nhấn \\\\equalk, dùng \\\\shiftk \\\\calck hoặc \\\\convertk để đổi phân số, kết thúc bấm \\\\ack. Phím tổng quát: \\\\key{OPTN} \\\\dfrack \\\\sqrtk \\\\intk.',
      '\\\\end{luuy}',
      '',
      '\\\\begin{luadraw}{name=hinh_chop}',
      'local S = pyramid(4, 2, 3)',
      '\\\\end{luadraw}',
      '',
      '\\\\begin{luadraw}{name=dandelin_cut}',
      'local C = cutfacet(cone, plane_dandelin)',
      '\\\\end{luadraw}',
    ].join('\\n'),
  },
];

export function LatexStudioClient({ initialMacros }: Props) {
  const { t } = useAppContext();
  const [activeTab, setActiveTab] = useState<'sandbox' | 'macros'>('sandbox');
  const [source, setSource] = useState<string>(SANDBOX_PRESETS[0].code);
  const [macros, setMacros] = useState<CustomMacroRow[]>(initialMacros);

  const [newName, setNewName] = useState('\\\\mp');
  const [newExpansion, setNewExpansion] = useState('\\\\left(#1\\\\right)');
  const [newCategory, setNewCategory] = useState('Theme.tex');
  const [newDesc, setNewDesc] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const activeMacroEntries = useMemo<CustomMacroEntry[]>(
    () =>
      macros
        .filter((m) => m.is_active)
        .map((m) => ({
          name: m.macro_name,
          expansion: m.expansion,
          category: m.category,
          description: m.description,
          isActive: m.is_active,
        })),
    [macros]
  );

  const parsedQuestions = useMemo(() => parseExTestV3Document(source), [source]);
  const qrKeys = useMemo(
    () => (parsedQuestions.length > 0 ? generateQrKeys(parsedQuestions, '101') : null),
    [parsedQuestions]
  );

  const handleSaveMacro = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    const normalized = newName.startsWith('\\\\') ? newName : '\\\\' + newName;

    try {
      const res = await fetch('/api/olympus/latex-macros', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          macroName: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          isActive: true,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { macro?: CustomMacroRow };
        const saved: CustomMacroRow = data.macro ?? {
          id: normalized,
          macro_name: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          is_active: true,
        };
        setMacros((prev) => {
          const rest = prev.filter((item) => item.macro_name !== saved.macro_name);
          return [...rest, saved].sort((a, b) => a.macro_name.localeCompare(b.macro_name));
        });
        setStatusMsg(t('latexStudio.savedSupabase'));
      } else {
        // Fallback local session update so Live Sandbox still works immediately
        const localRow: CustomMacroRow = {
          id: 'local-' + normalized,
          macro_name: normalized,
          expansion: newExpansion,
          category: newCategory,
          description: newDesc,
          is_active: true,
        };
        setMacros((prev) => [
          ...prev.filter((item) => item.macro_name !== normalized),
          localRow,
        ]);
        setStatusMsg(t('latexStudio.savedLocalFallback'));
      }
    } catch {
      setStatusMsg(t('latexStudio.savedLocalFallback'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMacro = async (macroName: string) => {
    setMacros((prev) => prev.filter((m) => m.macro_name !== macroName));
    await fetch('/api/olympus/latex-macros', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ macroName }),
    }).catch(() => null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 text-[#F1ECE1]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#24324A] pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E6C24A]">
            Olympus · Step 10.5
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F1ECE1]">
            {t('latexStudio.title')}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">{t('latexStudio.subtitle')}</p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/olympus"
            className="rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-2 text-xs font-medium text-[#F1ECE1] hover:border-[#E6C24A]"
          >
            ← Olympus
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={
              'rounded-lg px-4 py-2 text-xs font-semibold transition ' +
              (activeTab === 'sandbox'
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            {t('latexStudio.tabSandbox')}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('macros')}
            className={
              'rounded-lg px-4 py-2 text-xs font-semibold transition ' +
              (activeTab === 'macros'
                ? 'bg-[#E6C24A] text-[#0B1320]'
                : 'border border-[#24324A] bg-[#131D2E] text-[#F1ECE1]')
            }
          >
            {t('latexStudio.tabMacros')} ({Object.keys(THEME_KATEX_MACROS).length + macros.length})
          </button>
        </div>
      </div>

      {activeTab === 'sandbox' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {SANDBOX_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSource(preset.code)}
                className="rounded-lg border border-[#24324A] bg-[#131D2E] px-3 py-1.5 text-xs font-medium text-[#E6C24A] hover:border-[#E6C24A]"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#E6C24A]">
                  {t('latexStudio.editorLabel')}
                </span>
                <span className="text-[11px] text-[#94A3B8]">0đ · Client Transpiler</span>
              </div>
              <textarea
                value={source}
                onChange={(e) => setSource(e.target.value)}
                rows={22}
                spellCheck={false}
                className="al-scrollbar w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 font-mono text-xs leading-relaxed text-[#F1ECE1] focus:border-[#E6C24A] focus:outline-none"
              />
            </div>

            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#E6C24A]">
                  {t('latexStudio.previewLabel')}
                </span>
                <span className="text-[11px] text-emerald-400">
                  KaTeX · SVG · Casio · luadraw
                </span>
              </div>
              <div className="al-scrollbar max-h-[540px] overflow-y-auto rounded-lg border border-[#24324A] bg-[#0B1320]/70 p-4">
                <MathLatexView content={source} customMacros={activeMacroEntries} />
              </div>

              {qrKeys && (
                <div className="mt-3 rounded-lg border border-[#24324A] bg-[#0B1320] p-3 text-xs space-y-1">
                  <div className="font-semibold text-[#E6C24A]">{t('latexStudio.qrKeysTitle')}</div>
                  <div className="font-mono text-[#F1ECE1]/90">UnT: {qrKeys.unT}</div>
                  <div className="font-mono text-[#F1ECE1]/90">TNMaker: {qrKeys.tnMaker}</div>
                  <div className="font-mono text-[#F1ECE1]/90">QM 2025: {qrKeys.qm2025}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveMacro}
            className="lg:col-span-5 rounded-xl border border-[#24324A] bg-[#131D2E] p-5 space-y-3"
          >
            <h2 className="text-base font-semibold text-[#E6C24A]">
              {t('latexStudio.addMacroTitle')}
            </h2>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroName')}</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 font-mono text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroExpansion')}</label>
              <input
                value={newExpansion}
                onChange={(e) => setNewExpansion(e.target.value)}
                required
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 font-mono text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroCategory')}</label>
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-sm text-[#F1ECE1]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#94A3B8]">{t('latexStudio.macroDesc')}</label>
              <input
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-sm text-[#F1ECE1]"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-[#E6C24A] px-4 py-2 text-sm font-semibold text-[#0B1320] hover:opacity-90 disabled:opacity-60"
            >
              {saving ? '...' : t('latexStudio.saveMacroBtn')}
            </button>
            {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
          </form>

          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <h2 className="mb-3 text-base font-semibold text-[#E6C24A]">
                {t('latexStudio.customMacrosTitle')} ({macros.length})
              </h2>
              {macros.length === 0 ? (
                <p className="text-xs text-[#94A3B8]">{t('latexStudio.emptyCustomMacros')}</p>
              ) : (
                <div className="space-y-2">
                  {macros.map((m) => (
                    <div
                      key={m.macro_name}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#24324A] bg-[#0B1320] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-mono font-bold text-[#E6C24A]">{m.macro_name}</span>
                        <span className="mx-2 text-[#94A3B8]">→</span>
                        <span className="font-mono text-[#F1ECE1]">{m.expansion}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteMacro(m.macro_name)}
                        className="text-rose-400 hover:underline"
                      >
                        {t('latexStudio.deleteBtn')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
              <h2 className="mb-3 text-base font-semibold text-[#E6C24A]">
                {t('latexStudio.builtinMacrosTitle')} ({Object.keys(THEME_KATEX_MACROS).length})
              </h2>
              <div className="al-scrollbar grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                {Object.entries(THEME_KATEX_MACROS).map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded border border-[#24324A] bg-[#0B1320]/70 px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-[#E6C24A]">{k}</span> → <span className="text-[#94A3B8]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
`
);

writeFile(
    'src/app/(olympus)/olympus/latex-studio/page.tsx',
    `import React, { Suspense } from 'react';
import Link from 'next/link';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { createClient } from '@/lib/supabase/server';
import {
  LatexStudioClient,
  type CustomMacroRow,
} from '@/components/olympus/LatexStudioClient';

async function LatexStudioContent() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'olympus') || !session.profile) {
    return (
      <div className="mx-auto my-16 max-w-lg rounded-2xl border border-[#24324A] bg-[#131D2E] p-8 text-center text-[#F1ECE1]">
        <h1 className="text-xl font-bold text-[#E6C24A]">Olympus LaTeX Studio</h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Khu vực quản trị dành riêng cho tài khoản Admin.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-[#E6C24A] px-4 py-2 text-sm font-semibold text-[#0B1320]"
        >
          Đăng nhập
        </Link>
      </div>
    );
  }

  let initialMacros: CustomMacroRow[] = [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from('latex_custom_macros')
      .select('id, macro_name, expansion, category, description, is_active, updated_at')
      .order('macro_name', { ascending: true });
    if (Array.isArray(data)) {
      initialMacros = data as CustomMacroRow[];
    }
  } catch {
    initialMacros = [];
  }

  return <LatexStudioClient initialMacros={initialMacros} />;
}

export default function OlympusLatexStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#E6C24A]">
          Đang khởi tạo Aurelia LaTeX Studio...
        </div>
      }
    >
      <LatexStudioContent />
    </Suspense>
  );
}
`
);

// ============================================================================
// 15. PATCH REALM MASTERY-ENGINE.TS (FIX SINGLE-BACKSLASH \infty TYPO)
// ============================================================================
const masteryPath = path.join(ROOT, 'src/modules/realm-engine/mastery-engine.ts');
if (fs.existsSync(masteryPath)) {
    let masterySrc = fs.readFileSync(masteryPath, 'utf8');
    const before = masterySrc;
    // Repair unescaped single-backslash LaTeX tokens inside JS strings (e.g. -\infty -> -\\infty)
    masterySrc = masterySrc.replace(
        /(?<!\\)\\(infty|frac|dfrac|sqrt|to|le|ge|leq|geq|neq|times|cdot|in|pi|alpha|beta|Delta|Rightarrow|Leftrightarrow|forall|exists|subset|cup|cap|mathbb|text|left|right|vec|sin|cos|tan|cot|log|ln|lim|int|sum|prod)(?![a-zA-Z])/g,
        '\\\\$1'
    );
    if (masterySrc !== before) {
        fs.writeFileSync(masteryPath, masterySrc, 'utf8');
        console.log('[PATCH] src/modules/realm-engine/mastery-engine.ts (fixed unescaped LaTeX backslashes)');
    } else {
        console.log('[OK] src/modules/realm-engine/mastery-engine.ts already clean');
    }
}

// ============================================================================
// 16. APPEND CASIO KEYCAP & FBOX STYLES TO SRC/APP/GLOBALS.CSS
// ============================================================================
const globalsPath = path.join(ROOT, 'src/app/globals.css');
if (fs.existsSync(globalsPath)) {
    let css = fs.readFileSync(globalsPath, 'utf8');
    const marker = '/* === AURELIA LATEX ENGINE STEP 10.5 === */';
    if (!css.includes(marker)) {
        css += `
${marker}
.al-casio-key {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.75rem;
  padding: 0.1rem 0.42rem;
  margin: 0 0.12rem;
  border-radius: 0.35rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 1.25;
  vertical-align: middle;
  border: 1px solid #334766;
  box-shadow: 0 2px 0 #070c14;
}
.al-casio-dark { background: #1e293b; color: #f1ece1; }
.al-casio-num { background: #f1ece1; color: #0b1320; border-color: #cbd5e1; }
.al-casio-shift { background: #e6c24a; color: #0b1320; border-color: #ca8a04; }
.al-casio-alpha { background: #be123c; color: #ffffff; border-color: #9f1239; }
.al-casio-accent { background: #c2410c; color: #ffffff; border-color: #9a3412; }
.al-casio-nav { background: #0f172a; color: #38bdf8; border-color: #1e6f8c; }
.al-fbox {
  display: inline-block;
  padding: 0.05rem 0.4rem;
  border: 1px solid #e6c24a;
  border-radius: 0.25rem;
}
`;
        fs.writeFileSync(globalsPath, css, 'utf8');
        console.log('[PATCH] src/app/globals.css (added Casio keycap & fbox styles)');
    }
}

// ============================================================================
// 17. MERGE I18N KEYS INTO VI.JSON & EN.JSON (MATCHING KEY TREE FOR check:i18n)
// ============================================================================
function mergeI18n(relPath, payload) {
    const full = path.join(ROOT, relPath);
    if (!fs.existsSync(full)) return;
    const json = JSON.parse(fs.readFileSync(full, 'utf8'));
    json.latexStudio = payload;
    fs.writeFileSync(full, JSON.stringify(json, null, 2) + '\n', 'utf8');
    console.log('[PATCH]', relPath);
}

mergeI18n('src/i18n/dictionaries/vi.json', {
    title: 'Aurelia LaTeX Studio',
    subtitle: 'Lõi biên dịch 0đ (ex_test v3.1, graphtabvar, tkz-tab, tabvar, pst-plot, casiovn, luadraw) & quản trị Macro động',
    tabSandbox: 'Live Sandbox',
    tabMacros: 'Bảng Macro',
    editorLabel: 'Mã nguồn LaTeX (Hỗ trợ đủ gói Toán VN)',
    previewLabel: 'Kết quả biên dịch tức thì',
    qrKeysTitle: 'Chuỗi QR Đáp án tự động (DPS Macro)',
    addMacroTitle: 'Thêm / Cập nhật Macro động',
    macroName: 'Tên lệnh (VD: \\mp)',
    macroExpansion: 'Định nghĩa KaTeX (VD: \\left(#1\\right))',
    macroCategory: 'Nhóm gói',
    macroDesc: 'Mô tả ngắn',
    saveMacroBtn: 'Lưu Macro',
    savedSupabase: 'Đã lưu Macro lên Supabase và kích hoạt ngay trên Sandbox.',
    savedLocalFallback: 'Đã kích hoạt cục bộ trên Sandbox (chạy migration SQL để đồng bộ Supabase).',
    customMacrosTitle: 'Macro động tùy biến',
    emptyCustomMacros: 'Chưa có Macro tùy biến. Hãy thêm ở khung bên trái.',
    builtinMacrosTitle: 'Macro tích hợp sẵn (Theme.tex / ex_test)',
    deleteBtn: 'Xóa',
});

mergeI18n('src/i18n/dictionaries/en.json', {
    title: 'Aurelia LaTeX Studio',
    subtitle: 'Zero-cost browser engine (ex_test v3.1, graphtabvar, tkz-tab, tabvar, pst-plot, casiovn, luadraw) & dynamic Macros',
    tabSandbox: 'Live Sandbox',
    tabMacros: 'Macro Registry',
    editorLabel: 'LaTeX Source (Vietnamese Math Packages)',
    previewLabel: 'Instant Rendered Preview',
    qrKeysTitle: 'Auto Answer QR Keys (DPS Macro)',
    addMacroTitle: 'Add / Update Dynamic Macro',
    macroName: 'Command name (e.g. \\mp)',
    macroExpansion: 'KaTeX expansion (e.g. \\left(#1\\right))',
    macroCategory: 'Package group',
    macroDesc: 'Short description',
    saveMacroBtn: 'Save Macro',
    savedSupabase: 'Saved to Supabase and activated immediately in Sandbox.',
    savedLocalFallback: 'Activated locally in Sandbox (run SQL migration to persist in Supabase).',
    customMacrosTitle: 'Custom Dynamic Macros',
    emptyCustomMacros: 'No custom macros yet. Add one on the left.',
    builtinMacrosTitle: 'Built-in Macros (Theme.tex / ex_test)',
    deleteBtn: 'Delete',
});

// ============================================================================
// 18. VITEST SUITE FOR STEP 10.5 ENGINE
// ============================================================================
writeFile(
    'tests/latex-engine/step10-5-engine.test.ts',
    `import { describe, expect, it } from 'vitest';
import {
  analyzeLuadrawBlock,
  evalAlgebraicExpr,
  evalPostScriptRpn,
  generateQrKeys,
  parseExTestV3Document,
  parseId6Code,
  renderCasioKeycaps,
  renderGraphTabVarCommand,
  renderIntervalSvg,
  renderPstPlotSvg,
  renderTabvarEnvSvg,
  renderTkzTabSvg,
  renderTrigCircleSvg,
  sanitizeMathExpression,
  transpileAureliaLatex,
} from '@/modules/latex-engine';

describe('Step 10.5 — Aurelia LaTeX Engine', () => {
  it('sanitizes missing backslashes, decimal braces, quotes, and widearc optional args', () => {
    expect(sanitizeMathExpression('(-infty; -1) \\\\cup (1; +infty)')).toBe(
      '(-\\\\infty; -1) \\\\cup (1; +\\\\infty)'
    );
    expect(sanitizeMathExpression('1{,}27 + \\\\widearc[0.85em]{AB}')).toBe(
      '1,27 + \\\\widearc{AB}'
    );
  });

  it('parses ID6 codes and all 7 ex_test v3.1 formats + DPS QR keys', () => {
    const id6 = parseId6Code('%[2D1V2-1]');
    expect(id6?.cognitiveLevel).toBe('VD');
    expect(id6?.grade).toBe('2');

    const doc = [
      '\\\\begin{ex}%[2D1N1-1] Câu 1 \\\\choice{\\\\True A}{##B}{C}{D}\\\\end{ex}',
      '\\\\begin{ex}%[2D1H1-2] Câu 2 \\\\choiceTF{\\\\True ý 1}{ý 2}{\\\\True ý 3}{ý 4}\\\\end{ex}',
      '\\\\begin{ex}%[2D1K1-3] Câu 3 \\\\shortans{$1{,}27$}\\\\end{ex}',
      '\\\\begin{ex} Câu 4 \\\\choiceN{\\\\True 1}{2}{\\\\True 3}\\\\end{ex}',
      '\\\\begin{ex} Câu 5 \\\\match{A}{B}\\\\with{1}{2}\\\\end{ex}',
      '\\\\begin{ex} Câu 6 \\\\sochc{2}\\\\begin{chc}Con 1 \\\\shortans{5}\\\\end{chc}\\\\end{ex}',
      '\\\\begin{bt} Tự luận \\\\dapso{42}\\\\end{bt}',
    ].join('\\n');

    const parsed = parseExTestV3Document(doc);
    expect(parsed).toHaveLength(7);
    expect(parsed[0].options[1].locked).toBe(true);
    expect(parsed[2].shortAnswers[0]).toBe('1,27');
    expect(parsed[4].format).toBe('match');
    expect(parsed[5].format).toBe('chc_group');
    expect(parsed[6].env).toBe('bt');

    const qr = generateQrKeys(parsed, '202');
    expect(qr.unT).toContain('UnT|202|');
    expect(qr.tnMaker).toContain('202#');
    expect(qr.qm2025).toContain('QM2025;202;');
  });

  it('renders graphtabvar BBT/DT, Interval, and trucLG to SVG', () => {
    const bbt = renderGraphTabVarCommand('BBTbacba', ['1', '0', '-3', '1']);
    expect(bbt).toContain('<svg');
    expect(bbt).toContain('-1');
    expect(bbt).toContain('1');

    const dt = renderGraphTabVarCommand('DTptbachai', ['1', '-2', '2', '1', '-1']);
    expect(dt).toContain('<svg');
    expect(dt).toContain('stroke-dasharray');

    expect(renderIntervalSvg('IntervalLR', ['-2', '5'])).toContain('<svg');
    expect(renderTrigCircleSvg([{ angleDeg: 30, count: 4, color: '#E6C24A' }])).toContain('<circle');
  });

  it('renders tkz-tab and tabvar environments to SVG', () => {
    const tkz = renderTkzTabSvg(
      '\\\\tkzTabInit{$x$/0.7,$y\\x27$/0.7,$y$/2}{$-\\\\infty$,$0$,$+\\\\infty$}\\\\tkzTabLine{,+,d,-,}\\\\tkzTabVar{-/$-\\\\infty$,+D+/$+\\\\infty$/$+\\\\infty$,-/$-\\\\infty$}'
    );
    expect(tkz).toContain('<svg');
    expect(tkz).toContain('marker-end');

    const tv = renderTabvarEnvSvg('x & -\\\\infty & & +\\\\infty \\\\\\\\ y & 0 & \\\\croit & +\\\\infty', '|C|CCC|');
    expect(tv).toContain('↗');
  });

  it('evaluates pst-plot RPN & algebraic expressions and plots SVG', () => {
    expect(evalPostScriptRpn('x dup mul 1 add', 3)).toBe(10);
    expect(evalAlgebraicExpr('x^2 + 2*x', 3)).toBe(15);

    const svg = renderPstPlotSvg('\\\\begin{pspicture}(-3,-2)(3,4)\\\\psplot{-2}{2}{x dup mul}\\\\end{pspicture}');
    expect(svg).toContain('<path');
  });

  it('renders casiovn keycaps and generic \\\\key{}', () => {
    const html = renderCasioKeycaps('Nhấn \\\\shiftk \\\\calck \\\\convertk \\\\key{OPTN}');
    expect(html).toContain('al-casio-shift');
    expect(html).toContain('S⇔D');
    expect(html).toContain('OPTN');
  });

  it('classifies luadraw basic 3D vs complex cutfacet/Dandelin scenes', () => {
    const simple = analyzeLuadrawBlock('\\\\begin{luadraw} local p = pyramid(4,2,3) \\\\end{luadraw}');
    expect(simple.mode).toBe('three_preview');
    expect(simple.primitive).toBe('pyramid');

    const complex = analyzeLuadrawBlock('\\\\begin{luadraw} cutfacet(cone, dandelin) \\\\end{luadraw}');
    expect(complex.mode).toBe('complex_placeholder');
    expect(complex.complexReasons.length).toBeGreaterThan(0);
  });

  it('transpiles mixed Theme.tex box + custom dynamic macro end-to-end', () => {
    const blocks = transpileAureliaLatex(
      '\\\\begin{dl}Xét $\\\\myop{x}$ trên $(-infty;+infty)$\\\\end{dl}',
      [{ name: '\\\\myop', expansion: '\\\\operatorname{MyOp}(#1)', isActive: true }]
    );
    expect(blocks[0]?.kind).toBe('box');
    if (blocks[0]?.kind === 'box') {
      expect(blocks[0].bodyHtml).toContain('MyOp');
    }
  });
});
`
);

console.log('\n=== HOAN TAT BOOTSTRAP STEP 10.5 (AURELIA LATEX ENGINE & STUDIO) ===');