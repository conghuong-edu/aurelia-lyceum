import { describe, expect, it } from 'vitest';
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
    expect(sanitizeMathExpression('(-infty; -1) \\cup (1; +infty)')).toBe(
      '(-\\infty; -1) \\cup (1; +\\infty)'
    );
    expect(sanitizeMathExpression('1{,}27 + \\widearc[0.85em]{AB}')).toBe(
      '1,27 + \\widearc{AB}'
    );
  });

  it('parses ID6 codes and all 7 ex_test v3.1 formats + DPS QR keys', () => {
    const id6 = parseId6Code('%[2D1V2-1]');
    expect(id6?.cognitiveLevel).toBe('VD');
    expect(id6?.grade).toBe('2');

    const doc = [
      '\\begin{ex}%[2D1N1-1] Câu 1 \\choice{\\True A}{##B}{C}{D}\\end{ex}',
      '\\begin{ex}%[2D1H1-2] Câu 2 \\choiceTF{\\True ý 1}{ý 2}{\\True ý 3}{ý 4}\\end{ex}',
      '\\begin{ex}%[2D1K1-3] Câu 3 \\shortans{$1{,}27$}\\end{ex}',
      '\\begin{ex} Câu 4 \\choiceN{\\True 1}{2}{\\True 3}\\end{ex}',
      '\\begin{ex} Câu 5 \\match{A}{B}\\with{1}{2}\\end{ex}',
      '\\begin{ex} Câu 6 \\sochc{2}\\begin{chc}Con 1 \\shortans{5}\\end{chc}\\end{ex}',
      '\\begin{bt} Tự luận \\dapso{42}\\end{bt}',
    ].join('\n');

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
      '\\tkzTabInit{$x$/0.7,$y\x27$/0.7,$y$/2}{$-\\infty$,$0$,$+\\infty$}\\tkzTabLine{,+,d,-,}\\tkzTabVar{-/$-\\infty$,+D+/$+\\infty$/$+\\infty$,-/$-\\infty$}'
    );
    expect(tkz).toContain('<svg');
    expect(tkz).toContain('marker-end');

    const tv = renderTabvarEnvSvg('x & -\\infty & & +\\infty \\\\ y & 0 & \\croit & +\\infty', '|C|CCC|');
    expect(tv).toContain('↗');
  });

  it('evaluates pst-plot RPN & algebraic expressions and plots SVG', () => {
    expect(evalPostScriptRpn('x dup mul 1 add', 3)).toBe(10);
    expect(evalAlgebraicExpr('x^2 + 2*x', 3)).toBe(15);

    const svg = renderPstPlotSvg('\\begin{pspicture}(-3,-2)(3,4)\\psplot{-2}{2}{x dup mul}\\end{pspicture}');
    expect(svg).toContain('<path');
  });

  it('renders casiovn keycaps and generic \\key{}', () => {
    const html = renderCasioKeycaps('Nhấn \\shiftk \\calck \\convertk \\key{OPTN}');
    expect(html).toContain('al-casio-shift');
    expect(html).toContain('S⇔D');
    expect(html).toContain('OPTN');
  });

  it('classifies luadraw basic 3D vs complex cutfacet/Dandelin scenes', () => {
    const simple = analyzeLuadrawBlock('\\begin{luadraw} local p = pyramid(4,2,3) \\end{luadraw}');
    expect(simple.mode).toBe('three_preview');
    expect(simple.primitive).toBe('pyramid');

    const complex = analyzeLuadrawBlock('\\begin{luadraw} cutfacet(cone, dandelin) \\end{luadraw}');
    expect(complex.mode).toBe('complex_placeholder');
    expect(complex.complexReasons.length).toBeGreaterThan(0);
  });

  it('transpiles mixed Theme.tex box + custom dynamic macro end-to-end', () => {
    const blocks = transpileAureliaLatex(
      '\\begin{dl}Xét $\\myop{x}$ trên $(-infty;+infty)$\\end{dl}',
      [{ name: '\\myop', expansion: '\\operatorname{MyOp}(#1)', isActive: true }]
    );
    expect(blocks[0]?.kind).toBe('box');
    if (blocks[0]?.kind === 'box') {
      expect(blocks[0].bodyHtml).toContain('MyOp');
    }
  });
});
