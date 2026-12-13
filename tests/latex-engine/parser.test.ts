import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  computeQuestionContentHash,
  parseExTestLatex,
  restoreFrozenAssets,
  sanitizeSvgMarkup,
  sha256Hex,
} from '@/modules/latex-engine';

describe('Aurelia Lyceum — Zero-Cost LaTeX Engine (ex_test.sty)', () => {
  it('computes pure-TS SHA-256 identical bit-for-bit to node:crypto', () => {
    const sample = 'Cho hàm số $y = x^3 - 3x + 1$ — Aurelia Lyceum 2026!';
    const expected = crypto.createHash('sha256').update(sample, 'utf8').digest('hex');
    expect(sha256Hex(sample)).toBe(expected);
  });

  it('parses \\choice with nested braces, metadata ID and \\loigiai', () => {
    const tex = [
      '\\begin{ex}%[2D1N1-1]',
      'Giá trị của $I = \\int_0^1 x^2 \\,dx$ bằng',
      '\\choice',
      '{\\True $\\dfrac{1}{3}$}',
      '{$\\dfrac{1}{2}$}',
      '{$1$}',
      '{$3$}',
      '\\loigiai{Ta có $I = \\left.\\dfrac{x^3}{3}\\right|_0^1 = \\dfrac{1}{3}$.}',
      '\\end{ex}',
    ].join('\n');

    const batch = parseExTestLatex(tex);
    expect(batch.items).toHaveLength(1);
    const q = batch.items[0];
    expect(q.format).toBe('mcq_4');
    expect(q.inferredLevel).toBe('NB');
    expect(q.metadataTag).toBe('2D1N1-1');
    expect(q.options).toEqual(['$\\dfrac{1}{3}$', '$\\dfrac{1}{2}$', '$1$', '$3$']);
    expect(q.answerKey.correctLetter).toBe('A');
    expect(q.guardrails.passed).toBe(true);
  });

  it('parses \\choiceTF with multiple \\True flags without requiring \\False', () => {
    const tex = [
      '\\begin{ex}[VD]',
      'Cho hàm số $y = x^2$.',
      '\\choiceTF[t]',
      '{\\True $y(0) = 0$}',
      '{$y(-1) = -1$}',
      '{\\True $y(2) = 4$}',
      '{Đạo hàm $y\x27(1) = 3$}',
      '\\loigiai{Mệnh đề a, c đúng.}',
      '\\end{ex}',
    ].join('\n');

    const batch = parseExTestLatex(tex);
    const q = batch.items[0];
    expect(q.format).toBe('true_false');
    expect(q.inferredLevel).toBe('VD');
    expect(q.answerKey.correctFlags).toEqual([true, false, true, false]);
    expect(q.guardrails.passed).toBe(true);
  });

  it('parses \\shortans and strips surrounding $ delimiters', () => {
    const tex = '\\begin{ex}%[2D1C2-3]\nTính $2+3$.\\shortans[oly]{$5$}\\loigiai{Bằng 5.}\\end{ex}';
    const batch = parseExTestLatex(tex);
    const q = batch.items[0];
    expect(q.format).toBe('short_answer');
    expect(q.inferredLevel).toBe('VDC');
    expect(q.answerKey.shortAnswer).toBe('5');
    expect(q.guardrails.passed).toBe(true);
  });

  it('freezes tkz-tab and pgfplots verbatim into question_assets and restores losslessly', () => {
    const tkzBlock = [
      '\\begin{tikzpicture}',
      '\\tkzTabInit{$x$/0.6,$y\x27$/0.6,$y$/2}{$-\\infty$,$0$,$+\\infty$}',
      '\\tkzTabLine{,-,0,+,}',
      '\\end{tikzpicture}',
    ].join('\n');

    const pgfBlock = [
      '\\begin{tikzpicture}',
      '\\begin{axis} \\addplot {x^2}; \\end{axis}',
      '\\end{tikzpicture}',
    ].join('\n');

    const tex = `\\begin{ex}Đề bài:\n${tkzBlock}\nĐồ thị:\n${pgfBlock}\n\\shortans{0}\\loigiai{Xem hình.}\\end{ex}`;
    const batch = parseExTestLatex(tex);
    const q = batch.items[0];

    expect(q.assets).toHaveLength(2);
    expect(q.assets[0].slotKey).toBe('TAB_1');
    expect(q.assets[0].assetType).toBe('tkz_tab');
    expect(q.assets[0].svgContent).toContain('<svg');
    expect(q.assets[1].slotKey).toBe('FIG_1');
    expect(q.assets[1].assetType).toBe('pgfplots');
    expect(q.stem).toContain('[[ASSET:TAB_1]]');
    expect(q.stem).toContain('[[ASSET:FIG_1]]');

    const restored = restoreFrozenAssets(q.stem, q.assets);
    expect(restored).toContain(tkzBlock);
    expect(restored).toContain(pgfBlock);
  });

  it('detects duplicates via normalized SHA-256 even with comments and extra spaces', () => {
    const a = '\\begin{ex}% comment 1\nTính $1+1$.\\shortans{2}\\end{ex}';
    const b = '\\begin{ex}   Tính   $1+1$.  % comment 2\n\\shortans{2}\\end{ex}';
    expect(computeQuestionContentHash(a)).toBe(computeQuestionContentHash(b));

    const batch = parseExTestLatex(`${a}\n${b}`);
    expect(batch.internalDuplicateHashes).toHaveLength(1);
  });

  it('catches unbalanced braces, missing \\True and unclosed math via Guardrails', () => {
    const broken = '\\begin{ex}Cho $x = \\dfrac{1{2} \\choice{1}{2}{3}{4}\\end{ex}';
    const batch = parseExTestLatex(broken);
    const q = batch.items[0];
    expect(q.guardrails.passed).toBe(false);
    expect(q.guardrails.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('sanitizes custom SVG markup against script injection', () => {
    const dirty = '<svg onload="alert(1)"><script>evil()</script><circle cx="5" cy="5" r="4" /></svg>';
    const clean = sanitizeSvgMarkup(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onload');
    expect(clean).toContain('<circle');
  });
});
