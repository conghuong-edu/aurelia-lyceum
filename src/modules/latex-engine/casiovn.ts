export interface CasioKeySpec {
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

  // Generic \key{...}
  out = out.replace(/\\key\{([^}]+)\}/g, (_m, rawKey: string) => {
    const trimmed = rawKey.trim();
    const mapped = GENERIC_KEYMAP[trimmed] ?? GENERIC_KEYMAP[trimmed.toUpperCase()];
    if (mapped) return renderKeycapHtml(mapped);
    const isDigit = /^[0-9.+\-×÷]$/.test(trimmed);
    return renderKeycapHtml({
      label: trimmed,
      tone: isDigit ? 'num' : 'dark',
      aria: trimmed,
    });
  });

  // All 50+ named commands (sort longest first to avoid prefix collision e.g. log10k vs logk)
  const cmdNames = Object.keys(CASIO_COMMAND_MAP).sort((a, b) => b.length - a.length);
  const cmdRegex = new RegExp('\\\\(' + cmdNames.join('|') + ')(?![a-zA-Z0-9])', 'g');
  out = out.replace(cmdRegex, (_m, name: string) => {
    const spec = CASIO_COMMAND_MAP[name];
    return spec ? renderKeycapHtml(spec) : _m;
  });

  return out;
}
