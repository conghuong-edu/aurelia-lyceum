import type {
  AnswerKeyPayload,
  CognitiveLevel,
  ParsedBatchResult,
  ParsedQuestion,
  QuestionFormat,
} from './types';
import { computeQuestionContentHash, stripLatexComments } from './hash';
import { freezeGraphicsAssets } from './freeze-assets';
import { validateQuestionGuardrails } from './guardrails';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface BraceReadResult {
  groups: string[];
  endIndex: number;
}

function skipWhitespace(text: string, idx: number): number {
  let i = idx;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  return i;
}

function skipOptionalBracket(text: string, idx: number): number {
  let i = skipWhitespace(text, idx);
  if (text[i] !== '[') return i;
  let depth = 0;
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text[i] === '[') depth += 1;
    else if (text[i] === ']') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
    i += 1;
  }
  return i;
}

function readBalancedBraces(text: string, startIdx: number, count: number): BraceReadResult {
  const groups: string[] = [];
  let cursor = skipOptionalBracket(text, startIdx);

  for (let g = 0; g < count; g += 1) {
    cursor = skipWhitespace(text, cursor);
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
          groups.push(text.slice(contentStart, i));
          cursor = i + 1;
          break;
        }
      }
      i += 1;
    }
  }

  return { groups, endIndex: cursor };
}

function inferCognitiveLevel(rawBlock: string): { level: CognitiveLevel; tag: string | null } {
  const explicit = rawBlock.match(/\[(NB|TH|VD|VDC)\]/i);
  if (explicit) {
    const level = explicit[1].toUpperCase() as CognitiveLevel;
    return { level, tag: explicit[0] };
  }

  const exTestId = rawBlock.match(/\[(\d[A-Z]\d([NHVCBKG])\d-\d)\]/);
  if (exTestId) {
    const code = exTestId[2];
    const map: Record<string, CognitiveLevel> = {
      N: 'NB',
      B: 'NB',
      H: 'TH',
      V: 'VD',
      K: 'VD',
      C: 'VDC',
      G: 'VDC',
    };
    return { level: map[code] ?? 'TH', tag: exTestId[1] };
  }

  return { level: 'TH', tag: null };
}

function findCommandIndex(text: string, command: string): number {
  const escaped = command.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`${escaped}(?![a-zA-Z])`);
  const m = regex.exec(text);
  return m ? m.index : -1;
}

function cleanTrueMarker(optionRaw: string): { isTrue: boolean; cleaned: string } {
  const hasTrue = /\\True(?![a-zA-Z])/.test(optionRaw);
  const cleaned = optionRaw.replace(/\\True(?![a-zA-Z])\s*/g, '').trim();
  return { isTrue: hasTrue, cleaned };
}

export function parseExTestLatex(inputTex: string): ParsedBatchResult {
  const items: ParsedQuestion[] = [];
  const blockRegex = /\\begin\{ex\}([\s\S]*?)\\end\{ex\}/g;
  let match: RegExpExecArray | null = blockRegex.exec(inputTex);
  let idx = 0;

  while (match !== null) {
    idx += 1;
    const rawTex = match[0];
    const innerRaw = match[1];
    const { level: inferredLevel, tag: metadataTag } = inferCognitiveLevel(rawTex);
    const contentHash = computeQuestionContentHash(rawTex);

    // Bo comment % sau khi da trich xuat metadata
    let cleanedInner = stripLatexComments(innerRaw).trim();
    // Bo tuy chon [...] ngay dau \begin{ex}[...]
    if (cleanedInner.startsWith('[')) {
      const afterOpt = skipOptionalBracket(cleanedInner, 0);
      cleanedInner = cleanedInner.slice(afterOpt).trim();
    }

    // 1. Dong bang tkz-tab / tikz / pgfplots nguyen khoi (0d)
    const counters = { tab: 0, fig: 0 };
    const frozen = freezeGraphicsAssets(cleanedInner, counters);
    let working = frozen.text;

    // 2. Tach \loigiai{...}
    let solutionTex = '';
    const lgIdx = findCommandIndex(working, '\\loigiai');
    if (lgIdx !== -1) {
      const res = readBalancedBraces(working, lgIdx + '\\loigiai'.length, 1);
      solutionTex = (res.groups[0] ?? '').trim();
      working = (working.slice(0, lgIdx) + working.slice(res.endIndex)).trim();
    }

    // 3. Nhan dien 3 dinh dang: \choiceTF, \choice, \shortans
    let format: QuestionFormat = 'mcq_4';
    let stem = working;
    let options: string[] = [];
    let answerKey: AnswerKeyPayload = { format: 'mcq_4' };

    const tfIdx = findCommandIndex(working, '\\choiceTF');
    const mcIdx = findCommandIndex(working, '\\choice');
    const saIdx = findCommandIndex(working, '\\shortans');

    if (tfIdx !== -1) {
      format = 'true_false';
      stem = working.slice(0, tfIdx).trim();
      const res = readBalancedBraces(working, tfIdx + '\\choiceTF'.length, 4);
      const parsedOpts = res.groups.map(cleanTrueMarker);
      options = parsedOpts.map((o) => o.cleaned);
      answerKey = {
        format: 'true_false',
        correctFlags: parsedOpts.map((o) => o.isTrue),
      };
    } else if (mcIdx !== -1) {
      format = 'mcq_4';
      stem = working.slice(0, mcIdx).trim();
      const res = readBalancedBraces(working, mcIdx + '\\choice'.length, 4);
      const parsedOpts = res.groups.map(cleanTrueMarker);
      options = parsedOpts.map((o) => o.cleaned);
      const correctIndex = parsedOpts.findIndex((o) => o.isTrue);
      answerKey = {
        format: 'mcq_4',
        correctIndex: correctIndex >= 0 ? correctIndex : undefined,
        correctLetter: correctIndex >= 0 ? LETTERS[correctIndex] : undefined,
      };
    } else if (saIdx !== -1) {
      format = 'short_answer';
      stem = working.slice(0, saIdx).trim();
      const res = readBalancedBraces(working, saIdx + '\\shortans'.length, 1);
      const rawAns = (res.groups[0] ?? '').trim().replace(/^\$|\$$/g, '').trim();
      options = [];
      answerKey = {
        format: 'short_answer',
        shortAnswer: rawAns,
      };
    }

    const guardrails = validateQuestionGuardrails({
      rawTex,
      stem,
      format,
      options,
      answerKey,
    });

    items.push({
      index: idx,
      rawTex,
      contentHash,
      format,
      inferredLevel,
      metadataTag,
      stem,
      options,
      solutionTex,
      answerKey,
      assets: frozen.assets,
      guardrails,
    });

    match = blockRegex.exec(inputTex);
  }

  const seen = new Set<string>();
  const duplicateSet = new Set<string>();
  for (const item of items) {
    if (seen.has(item.contentHash)) duplicateSet.add(item.contentHash);
    seen.add(item.contentHash);
  }

  return {
    items,
    internalDuplicateHashes: Array.from(duplicateSet),
  };
}
