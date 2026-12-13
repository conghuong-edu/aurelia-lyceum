import type { CognitiveLevel } from './types';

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

const ID6_REGEX = /\b([0-9])([DHCTK])([0-9A-Z])([YBKGTNHVC])([0-9A-Z])-([0-9A-Z])\b/;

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
    .replace(/^\$|\$$/g, '')
    .replace(/\{\s*,\s*\}/g, ',')
    .replace(/\s+/g, '')
    .trim();
}

function readOptionalBracket(text: string, start: number): { value: string | null; end: number } {
  let i = start;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  if (text[i] !== '[') return { value: null, end: i };
  let depth = 0;
  const begin = i + 1;
  while (i < text.length) {
    if (text[i] === '\\') {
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
    while (cursor < text.length && /\s/.test(text[cursor])) cursor += 1;
    if (text[cursor] !== '{') break;
    let depth = 0;
    const contentStart = cursor + 1;
    let i = cursor;
    while (i < text.length) {
      if (text[i] === '\\') {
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
  const isTrue = /\\True(?![a-zA-Z])/.test(raw);
  const text = raw
    .replace(/##/g, '')
    .replace(/\\True(?![a-zA-Z])\s*/g, '')
    .trim();
  return { text, isTrue, locked };
}

function parseOptnFlags(text: string): Record<string, string> {
  const flags: Record<string, string> = {};
  const m = text.match(/\\OPTN\{([^}]+)\}/);
  if (!m) return flags;
  for (const pair of m[1].split(',')) {
    const [k, v] = pair.split('=').map((s) => s.trim());
    if (k && v !== undefined) flags[k] = v;
  }
  return flags;
}

function parseSingleQuestionBody(bodyRaw: string): Omit<ExTestV3Question, 'env' | 'lockedQuestion' | 'id6' | 'rawTex'> {
  const optnFlags = parseOptnFlags(bodyRaw);
  let working = bodyRaw.replace(/\\OPTN\{[^}]+\}/g, '').trim();

  // Extract \loigiai{...}
  let solution = '';
  const lgMatch = /\\loigiai(?![a-zA-Z])/.exec(working);
  if (lgMatch) {
    const res = readBalancedArgs(working, lgMatch.index + 8, 1);
    solution = (res.args[0] ?? '').trim();
    working = (working.slice(0, lgMatch.index) + working.slice(res.end)).trim();
  }

  // Extract \dapso[...]{...}
  let dapso: string | undefined;
  const dsMatch = /\\dapso(?![a-zA-Z])/.exec(working);
  if (dsMatch) {
    const res = readBalancedArgs(working, dsMatch.index + 6, 1);
    dapso = (res.args[0] ?? '').trim();
    working = (working.slice(0, dsMatch.index) + working.slice(res.end)).trim();
  }

  // Check nested {chc}
  const chcRegex = /\\begin\{chc\}([\s\S]*?)\\end\{chc\}/g;
  const chcMatches = Array.from(working.matchAll(chcRegex));
  if (chcMatches.length > 0) {
    const stem = working
      .replace(/\\sochc\{[^}]*\}/g, '')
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

  // Check \match + \with
  const matchCmd = /\\match(?![a-zA-Z])/.exec(working);
  if (matchCmd) {
    const stem = working.slice(0, matchCmd.index).trim();
    const rest = working.slice(matchCmd.index);
    const leftItems: string[] = [];
    const rightItems: string[] = [];
    const withIdx = rest.search(/\\with(?![a-zA-Z])/);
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

  // Check \choiceTF / \choiceTFt / \choiceTFn
  const tfCmd = /\\(choiceTFt|choiceTFn|choiceTF)(?![a-zA-Z])/.exec(working);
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

  // Check \choiceN (multi-select 1) 2) 3))
  const cnCmd = /\\choiceN(?![a-zA-Z])/.exec(working);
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

  // Check \choice / \motcot / \haicot / \boncot
  const mcCmd = /\\(choice|motcot|haicot|boncot)(?![a-zA-Z])/.exec(working);
  if (mcCmd) {
    const res = readBalancedArgs(working, mcCmd.index + mcCmd[0].length, 6);
    if (mcCmd[1] === 'choice' && res.args.length === 1) {
      // English single underline \choice{phrase}
      const underlined = working.replace(
        /\\choice\{([^}]+)\}/g,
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

  // Check \shortans or \SA (including multiple inside listEX)
  const saMatches = Array.from(working.matchAll(/\\(shortans|SA)(?![a-zA-Z])/g));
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
  const blockRegex = /\\begin\{(ex|bt)\}([\s\S]*?)\\end\{\1\}/g;
  let m: RegExpExecArray | null = blockRegex.exec(rawTex);

  while (m !== null) {
    const env = m[1] as 'ex' | 'bt';
    const fullBlock = m[0];
    let inner = m[2];
    const id6 = parseId6Code(fullBlock);
    const lockedQuestion = /^\s*(?:%[^\n]*\n\s*)*##/.test(inner) || /\\begin\{(?:ex|bt)\}\[[^\]]*##/.test(fullBlock);

    inner = inner.replace(/^\s*%\s*\[[^\]]+\]/, '');
    // Strip % comments after extracting ID6
    inner = inner
      .split(/\r?\n/)
      .map((line) => line.replace(/(?<!\\)%.*$/, ''))
      .join('\n')
      .trim();

    if (inner.startsWith('[')) {
      const opt = readOptionalBracket(inner, 0);
      inner = inner.slice(opt.end).trim();
    }
    inner = inner.replace(/^##\s*/, '');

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
