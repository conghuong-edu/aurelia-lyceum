export interface CustomMacroEntry {
  name: string;
  expansion: string;
  arity?: number;
  category?: string;
  description?: string;
  isActive?: boolean;
}

export const THEME_KATEX_MACROS: Record<string, string> = {
  '\\vt': '\\overrightarrow{#1}',
  '\\vec': '\\overrightarrow{#1}',
  '\\vect': '\\overrightarrow{#1}',
  '\\hoac': '\\left[\\begin{aligned}#1\\end{aligned}\\right.',
  '\\heva': '\\left\\{\\begin{aligned}#1\\end{aligned}\\right.',
  '\\parallel': '\\mathrel{//}',
  '\\nparallel': '\\mathrel{\\not//}',
  '\\backsim': '\\backsim',
  '\\widearc': '\\overset{\\frown}{#1}',
  '\\wideOarc': '\\overset{\\frown}{#1}',
  '\\arc': '\\overset{\\frown}{#1}',
  '\\R': '\\mathbb{R}',
  '\\N': '\\mathbb{N}',
  '\\Z': '\\mathbb{Z}',
  '\\Q': '\\mathbb{Q}',
  '\\C': '\\mathbb{C}',
  '\\duong': '\\mathbb{R}^+',
  '\\am': '\\mathbb{R}^-',
  '\\circT': '\\textcircled{Đ}',
  '\\circF': '\\textcircled{S}',
  '\\circEX': '\\textcircled{#1}',
  '\\squareEX': '\\boxed{#1}',
  '\\dapsoSA': '\\boxed{#1}',
  '\\dangersign': '\\triangle\\!\\!\\!\\text{!}',
  '\\tg': '\\tan',
  '\\cotg': '\\cot',
  '\\arctg': '\\arctan',
  '\\arccotg': '\\operatorname{arccot}',
  '\\sh': '\\sinh',
  '\\ch': '\\cosh',
  '\\th': '\\tanh',
  '\\limx': '\\lim_{x \\to #1}',
  '\\dx': '\\,\\mathrm{d}x',
  '\\dt': '\\,\\mathrm{d}t',
  '\\du': '\\,\\mathrm{d}u',
  '\\dy': '\\,\\mathrm{d}y',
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
      const key = item.name.startsWith('\\') ? item.name : '\\' + item.name;
      merged[key] = item.expansion;
    }
    return merged;
  }
  for (const [k, v] of Object.entries(customMacros)) {
    const key = k.startsWith('\\') ? k : '\\' + k;
    merged[key] = v;
  }
  return merged;
}

export function sanitizeMathExpression(expr: string): string {
  let out = expr;

  // Strip optional width parameters like \widearc[0.85em]{AB}, \wideOarc[0.7em]{AB}, \widehat[0.9em]{ABC}
  out = out.replace(/\\(widearc|wideOarc|widehat|widetilde)\s*\[[^\]]*\]/g, '\\$1');

  // Normalize Vietnamese decimal braces: 1{,}27 -> 1,27
  out = out.replace(/\{\s*,\s*\}/g, ',');

  // Normalize LaTeX quotes
  out = out.replace(/\\lq\\lq/g, '“').replace(/\\rq\\rq/g, '”');

  // Normalize \heva / \hoac inner \\ alignment if user omits &
  out = out.replace(/\\(heva|hoac)\s*\{([\s\S]*?)\}/g, (_m, cmd: string, body: string) => {
    const cleanedBody = body.replace(/\r?\n/g, ' ').trim();
    return '\\' + cmd + '{' + cleanedBody + '}';
  });

  // Repair stripped backslashes on high-risk math tokens (e.g. (-infty; -1) -> (-\infty; -1))
  for (const cmd of BARE_MATH_COMMANDS) {
    const re = new RegExp('(?<![\\\\a-zA-Z])' + cmd + '(?![a-zA-Z])', 'g');
    out = out.replace(re, '\\' + cmd);
  }

  // Repair double-escaped common spacing artifacts
  out = out.replace(/\\left\s*\\\[/g, '\\left[').replace(/\\right\s*\\\]/g, '\\right]');

  return out.trim();
}

export function sanitizeProseLatex(text: string): string {
  let out = text;
  out = out.replace(/\\lq\\lq/g, '“').replace(/\\rq\\rq/g, '”');
  out = out.replace(/\x60\x60/g, '“').replace(/''/g, '”');
  out = out.replace(/\\dangersign(?![a-zA-Z])/g, '⚠️');
  out = out.replace(/\\circT(?![a-zA-Z])/g, 'Ⓓ');
  out = out.replace(/\\circF(?![a-zA-Z])/g, 'Ⓢ');
  out = out.replace(/\\circEX\{([^}]+)\}/g, '($1)');
  out = out.replace(/\\squareEX\{([^}]+)\}/g, '[$1]');
  out = out.replace(/\\dapsoSA\{([^}]+)\}/g, 'Đáp số: $1');
  out = out.replace(/\\fbox\{([^}]+)\}/g, '<span class="al-fbox">$1</span>');
  out = out.replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>');
  out = out.replace(/\\textit\{([^}]+)\}/g, '<em>$1</em>');
  out = out.replace(/\\underline\{([^}]+)\}/g, '<span class="underline decoration-[#E6C24A]">$1</span>');
  out = out.replace(/\\emph\{([^}]+)\}/g, '<em>$1</em>');
  out = out.replace(/\\newline(?![a-zA-Z])/g, '\n');
  out = out.replace(/\\par(?![a-zA-Z])/g, '\n');
  return out;
}

export function sanitizeAureliaSvg(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/javascript:/gi, '');
}

export function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
