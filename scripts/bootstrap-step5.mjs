import fs from 'node:fs';
import path from 'node:path';

function writeUtf8(relPath, content) {
    const abs = path.resolve(relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    console.log('[WRITE] ' + relPath);
}

// ============================================================================
// 1. BO SUNG MIGRATION RLS CHO QUYEN GHI LO NAP CUA GIAO VIEN
// ============================================================================
writeUtf8(
    'supabase/migrations/20261212_002_ingestion_rls.sql',
    `-- ============================================================================
-- AURELIA LYCEUM — STEP 5: RLS QUYEN GHI SAN KIEM DUYET CHO GIAO VIEN / ADMIN
-- ============================================================================

DROP POLICY IF EXISTS "batches_teacher_all" ON public.ingestion_batches;
CREATE POLICY "batches_teacher_all" ON public.ingestion_batches
  FOR ALL USING (
    teacher_id = auth.uid() OR public.current_user_role() = 'admin'
  )
  WITH CHECK (
    (teacher_id = auth.uid() AND public.current_user_role() IN ('teacher', 'admin'))
    OR public.current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS "qsecrets_owner_write" ON public.question_secrets;
CREATE POLICY "qsecrets_owner_write" ON public.question_secrets
  FOR ALL USING (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "qassets_owner_write" ON public.question_assets;
CREATE POLICY "qassets_owner_write" ON public.question_assets
  FOR ALL USING (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  )
  WITH CHECK (
    public.current_user_role() = 'admin'
    OR EXISTS (
      SELECT 1 FROM public.question_bank qb
      WHERE qb.id = question_id AND qb.author_id = auth.uid()
    )
  );
`
);

// ============================================================================
// 2. CAP NHAT TU DIEN SONG NGU VN/EN DONG BO 1:1 (THEM MIEN INGEST)
// ============================================================================
function mergeDictionary(relPath, extra) {
    const abs = path.resolve(relPath);
    const current = JSON.parse(fs.readFileSync(abs, 'utf8'));
    const merged = { ...current, ...extra };
    fs.writeFileSync(abs, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    console.log('[MERGE] ' + relPath);
}

mergeDictionary('src/i18n/dictionaries/vi.json', {
    ingest: {
        pageTitle: 'Sàn Kiểm Duyệt & Nạp Lô LaTeX (ex_test.sty)',
        pageSubtitle: 'Parser TypeScript thuần (0đ) tách câu, đóng băng tkz-tab/tikz 2 tầng và chống trùng SHA-256.',
        openIngestBtn: 'Mở Sàn Kiểm Duyệt (Nạp lô 5–10 câu)',
        sourceLabel: 'Nguồn LaTeX ex_test.sty (dán trực tiếp hoặc tải tệp .tex)',
        loadSampleBtn: 'Nạp mẫu kiểm thử (3 định dạng + Bảng biến thiên)',
        uploadTexBtn: 'Chọn tệp .tex',
        parseNowBtn: 'Bóc tách bằng Parser thuần (0đ)',
        pasteImageZone: 'Dán ảnh đề bài bằng Ctrl+V vào khung này để AI OCR sang ex_test.sty (chỉ dùng AI khi có ảnh)',
        ocrBusy: 'Đang chạy OCR + Guardrails kiểm định cú pháp LaTeX...',
        ocrReady: 'Đã chuyển ảnh sang mã ex_test.sty và kiểm định xong.',
        ocrNoKey: 'Chưa cấu hình SYSTEM_GEMINI_API_KEY trong .env.local — vui lòng dùng chế độ nạp .tex trực tiếp.',
        batchRecommendation: 'Khuyến nghị nạp theo lô 5–10 câu/lượt để kiểm duyệt chính xác nhất.',
        summaryTotal: 'Tổng câu tách được',
        summaryValid: 'Đạt chuẩn Guardrails',
        summaryDuplicates: 'Cảnh báo trùng SHA-256',
        summaryAssets: 'Khối hình/BBT đã đóng băng',
        colIndex: '#',
        colPreview: 'Xem trước KaTeX & Hình SVG 2 tầng',
        colFormat: 'Định dạng & Đáp án',
        colTaxonomy: 'Cây Chương trình & Chuyên đề',
        colLevelScope: 'Mức độ & Phạm vi',
        colStatus: 'Kiểm định & SHA-256',
        statusOk: 'Hợp lệ',
        statusDuplicate: 'Trùng lặp',
        statusError: 'Lỗi cú pháp',
        scopePrivate: 'Kho cá nhân',
        scopeShared: 'Kho chung Học viện',
        scopeExchange: 'Kho trao đổi chuyên sâu',
        saveBatchBtn: 'Duyệt & Lưu lô hợp lệ vào Supabase',
        savingBtn: 'Đang lưu lô vào CSDL...',
        saveSuccess: 'Đã lưu thành công lô câu hỏi vào Kho và tách kín đáp án!',
        saveNeedTaxonomy: 'Vui lòng chọn đủ Cây Chương trình và Cây Chuyên đề cho từng câu hợp lệ.',
        toggleRawTex: 'Xem mã LaTeX gốc bảo toàn',
        hideRawTex: 'Ẩn mã LaTeX gốc',
        uploadSvgBtn: 'Thay SVG chuẩn',
        solutionLabel: 'Lời giải (lưu kín tại question_secrets)',
        noItemsYet: 'Dán mã ex_test.sty hoặc bấm Nạp mẫu kiểm thử để bắt đầu bóc tách.',
    },
});

mergeDictionary('src/i18n/dictionaries/en.json', {
    ingest: {
        pageTitle: 'Staging Board & Batch LaTeX Ingestion (ex_test.sty)',
        pageSubtitle: 'Zero-cost deterministic TypeScript parser with 2-tier tkz-tab/tikz freezing and SHA-256 deduplication.',
        openIngestBtn: 'Open Ingestion Staging Board (5–10 items/batch)',
        sourceLabel: 'LaTeX ex_test.sty source (paste directly or upload .tex file)',
        loadSampleBtn: 'Load Sample Batch (3 formats + Variation Table)',
        uploadTexBtn: 'Choose .tex file',
        parseNowBtn: 'Parse with Zero-Cost Engine (0đ)',
        pasteImageZone: 'Press Ctrl+V here with a question screenshot for AI OCR to ex_test.sty',
        ocrBusy: 'Running OCR + LaTeX syntax Guardrails...',
        ocrReady: 'Converted screenshot into verified ex_test.sty.',
        ocrNoKey: 'SYSTEM_GEMINI_API_KEY is not configured in .env.local — please use direct .tex ingestion.',
        batchRecommendation: 'Recommended batch size: 5–10 questions per review cycle.',
        summaryTotal: 'Parsed Questions',
        summaryValid: 'Passed Guardrails',
        summaryDuplicates: 'SHA-256 Duplicates',
        summaryAssets: 'Frozen Graphics / Tables',
        colIndex: '#',
        colPreview: 'KaTeX & 2-Tier SVG Preview',
        colFormat: 'Format & Answer Key',
        colTaxonomy: 'Curriculum & Topic Trees',
        colLevelScope: 'Level & Visibility',
        colStatus: 'Guardrails & SHA-256',
        statusOk: 'Valid',
        statusDuplicate: 'Duplicate',
        statusError: 'Syntax Error',
        scopePrivate: 'Private Bank',
        scopeShared: 'Shared Academy Bank',
        scopeExchange: 'Exchange Gated',
        saveBatchBtn: 'Approve & Commit Valid Batch to Supabase',
        savingBtn: 'Committing batch to DB...',
        saveSuccess: 'Batch committed cleanly with isolated answer keys!',
        saveNeedTaxonomy: 'Please assign both Curriculum and Topic nodes for every valid question.',
        toggleRawTex: 'Inspect Preserved Raw LaTeX',
        hideRawTex: 'Hide Raw LaTeX',
        uploadSvgBtn: 'Replace Custom SVG',
        solutionLabel: 'Solution (stored privately in question_secrets)',
        noItemsYet: 'Paste ex_test.sty source or click Load Sample Batch to begin parsing.',
    },
});

// ============================================================================
// 3. MO-DUN SRC/MODULES/LATEX-ENGINE (THUAN TYPESCRIPT 0D)
// ============================================================================
writeUtf8(
    'src/modules/latex-engine/types.ts',
    `export type QuestionFormat = 'mcq_4' | 'true_false' | 'short_answer';
export type CognitiveLevel = 'NB' | 'TH' | 'VD' | 'VDC';
export type AssetType = 'tkz_tab' | 'tikz' | 'pgfplots' | 'raster';
export type VisibilityScope = 'private' | 'shared_public' | 'exchange_gated';

export interface QuestionAssetDraft {
  slotKey: string;
  assetType: AssetType;
  latexSource: string;
  svgContent: string;
  renderStatus: 'pending' | 'ready' | 'error';
}

export interface AnswerKeyPayload {
  format: QuestionFormat;
  correctIndex?: number;
  correctLetter?: 'A' | 'B' | 'C' | 'D';
  correctFlags?: boolean[];
  shortAnswer?: string;
}

export interface GuardrailResult {
  passed: boolean;
  errors: string[];
  warnings: string[];
}

export interface ParsedQuestion {
  index: number;
  rawTex: string;
  contentHash: string;
  format: QuestionFormat;
  inferredLevel: CognitiveLevel;
  metadataTag: string | null;
  stem: string;
  options: string[];
  solutionTex: string;
  answerKey: AnswerKeyPayload;
  assets: QuestionAssetDraft[];
  guardrails: GuardrailResult;
}

export interface ParsedBatchResult {
  items: ParsedQuestion[];
  internalDuplicateHashes: string[];
}
`
);

writeUtf8(
    'src/modules/latex-engine/hash.ts',
    `const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

/**
 * Pure TypeScript FIPS 180-4 SHA-256 (chay dong nhat tren Browser va Node.js).
 */
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(bitLen / 0x100000000);
  const lowBits = bitLen >>> 0;
  view.setUint32(paddedLen - 8, highBits, false);
  view.setUint32(paddedLen - 4, lowBits, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map((val) => val.toString(16).padStart(8, '0'))
    .join('');
}

export function stripLatexComments(source: string): string {
  return source
    .split(/\\r?\\n/)
    .map((line) => {
      for (let i = 0; i < line.length; i += 1) {
        if (line[i] === '%' && (i === 0 || line[i - 1] !== '\\\\')) {
          return line.slice(0, i);
        }
      }
      return line;
    })
    .join('\\n');
}

export function computeQuestionContentHash(rawTex: string): string {
  const normalized = stripLatexComments(rawTex)
    .replace(/\\s+/g, ' ')
    .trim();
  return sha256Hex(normalized);
}
`
);

writeUtf8(
    'src/modules/latex-engine/freeze-assets.ts',
    `import type { AssetType, QuestionAssetDraft } from './types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanMathLabel(raw: string): string {
  return raw
    .replace(/\\$/g, '')
    .replace(/\\\\infty/g, '∞')
    .replace(/\\\\pm/g, '±')
    .replace(/\\\\to/g, '→')
    .replace(/\\\\pi/g, 'π')
    .replace(/[{}]/g, '')
    .trim();
}

function detectAssetType(tikzSource: string): AssetType {
  if (/\\\\tkzTab(?:Init|Line|Var|Val|Ima)/.test(tikzSource)) {
    return 'tkz_tab';
  }
  if (/\\\\begin\\{axis\\}/.test(tikzSource)) {
    return 'pgfplots';
  }
  return 'tikz';
}

function buildTkzTabSvg(source: string, slotKey: string): string {
  const xRowMatch = source.match(/\\\\tkzTabInit(?:\\[[^\\]]*\\])?\\{[^}]*\\}\\{([^}]*)\\}/);
  const lineMatch = source.match(/\\\\tkzTabLine\\{([^}]*)\\}/);
  const xPoints = xRowMatch
    ? xRowMatch[1]
        .split(',')
        .map((s) => cleanMathLabel(s))
        .filter(Boolean)
    : ['-∞', 'x₁', 'x₂', '+∞'];
  const signs = lineMatch
    ? lineMatch[1]
        .split(',')
        .map((s) => cleanMathLabel(s))
        .filter((s) => s.length > 0)
    : ['+', '0', '-', '0', '+'];

  const width = 560;
  const height = 168;
  const leftCol = 76;
  const plotWidth = width - leftCol - 20;

  const xNodesSvg = xPoints
    .map((pt, idx) => {
      const ratio = xPoints.length > 1 ? idx / (xPoints.length - 1) : 0.5;
      const cx = Math.round(leftCol + 16 + ratio * (plotWidth - 32));
      return \`<text x="\${cx}" y="32" fill="#F1ECE1" font-size="13" text-anchor="middle">\${escapeXml(pt)}</text>\`;
    })
    .join('');

  const signNodesSvg = signs
    .map((sgn, idx) => {
      const ratio = signs.length > 1 ? idx / (signs.length - 1) : 0.5;
      const cx = Math.round(leftCol + 16 + ratio * (plotWidth - 32));
      const color = sgn === '0' || sgn === 'd' ? '#D4AF37' : '#F1ECE1';
      return \`<text x="\${cx}" y="70" fill="\${color}" font-size="13" text-anchor="middle">\${escapeXml(sgn)}</text>\`;
    })
    .join('');

  return [
    \`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 \${width} \${height}" class="w-full max-w-[560px] rounded-lg border border-[#24324A] bg-[#0B1320]">\`,
    \`<rect x="0" y="0" width="\${width}" height="\${height}" fill="#0B1320" />\`,
    \`<line x1="10" y1="46" x2="\${width - 10}" y2="46" stroke="#24324A" stroke-width="1.2" />\`,
    \`<line x1="10" y1="84" x2="\${width - 10}" y2="84" stroke="#24324A" stroke-width="1.2" />\`,
    \`<line x1="\${leftCol}" y1="10" x2="\${leftCol}" y2="\${height - 12}" stroke="#24324A" stroke-width="1.2" />\`,
    '<text x="42" y="32" fill="#D4AF37" font-size="13" font-weight="600" text-anchor="middle">x</text>',
    '<text x="42" y="70" fill="#D4AF37" font-size="13" font-weight="600" text-anchor="middle">y&apos;</text>',
    '<text x="42" y="130" fill="#D4AF37" font-size="13" font-weight="600" text-anchor="middle">y</text>',
    xNodesSvg,
    signNodesSvg,
    \`<path d="M \${leftCol + 20} 145 L \${leftCol + Math.round(plotWidth * 0.34)} 102 L \${leftCol + Math.round(plotWidth * 0.66)} 145 L \${width - 28} 102" fill="none" stroke="#1E6F8C" stroke-width="2" />\`,
    \`<text x="\${width - 14}" y="\${height - 6}" fill="#9FB0C8" font-size="10.5" text-anchor="end">\${escapeXml(slotKey)} · tkz-tab SVG (2-tier)</text>\`,
    '</svg>',
  ].join('');
}

function buildGenericTikzSvg(assetType: AssetType, slotKey: string): string {
  const label = assetType === 'pgfplots' ? 'PGFPlots Graph (2-tier SVG)' : 'TikZ Graphic (2-tier SVG)';
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180" class="w-full max-w-[420px] rounded-lg border border-[#24324A] bg-[#0B1320]">',
    '<rect x="0" y="0" width="420" height="180" fill="#0B1320" />',
    '<line x1="40" y1="145" x2="385" y2="145" stroke="#1E6F8C" stroke-width="1.5" />',
    '<line x1="210" y1="22" x2="210" y2="162" stroke="#1E6F8C" stroke-width="1.5" />',
    '<path d="M 75 135 Q 150 30 210 92 T 345 48" fill="none" stroke="#D4AF37" stroke-width="2.2" />',
    \`<text x="16" y="22" fill="#D4AF37" font-size="12" font-weight="600">\${escapeXml(slotKey)}</text>\`,
    \`<text x="404" y="168" fill="#9FB0C8" font-size="11" text-anchor="end">\${escapeXml(label)}</text>\`,
    '</svg>',
  ].join('');
}

export function freezeGraphicsAssets(
  text: string,
  existingCount = { tab: 0, fig: 0 }
): { text: string; assets: QuestionAssetDraft[] } {
  const assets: QuestionAssetDraft[] = [];
  const regex = /\\\\begin\\{tikzpicture\\}[\\s\\S]*?\\\\end\\{tikzpicture\\}/g;

  const replaced = text.replace(regex, (match) => {
    const assetType = detectAssetType(match);
    let slotKey: string;
    if (assetType === 'tkz_tab') {
      existingCount.tab += 1;
      slotKey = \`TAB_\${existingCount.tab}\`;
    } else {
      existingCount.fig += 1;
      slotKey = \`FIG_\${existingCount.fig}\`;
    }

    const svgContent =
      assetType === 'tkz_tab'
        ? buildTkzTabSvg(match, slotKey)
        : buildGenericTikzSvg(assetType, slotKey);

    assets.push({
      slotKey,
      assetType,
      latexSource: match,
      svgContent,
      renderStatus: 'ready',
    });

    return \`[[ASSET:\${slotKey}]]\`;
  });

  return { text: replaced, assets };
}

export function restoreFrozenAssets(
  text: string,
  assets: Pick<QuestionAssetDraft, 'slotKey' | 'latexSource'>[]
): string {
  let restored = text;
  for (const asset of assets) {
    restored = restored.split(\`[[ASSET:\${asset.slotKey}]]\`).join(asset.latexSource);
  }
  return restored;
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\\s\\S]*?<\\/script>/gi, '')
    .replace(/\\son[a-z]+\\s*=\\s*"[^"]*"/gi, '')
    .replace(/\\son[a-z]+\\s*=\\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
`
);

writeUtf8(
    'src/modules/latex-engine/guardrails.ts',
    `import type { AnswerKeyPayload, GuardrailResult, QuestionFormat } from './types';
import { stripLatexComments } from './hash';

export function checkBalancedBraces(tex: string): string[] {
  const errors: string[] = [];
  let depth = 0;

  for (let i = 0; i < tex.length; i += 1) {
    const ch = tex[i];
    if (ch === '\\\\') {
      i += 1;
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < 0) {
        errors.push('Dư dấu ngoặc nhọn đóng "}" không khớp.');
        return errors;
      }
    }
  }

  if (depth !== 0) {
    errors.push(\`Thiếu \${depth} dấu ngoặc nhọn đóng "}".\`);
  }
  return errors;
}

export function checkBalancedEnvironments(tex: string): string[] {
  const errors: string[] = [];
  const stack: string[] = [];
  const envRegex = /\\\\(begin|end)\\{([^}]+)\\}/g;
  let match: RegExpExecArray | null = envRegex.exec(tex);

  while (match !== null) {
    const kind = match[1];
    const name = match[2].trim();
    if (kind === 'begin') {
      stack.push(name);
    } else {
      const top = stack.pop();
      if (top !== name) {
        errors.push(\`Môi trường LaTeX lệch cặp: \\\\begin{\${top ?? 'NONE'}} nhưng gặp \\\\end{\${name}}.\`);
        return errors;
      }
    }
    match = envRegex.exec(tex);
  }

  if (stack.length > 0) {
    errors.push(\`Chưa đóng môi trường LaTeX: \${stack.join(', ')}.\`);
  }
  return errors;
}

export function checkBalancedInlineMath(tex: string): string[] {
  let singleCount = 0;
  for (let i = 0; i < tex.length; i += 1) {
    if (tex[i] === '\\\\') {
      i += 1;
      continue;
    }
    if (tex[i] === '$') {
      if (tex[i + 1] === '$') {
        i += 1;
        continue;
      }
      singleCount += 1;
    }
  }
  return singleCount % 2 !== 0 ? ['Dấu "$" công thức Toán không cân bằng (số lẻ).'] : [];
}

export function validateQuestionGuardrails(params: {
  rawTex: string;
  stem: string;
  format: QuestionFormat;
  options: string[];
  answerKey: AnswerKeyPayload;
}): GuardrailResult {
  const cleaned = stripLatexComments(params.rawTex);
  const errors: string[] = [
    ...checkBalancedBraces(cleaned),
    ...checkBalancedEnvironments(cleaned),
    ...checkBalancedInlineMath(cleaned),
  ];
  const warnings: string[] = [];

  if (!params.stem.trim()) {
    errors.push('Đề bài (stem) bị rỗng sau khi bóc tách.');
  }

  if (params.format === 'mcq_4') {
    if (params.options.length !== 4) {
      errors.push(\`Câu trắc nghiệm \\\\choice phải có đủ 4 phương án (hiện có \${params.options.length}).\`);
    }
    if (params.answerKey.correctIndex === undefined) {
      errors.push('Câu \\\\choice chưa đánh dấu đáp án đúng bằng \\\\True.');
    }
  } else if (params.format === 'true_false') {
    if (params.options.length !== 4) {
      errors.push(\`Câu Đúng/Sai \\\\choiceTF phải có đủ 4 mệnh đề (hiện có \${params.options.length}).\`);
    }
  } else if (params.format === 'short_answer') {
    if (!params.answerKey.shortAnswer || !params.answerKey.shortAnswer.trim()) {
      errors.push('Câu trả lời ngắn \\\\shortans bị thiếu đáp án.');
    }
  }

  if (!cleaned.includes('\\\\loigiai')) {
    warnings.push('Chưa có khối \\\\loigiai{...}.');
  }

  return {
    passed: errors.length === 0,
    errors,
    warnings,
  };
}
`
);

writeUtf8(
    'src/modules/latex-engine/parser.ts',
    `import type {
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
  while (i < text.length && /\\s/.test(text[i])) i += 1;
  return i;
}

function skipOptionalBracket(text: string, idx: number): number {
  let i = skipWhitespace(text, idx);
  if (text[i] !== '[') return i;
  let depth = 0;
  while (i < text.length) {
    if (text[i] === '\\\\') {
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
      if (text[i] === '\\\\') {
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
  const explicit = rawBlock.match(/\\[(NB|TH|VD|VDC)\\]/i);
  if (explicit) {
    const level = explicit[1].toUpperCase() as CognitiveLevel;
    return { level, tag: explicit[0] };
  }

  const exTestId = rawBlock.match(/\\[(\\d[A-Z]\\d([NHVCBKG])\\d-\\d)\\]/);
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
  const escaped = command.replace(/[.*+?^$()|[\\]\\\\]/g, '\\\\$&');
  const regex = new RegExp(\`\${escaped}(?![a-zA-Z])\`);
  const m = regex.exec(text);
  return m ? m.index : -1;
}

function cleanTrueMarker(optionRaw: string): { isTrue: boolean; cleaned: string } {
  const hasTrue = /\\\\True(?![a-zA-Z])/.test(optionRaw);
  const cleaned = optionRaw.replace(/\\\\True(?![a-zA-Z])\\s*/g, '').trim();
  return { isTrue: hasTrue, cleaned };
}

export function parseExTestLatex(inputTex: string): ParsedBatchResult {
  const items: ParsedQuestion[] = [];
  const blockRegex = /\\\\begin\\{ex\\}([\\s\\S]*?)\\\\end\\{ex\\}/g;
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
    // Bo tuy chon [...] ngay dau \\begin{ex}[...]
    if (cleanedInner.startsWith('[')) {
      const afterOpt = skipOptionalBracket(cleanedInner, 0);
      cleanedInner = cleanedInner.slice(afterOpt).trim();
    }

    // 1. Dong bang tkz-tab / tikz / pgfplots nguyen khoi (0d)
    const counters = { tab: 0, fig: 0 };
    const frozen = freezeGraphicsAssets(cleanedInner, counters);
    let working = frozen.text;

    // 2. Tach \\loigiai{...}
    let solutionTex = '';
    const lgIdx = findCommandIndex(working, '\\\\loigiai');
    if (lgIdx !== -1) {
      const res = readBalancedBraces(working, lgIdx + '\\\\loigiai'.length, 1);
      solutionTex = (res.groups[0] ?? '').trim();
      working = (working.slice(0, lgIdx) + working.slice(res.endIndex)).trim();
    }

    // 3. Nhan dien 3 dinh dang: \\choiceTF, \\choice, \\shortans
    let format: QuestionFormat = 'mcq_4';
    let stem = working;
    let options: string[] = [];
    let answerKey: AnswerKeyPayload = { format: 'mcq_4' };

    const tfIdx = findCommandIndex(working, '\\\\choiceTF');
    const mcIdx = findCommandIndex(working, '\\\\choice');
    const saIdx = findCommandIndex(working, '\\\\shortans');

    if (tfIdx !== -1) {
      format = 'true_false';
      stem = working.slice(0, tfIdx).trim();
      const res = readBalancedBraces(working, tfIdx + '\\\\choiceTF'.length, 4);
      const parsedOpts = res.groups.map(cleanTrueMarker);
      options = parsedOpts.map((o) => o.cleaned);
      answerKey = {
        format: 'true_false',
        correctFlags: parsedOpts.map((o) => o.isTrue),
      };
    } else if (mcIdx !== -1) {
      format = 'mcq_4';
      stem = working.slice(0, mcIdx).trim();
      const res = readBalancedBraces(working, mcIdx + '\\\\choice'.length, 4);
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
      const res = readBalancedBraces(working, saIdx + '\\\\shortans'.length, 1);
      const rawAns = (res.groups[0] ?? '').trim().replace(/^\\$|\\$$/g, '').trim();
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
`
);

writeUtf8(
    'src/modules/latex-engine/index.ts',
    `export * from './types';
export * from './hash';
export * from './freeze-assets';
export * from './guardrails';
export * from './parser';
`
);

// ============================================================================
// 4. COMPONENT HIEN THI KATEX + HINH VE SVG 2 TANG
// ============================================================================
writeUtf8(
    'src/components/math/MathLatexView.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import katex from 'katex';
import type { QuestionAssetDraft } from '@/modules/latex-engine/types';
import { sanitizeSvgMarkup } from '@/modules/latex-engine/freeze-assets';
import { useAppContext } from '@/i18n/AppProviders';

interface Props {
  content: string;
  assets?: QuestionAssetDraft[];
  compact?: boolean;
}

function renderMathTextToHtml(segment: string): string {
  const tokenRegex = /(\\$\\$[\\s\\S]+?\\$\\$|\\\\\\[[\\s\\S]+?\\\\\\]|\\$(?:\\\\.|[^$\\\\])+?\\$|\\\\\\([\\s\\S]+?\\\\\\))/g;
  let result = '';
  let lastIdx = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(segment);

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\\n/g, '<br />');

  while (match !== null) {
    result += escapeHtml(segment.slice(lastIdx, match.index));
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

    result += katex.renderToString(expr.trim(), {
      displayMode,
      throwOnError: false,
      strict: false,
    });
    lastIdx = match.index + token.length;
    match = tokenRegex.exec(segment);
  }

  result += escapeHtml(segment.slice(lastIdx));
  return result;
}

export function MathLatexView({ content, assets = [], compact = false }: Props) {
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
              <span key={idx} className="al-label rounded bg-[#0B1320] px-2 py-0.5 text-[#D4AF37]">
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
                  className="al-label text-[#D4AF37] hover:underline"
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
        return (
          <div
            key={idx}
            className="break-words"
            dangerouslySetInnerHTML={{ __html: renderMathTextToHtml(part) }}
          />
        );
      })}
    </div>
  );
}
`
);

// ============================================================================
// 5. NAP KATEX CSS VAO LAYOUT.TSX (KHONG DOI CAU TRUC BUOC 4)
// ============================================================================
const layoutPath = path.resolve('src/app/layout.tsx');
const layoutContent = fs.readFileSync(layoutPath, 'utf8');
if (!layoutContent.includes("katex/dist/katex.min.css")) {
    const updatedLayout = layoutContent.replace(
        "import './globals.css';",
        "import './globals.css';\nimport 'katex/dist/katex.min.css';"
    );
    fs.writeFileSync(layoutPath, updatedLayout, 'utf8');
    console.log('[UPDATE] src/app/layout.tsx (added katex.min.css)');
}

// ============================================================================
// 6. API ROUTE NAP LO (/API/LYCEUM/INGEST) & OCR AI GUARDRAILS (/API/AI/OCR-LATEX)
// ============================================================================
writeUtf8(
    'src/app/api/lyceum/ingest/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { computeQuestionContentHash, sanitizeSvgMarkup } from '@/modules/latex-engine';

const assetSchema = z.object({
  slotKey: z.string().min(1).max(32),
  assetType: z.enum(['tkz_tab', 'tikz', 'pgfplots', 'raster']),
  latexSource: z.string().min(1),
  svgContent: z.string().optional().default(''),
  renderStatus: z.enum(['pending', 'ready', 'error']).default('ready'),
});

const itemSchema = z.object({
  rawTex: z.string().min(10),
  format: z.enum(['mcq_4', 'true_false', 'short_answer']),
  cognitiveLevel: z.enum(['NB', 'TH', 'VD', 'VDC']),
  visibilityScope: z.enum(['private', 'shared_public', 'exchange_gated']).default('private'),
  curriculumNodeId: z.string().uuid(),
  topicNodeId: z.string().uuid(),
  stem: z.string().min(1),
  options: z.array(z.string()),
  solutionTex: z.string().default(''),
  answerKey: z.record(z.string(), z.unknown()),
  assets: z.array(assetSchema).default([]),
});

const commitBatchSchema = z.object({
  sourceType: z.enum(['tex', 'docx', 'pdf', 'image']).default('tex'),
  items: z.array(itemSchema).min(1).max(20),
});

export async function GET() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const supabase = await createClient();
  const [currRes, topicRes, hashRes] = await Promise.all([
    supabase
      .from('curriculum_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('sort_order', { ascending: true }),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('path_slug', { ascending: true }),
    supabase.from('question_bank').select('content_hash').limit(2000),
  ]);

  return NextResponse.json({
    curriculumNodes: currRes.data ?? [],
    topicNodes: topicRes.data ?? [],
    existingHashes: (hashRes.data ?? []).map((r) => r.content_hash),
  });
}

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum') || !session.profile) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = commitBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid batch payload', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const userId = session.profile.id;
  const itemsWithHash = parsed.data.items.map((item) => ({
    ...item,
    contentHash: computeQuestionContentHash(item.rawTex),
  }));

  const uniqueHashes = Array.from(new Set(itemsWithHash.map((i) => i.contentHash)));
  const { data: existingRows } = await supabase
    .from('question_bank')
    .select('content_hash')
    .in('content_hash', uniqueHashes);

  const existingSet = new Set((existingRows ?? []).map((r) => r.content_hash));
  const seenInBatch = new Set<string>();
  const freshItems = [];
  let duplicateHits = 0;

  for (const item of itemsWithHash) {
    if (existingSet.has(item.contentHash) || seenInBatch.has(item.contentHash)) {
      duplicateHits += 1;
      continue;
    }
    seenInBatch.add(item.contentHash);
    freshItems.push(item);
  }

  const { data: batchRow, error: batchErr } = await supabase
    .from('ingestion_batches')
    .insert({
      teacher_id: userId,
      source_type: parsed.data.sourceType,
      total_items: parsed.data.items.length,
      approved_items: freshItems.length,
      duplicate_hits: duplicateHits,
      status: 'completed',
    })
    .select('id')
    .single();

  if (batchErr || !batchRow) {
    return NextResponse.json(
      { error: batchErr?.message || 'Failed to create ingestion batch (check 002_ingestion_rls.sql).' },
      { status: 500 }
    );
  }

  let savedCount = 0;
  for (const item of freshItems) {
    const { data: qRow, error: qErr } = await supabase
      .from('question_bank')
      .insert({
        batch_id: batchRow.id,
        author_id: userId,
        original_author_id: userId,
        status: 'approved',
        visibility_scope: item.visibilityScope,
        is_demo_public: false,
        format: item.format,
        cognitive_level: item.cognitiveLevel,
        curriculum_node_id: item.curriculumNodeId,
        topic_node_id: item.topicNodeId,
        raw_tex: item.rawTex,
        parsed_ast: { stem: item.stem, options: item.options },
        content_hash: item.contentHash,
      })
      .select('id')
      .single();

    if (qErr || !qRow) {
      return NextResponse.json({ error: qErr?.message || 'Question insert failed' }, { status: 500 });
    }

    const { error: secErr } = await supabase.from('question_secrets').insert({
      question_id: qRow.id,
      answer_key: item.answerKey,
      solution_tex: item.solutionTex,
    });
    if (secErr) {
      return NextResponse.json({ error: secErr.message }, { status: 500 });
    }

    if (item.assets.length > 0) {
      const { error: assetErr } = await supabase.from('question_assets').insert(
        item.assets.map((a) => ({
          question_id: qRow.id,
          slot_key: a.slotKey,
          asset_type: a.assetType,
          latex_source: a.latexSource,
          svg_content: sanitizeSvgMarkup(a.svgContent),
          render_status: a.renderStatus,
        }))
      );
      if (assetErr) {
        return NextResponse.json({ error: assetErr.message }, { status: 500 });
      }
    }

    savedCount += 1;
  }

  return NextResponse.json({
    batchId: batchRow.id,
    savedCount,
    duplicateHits,
  });
}
`
);

writeUtf8(
    'src/app/api/ai/ocr-latex/route.ts',
    `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { parseExTestLatex } from '@/modules/latex-engine';

const ocrSchema = z.object({
  imageBase64: z.string().min(50),
  mimeType: z.enum(['image/png', 'image/jpeg', 'image/webp']).default('image/png'),
});

const OCR_SYSTEM_PROMPT = [
  'Bạn là bộ chuẩn hóa OCR Toán học sang chuẩn LaTeX ex_test.sty của Việt Nam.',
  'CHỈ trả về mã LaTeX thuần gồm các khối \\\\begin{ex}...\\\\end{ex}, KHÔNG kèm markdown \`\`\` hay lời giải thích thừa.',
  'Quy tắc: Trắc nghiệm 4 lựa chọn dùng \\\\choice{...}{...}{...}{...} với \\\\True trước phương án đúng; Đúng/Sai dùng \\\\choiceTF{...}{...}{...}{...} chỉ đặt \\\\True trước ý đúng (KHÔNG dùng \\\\False); Trả lời ngắn dùng \\\\shortans{...}; lời giải đặt trong \\\\loigiai{...}.',
].join(' ');

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const apiKey = process.env.SYSTEM_GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'MISSING_GEMINI_KEY' }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const parsedBody = ocrSchema.safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json({ error: 'Invalid image payload' }, { status: 400 });
  }

  const endpoint = \`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=\${encodeURIComponent(apiKey)}\`;
  const geminiRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: OCR_SYSTEM_PROMPT },
            {
              inline_data: {
                mime_type: parsedBody.data.mimeType,
                data: parsedBody.data.imageBase64,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!geminiRes.ok) {
    return NextResponse.json({ error: 'OCR_UPSTREAM_ERROR' }, { status: 502 });
  }

  const json = (await geminiRes.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = (json.candidates?.[0]?.content?.parts?.[0]?.text ?? '')
    .replace(/^\\\`\\\`\\\`(?:latex|tex)?\\s*/i, '')
    .replace(/\\\`\\\`\\\`\\s*$/i, '')
    .trim();

  // Chay qua Parser thuan + Guardrails (Tang 4 & Tang 6) truoc khi tra ve client
  const batch = parseExTestLatex(rawText);
  return NextResponse.json({
    latex: rawText,
    parsedCount: batch.items.length,
    validCount: batch.items.filter((i) => i.guardrails.passed).length,
  });
}
`
);

// ============================================================================
// 7. SAN KIEM DUYET /LYCEUM/INGEST (CUON NGANG KEP + PHAN TRANG GIUA)
// ============================================================================
writeUtf8(
    'src/components/lyceum/IngestionBoardClient.tsx',
    `'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileCode2, Image as ImageIcon, Layers, Save, ShieldAlert, Upload } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';
import {
  parseExTestLatex,
  sanitizeSvgMarkup,
  type CognitiveLevel,
  type ParsedQuestion,
  type VisibilityScope,
} from '@/modules/latex-engine';
import { MathLatexView } from '@/components/math/MathLatexView';
import { DualHorizontalScrollContainer } from '@/components/ui/DualHorizontalScrollContainer';
import { CenteredNumericPagination } from '@/components/ui/CenteredNumericPagination';

export interface TaxonomyNodeOption {
  id: string;
  path_slug: string;
  node_type: string;
  title_vi: string;
  title_en: string;
}

interface StagingRow extends ParsedQuestion {
  curriculumNodeId: string;
  topicNodeId: string;
  cognitiveLevel: CognitiveLevel;
  visibilityScope: VisibilityScope;
  isDuplicateDb: boolean;
  isDuplicateBatch: boolean;
}

const SAMPLE_EX_TEST = [
  '\\\\begin{ex}%[2D1N1-1]',
  'Cho hàm số $y = x^3 - 3x^2 + 2$ có bảng biến thiên như sau:',
  '\\\\begin{tikzpicture}',
  '\\\\tkzTabInit[nocadre=false,lgt=1.2,espcl=2.5]{$x$/0.6,$y\\x27$/0.6,$y$/2}{$-\\\\infty$,$0$,$2$,$+\\\\infty$}',
  '\\\\tkzTabLine{,+,0,-,0,+,}',
  '\\\\end{tikzpicture}',
  'Hàm số đạt cực đại tại điểm nào?',
  '\\\\choice',
  '{\\\\True $x = 0$}',
  '{$x = 2$}',
  '{$x = 1$}',
  '{$x = -2$}',
  '\\\\loigiai{Quan sát bảng biến thiên, $y\\x27$ đổi dấu từ dương sang âm qua $x = 0$ nên hàm số đạt cực đại tại $x = 0$.}',
  '\\\\end{ex}',
  '',
  '\\\\begin{ex}%[2D1H2-2]',
  'Xét tính đúng sai của các mệnh đề sau đối với hàm số $f(x) = \\\\dfrac{2x-1}{x+1}$:',
  '\\\\choiceTF',
  '{\\\\True Tập xác định của hàm số là $D = \\\\mathbb{R}\\\\setminus\\\\{-1\\\\}$}',
  '{\\\\True Đạo hàm $f\\x27(x) = \\\\dfrac{3}{(x+1)^2} > 0$ với mọi $x \\\\neq -1$}',
  '{Đồ thị hàm số có tiệm cận ngang $y = 1$}',
  '{Hàm số có một điểm cực tiểu}',
  '\\\\loigiai{Đồ thị có tiệm cận ngang $y = 2$ và hàm số đồng biến trên từng khoảng xác định nên không có cực trị.}',
  '\\\\end{ex}',
  '',
  '\\\\begin{ex}%[2D1V3-1]',
  'Tìm giá trị lớn nhất $M$ của hàm số $y = -x^2 + 4x + 5$ trên đoạn $[0; 3]$.',
  '\\\\shortans{9}',
  '\\\\loigiai{Ta có $y\\x27 = -2x + 4 = 0 \\\\Leftrightarrow x = 2 \\\\in [0;3]$. Tính $y(0)=5, y(2)=9, y(3)=8 \\\\Rightarrow M = 9$.}',
  '\\\\end{ex}',
].join('\\n');

const PAGE_SIZE = 5;

export function IngestionBoardClient({
  curriculumNodes,
  topicNodes,
  initialExistingHashes,
}: {
  curriculumNodes: TaxonomyNodeOption[];
  topicNodes: TaxonomyNodeOption[];
  initialExistingHashes: string[];
}) {
  const { locale, t } = useAppContext();
  const [sourceTex, setSourceTex] = useState('');
  const [rows, setRows] = useState<StagingRow[]>([]);
  const [existingHashes, setExistingHashes] = useState<Set<string>>(
    () => new Set(initialExistingHashes)
  );
  const [page, setPage] = useState(1);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const defaultCurrId = curriculumNodes[0]?.id ?? '';
  const defaultTopicId = topicNodes[0]?.id ?? '';

  const runParse = (texInput: string) => {
    const batch = parseExTestLatex(texInput);
    const seen = new Set<string>();
    const nextRows: StagingRow[] = batch.items.map((item) => {
      const isDuplicateBatch = seen.has(item.contentHash);
      seen.add(item.contentHash);
      return {
        ...item,
        curriculumNodeId: defaultCurrId,
        topicNodeId: defaultTopicId,
        cognitiveLevel: item.inferredLevel,
        visibilityScope: 'private',
        isDuplicateDb: existingHashes.has(item.contentHash),
        isDuplicateBatch,
      };
    });
    setRows(nextRows);
    setPage(1);
    setBanner(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSourceTex(text);
    runParse(text);
  };

  const handlePasteImage = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const items = Array.from(e.clipboardData.items);
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (!imgItem) return;
    e.preventDefault();

    const file = imgItem.getAsFile();
    if (!file) return;

    setOcrStatus(t('ingest.ocrBusy'));
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      const res = await fetch('/api/ai/ocr-latex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
      });
      const data = (await res.json()) as { latex?: string; error?: string };
      if (!res.ok || !data.latex) {
        setOcrStatus(data.error === 'MISSING_GEMINI_KEY' ? t('ingest.ocrNoKey') : data.error || 'OCR Error');
        return;
      }
      const combined = sourceTex ? \`\${sourceTex}\\n\\n\${data.latex}\` : data.latex;
      setSourceTex(combined);
      runParse(combined);
      setOcrStatus(t('ingest.ocrReady'));
    };
    reader.readAsDataURL(file);
  };

  const updateRow = (index: number, patch: Partial<StagingRow>) => {
    setRows((prev) => prev.map((r) => (r.index === index ? { ...r, ...patch } : r)));
  };

  const handleReplaceSvg = async (rowIndex: number, slotKey: string, file: File) => {
    const rawSvg = await file.text();
    const cleanSvg = sanitizeSvgMarkup(rawSvg);
    setRows((prev) =>
      prev.map((r) =>
        r.index === rowIndex
          ? {
              ...r,
              assets: r.assets.map((a) =>
                a.slotKey === slotKey ? { ...a, svgContent: cleanSvg, renderStatus: 'ready' } : a
              ),
            }
          : r
      )
    );
  };

  const stats = useMemo(() => {
    const valid = rows.filter((r) => r.guardrails.passed && !r.isDuplicateDb && !r.isDuplicateBatch).length;
    const dupes = rows.filter((r) => r.isDuplicateDb || r.isDuplicateBatch).length;
    const assets = rows.reduce((acc, r) => acc + r.assets.length, 0);
    return { total: rows.length, valid, dupes, assets };
  }, [rows]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pagedRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCommitBatch = async () => {
    const committable = rows.filter(
      (r) => r.guardrails.passed && !r.isDuplicateDb && !r.isDuplicateBatch
    );
    if (committable.length === 0) return;

    if (committable.some((r) => !r.curriculumNodeId || !r.topicNodeId)) {
      setBanner({ kind: 'err', text: t('ingest.saveNeedTaxonomy') });
      return;
    }

    setSaving(true);
    setBanner(null);
    try {
      const res = await fetch('/api/lyceum/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceType: 'tex',
          items: committable.map((r) => ({
            rawTex: r.rawTex,
            format: r.format,
            cognitiveLevel: r.cognitiveLevel,
            visibilityScope: r.visibilityScope,
            curriculumNodeId: r.curriculumNodeId,
            topicNodeId: r.topicNodeId,
            stem: r.stem,
            options: r.options,
            solutionTex: r.solutionTex,
            answerKey: r.answerKey,
            assets: r.assets,
          })),
        }),
      });
      const json = (await res.json()) as { savedCount?: number; duplicateHits?: number; error?: string };
      if (!res.ok) {
        setBanner({ kind: 'err', text: json.error || 'Commit failed' });
        return;
      }

      const nextSet = new Set(existingHashes);
      committable.forEach((r) => nextSet.add(r.contentHash));
      setExistingHashes(nextSet);
      setRows((prev) =>
        prev.map((r) => (nextSet.has(r.contentHash) ? { ...r, isDuplicateDb: true } : r))
      );
      setBanner({
        kind: 'ok',
        text: \`\${t('ingest.saveSuccess')} (\${json.savedCount ?? 0})\`,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="al-heading text-[#D4AF37]">{t('ingest.pageTitle')}</h1>
            <p className="al-label mt-1">{t('ingest.pageSubtitle')}</p>
          </div>
          <span className="al-label rounded-full border border-[#1E6F8C] bg-[#0B1320] px-3 py-1 text-[#F1ECE1]">
            {t('ingest.batchRecommendation')}
          </span>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-2.5">
            <label className="al-label block">{t('ingest.sourceLabel')}</label>
            <textarea
              value={sourceTex}
              onChange={(e) => setSourceTex(e.target.value)}
              rows={7}
              placeholder="\\begin{ex} ... \\choice{\\True ...}{...}{...}{...} \\loigiai{...} \\end{ex}"
              className="al-scrollbar w-full rounded-lg border border-[#24324A] bg-[#0B1320] p-3 font-mono text-[13px] text-[#F1ECE1] outline-none focus:border-[#D4AF37]"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => runParse(sourceTex)}
                className="al-label flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320] hover:bg-[#e1be4d]"
              >
                <FileCode2 className="h-4 w-4" />
                {t('ingest.parseNowBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceTex(SAMPLE_EX_TEST);
                  runParse(SAMPLE_EX_TEST);
                }}
                className="al-label flex items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#D4AF37]"
              >
                <Layers className="h-4 w-4 text-[#D4AF37]" />
                {t('ingest.loadSampleBtn')}
              </button>
              <label className="al-label flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#24324A] bg-[#0B1320] px-3.5 py-2 text-[#F1ECE1] hover:border-[#1E6F8C]">
                <Upload className="h-4 w-4 text-[#1E6F8C]" />
                {t('ingest.uploadTexBtn')}
                <input type="file" accept=".tex,.txt" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div
            onPaste={handlePasteImage}
            tabIndex={0}
            className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D4AF37]/50 bg-[#0B1320]/70 p-4 text-center outline-none focus:border-[#D4AF37]"
          >
            <ImageIcon className="h-8 w-8 text-[#D4AF37]" />
            <p className="al-label mt-2.5 text-[#F1ECE1]/90">{t('ingest.pasteImageZone')}</p>
            {ocrStatus && <p className="al-label mt-2 text-[#D4AF37]">{ocrStatus}</p>}
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryTotal')}</div>
          <div className="mt-1 text-2xl font-semibold text-[#F1ECE1]">{stats.total}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryValid')}</div>
          <div className="mt-1 text-2xl font-semibold text-emerald-400">{stats.valid}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryDuplicates')}</div>
          <div className="mt-1 text-2xl font-semibold text-amber-400">{stats.dupes}</div>
        </div>
        <div className="rounded-xl border border-[#24324A] bg-[#131D2E] p-4">
          <div className="al-label">{t('ingest.summaryAssets')}</div>
          <div className="mt-1 text-2xl font-semibold text-[#D4AF37]">{stats.assets}</div>
        </div>
      </div>

      {banner && (
        <div
          className={
            banner.kind === 'ok'
              ? 'al-body rounded-lg border border-emerald-500/50 bg-emerald-950/40 px-4 py-3 text-emerald-200'
              : 'al-body rounded-lg border border-red-500/50 bg-red-950/40 px-4 py-3 text-red-200'
          }
        >
          {banner.text}
        </div>
      )}

      <section className="rounded-xl border border-[#24324A] bg-[#131D2E] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="al-label">{t('ui.scrollHint')}</p>
          <button
            type="button"
            disabled={saving || stats.valid === 0}
            onClick={handleCommitBatch}
            className="al-label flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-4 py-2 font-semibold text-[#0B1320] disabled:opacity-40 hover:bg-[#e1be4d]"
          >
            <Save className="h-4 w-4" />
            {saving ? t('ingest.savingBtn') : \`\${t('ingest.saveBatchBtn')} (\${stats.valid})\`}
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="al-body py-10 text-center text-[#9FB0C8]">{t('ingest.noItemsYet')}</p>
        ) : (
          <>
            <DualHorizontalScrollContainer>
              <table className="w-[1260px] border-collapse text-left align-top">
                <thead>
                  <tr className="border-b border-[#24324A] bg-[#0B1320]">
                    <th className="al-label w-12 px-3 py-2.5">{t('ingest.colIndex')}</th>
                    <th className="al-label w-[460px] px-3 py-2.5">{t('ingest.colPreview')}</th>
                    <th className="al-label w-56 px-3 py-2.5">{t('ingest.colFormat')}</th>
                    <th className="al-label w-64 px-3 py-2.5">{t('ingest.colTaxonomy')}</th>
                    <th className="al-label w-48 px-3 py-2.5">{t('ingest.colLevelScope')}</th>
                    <th className="al-label w-52 px-3 py-2.5">{t('ingest.colStatus')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#24324A]">
                  {pagedRows.map((row) => {
                    const isDupe = row.isDuplicateDb || row.isDuplicateBatch;
                    return (
                      <tr key={row.index} className="hover:bg-[#0B1320]/40">
                        <td className="al-body px-3 py-3 font-semibold text-[#D4AF37]">{row.index}</td>
                        <td className="px-3 py-3">
                          <MathLatexView content={row.stem} assets={row.assets} compact />
                          {row.options.length > 0 && (
                            <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                              {row.options.map((opt, optIdx) => {
                                const isRight =
                                  row.format === 'mcq_4'
                                    ? row.answerKey.correctIndex === optIdx
                                    : Boolean(row.answerKey.correctFlags?.[optIdx]);
                                const prefix =
                                  row.format === 'mcq_4'
                                    ? ['A', 'B', 'C', 'D'][optIdx]
                                    : ['a', 'b', 'c', 'd'][optIdx];
                                return (
                                  <li
                                    key={optIdx}
                                    className={
                                      isRight
                                        ? 'rounded border border-emerald-500/50 bg-emerald-950/30 px-2.5 py-1.5'
                                        : 'rounded border border-[#24324A] bg-[#0B1320]/60 px-2.5 py-1.5'
                                    }
                                  >
                                    <span className="al-label mr-1.5 font-semibold text-[#D4AF37]">
                                      {prefix}.
                                    </span>
                                    <MathLatexView content={opt} assets={row.assets} compact />
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                          {row.assets.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {row.assets.map((a) => (
                                <label
                                  key={a.slotKey}
                                  className="al-label cursor-pointer rounded border border-[#1E6F8C] bg-[#0B1320] px-2 py-1 text-[#F1ECE1] hover:border-[#D4AF37]"
                                >
                                  {t('ingest.uploadSvgBtn')} ({a.slotKey})
                                  <input
                                    type="file"
                                    accept=".svg"
                                    className="hidden"
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleReplaceSvg(row.index, a.slotKey, f);
                                    }}
                                  />
                                </label>
                              ))}
                            </div>
                          )}
                          {row.solutionTex && (
                            <details className="mt-2">
                              <summary className="al-label cursor-pointer text-[#1E6F8C]">
                                {t('ingest.solutionLabel')}
                              </summary>
                              <div className="mt-1.5 rounded border border-[#24324A] bg-[#0B1320]/70 p-2.5">
                                <MathLatexView content={row.solutionTex} assets={row.assets} compact />
                              </div>
                            </details>
                          )}
                        </td>
                        <td className="px-3 py-3 space-y-1.5">
                          <span className="al-label inline-block rounded border border-[#24324A] bg-[#0B1320] px-2 py-0.5 text-[#D4AF37]">
                            {row.format}
                          </span>
                          <div className="al-label text-[#F1ECE1]">
                            {row.format === 'mcq_4' && \`Key: \${row.answerKey.correctLetter ?? 'MISSING'}\`}
                            {row.format === 'true_false' &&
                              \`Key: \${(row.answerKey.correctFlags ?? []).map((v) => (v ? 'Đ' : 'S')).join('-')}\`}
                            {row.format === 'short_answer' && \`Key: \${row.answerKey.shortAnswer ?? 'MISSING'}\`}
                          </div>
                          {row.metadataTag && <div className="al-label">ID: {row.metadataTag}</div>}
                        </td>
                        <td className="px-3 py-3 space-y-2">
                          <select
                            value={row.curriculumNodeId}
                            onChange={(e) => updateRow(row.index, { curriculumNodeId: e.target.value })}
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            {curriculumNodes.map((n) => (
                              <option key={n.id} value={n.id}>
                                {locale === 'vi' ? n.title_vi : n.title_en}
                              </option>
                            ))}
                          </select>
                          <select
                            value={row.topicNodeId}
                            onChange={(e) => updateRow(row.index, { topicNodeId: e.target.value })}
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            {topicNodes.map((n) => (
                              <option key={n.id} value={n.id}>
                                {locale === 'vi' ? n.title_vi : n.title_en}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3 space-y-2">
                          <select
                            value={row.cognitiveLevel}
                            onChange={(e) =>
                              updateRow(row.index, { cognitiveLevel: e.target.value as CognitiveLevel })
                            }
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            <option value="NB">NB</option>
                            <option value="TH">TH</option>
                            <option value="VD">VD</option>
                            <option value="VDC">VDC</option>
                          </select>
                          <select
                            value={row.visibilityScope}
                            onChange={(e) =>
                              updateRow(row.index, { visibilityScope: e.target.value as VisibilityScope })
                            }
                            className="al-label w-full rounded border border-[#24324A] bg-[#0B1320] px-2 py-1.5 text-[#F1ECE1]"
                          >
                            <option value="private">{t('ingest.scopePrivate')}</option>
                            <option value="shared_public">{t('ingest.scopeShared')}</option>
                            <option value="exchange_gated">{t('ingest.scopeExchange')}</option>
                          </select>
                        </td>
                        <td className="px-3 py-3 space-y-1.5">
                          {isDupe ? (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-amber-950/60 px-2 py-0.5 text-amber-300">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {t('ingest.statusDuplicate')}
                            </span>
                          ) : row.guardrails.passed ? (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-emerald-950/60 px-2 py-0.5 text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t('ingest.statusOk')}
                            </span>
                          ) : (
                            <span className="al-label inline-flex items-center gap-1 rounded bg-red-950/60 px-2 py-0.5 text-red-300">
                              <ShieldAlert className="h-3.5 w-3.5" />
                              {t('ingest.statusError')}
                            </span>
                          )}
                          <div className="al-label font-mono text-[11px]">
                            SHA: {row.contentHash.slice(0, 12)}…
                          </div>
                          {row.guardrails.errors.map((err, i) => (
                            <p key={i} className="al-label text-red-300">
                              • {err}
                            </p>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </DualHorizontalScrollContainer>

            <CenteredNumericPagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(lyceum)/lyceum/ingest/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import {
  IngestionBoardClient,
  type TaxonomyNodeOption,
} from '@/components/lyceum/IngestionBoardClient';

export default async function LyceumIngestPage() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [currRes, topicRes, hashRes] = await Promise.all([
    supabase
      .from('curriculum_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('sort_order', { ascending: true }),
    supabase
      .from('topic_nodes')
      .select('id, path_slug, node_type, title_vi, title_en')
      .order('path_slug', { ascending: true }),
    supabase.from('question_bank').select('content_hash').limit(2000),
  ]);

  return (
    <IngestionBoardClient
      curriculumNodes={(currRes.data ?? []) as TaxonomyNodeOption[]}
      topicNodes={(topicRes.data ?? []) as TaxonomyNodeOption[]}
      initialExistingHashes={(hashRes.data ?? []).map((r) => r.content_hash)}
    />
  );
}
`
);

// ============================================================================
// 8. GAN NUT MO SAN KIEM DUYET TREN TRANG /LYCEUM
// ============================================================================
writeUtf8(
    'src/components/lyceum/LyceumActionsBar.tsx',
    `'use client';

import Link from 'next/link';
import { FileCode2 } from 'lucide-react';
import { useAppContext } from '@/i18n/AppProviders';

export function LyceumActionsBar() {
  const { t } = useAppContext();
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href="/lyceum/ingest"
        className="al-label inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 font-semibold text-[#0B1320] hover:bg-[#e1be4d]"
      >
        <FileCode2 className="h-4 w-4" />
        {t('ingest.openIngestBtn')}
      </Link>
    </div>
  );
}
`
);

writeUtf8(
    'src/app/(lyceum)/lyceum/page.tsx',
    `import { createClient } from '@/lib/supabase/server';
import { getServerSession } from '@/lib/auth/session';
import { canAccessZone } from '@/lib/auth/rbac';
import { AccessDeniedCard } from '@/components/auth/AccessDeniedCard';
import { MetricsShellClient } from '@/components/zones/MetricsShellClient';
import { LyceumActionsBar } from '@/components/lyceum/LyceumActionsBar';

export default async function LyceumPage() {
  const session = await getServerSession();
  if (!canAccessZone(session.role, 'lyceum')) {
    return <AccessDeniedCard />;
  }

  const supabase = await createClient();
  const [qRes, mRes, cRes, tRes] = await Promise.all([
    supabase.from('question_bank').select('id', { count: 'exact', head: true }),
    supabase.from('exam_matrices').select('id', { count: 'exact', head: true }),
    supabase.from('curriculum_nodes').select('id', { count: 'exact', head: true }),
    supabase.from('topic_nodes').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <div className="space-y-6">
      <LyceumActionsBar />
      <MetricsShellClient
        titleKey="zones.lyceumTitle"
        subtitleKey="zones.lyceumSubtitle"
        metrics={[
          { labelKey: 'zones.lyceumQuestions', value: qRes.count ?? 0 },
          { labelKey: 'zones.lyceumMatrices', value: mRes.count ?? 0 },
          { labelKey: 'zones.lyceumCurriculum', value: cRes.count ?? 0 },
          { labelKey: 'zones.lyceumTopics', value: tRes.count ?? 0 },
        ]}
      />
    </div>
  );
}
`
);

// ============================================================================
// 9. BO KIEM THU VITEST DAY DU CHO LATEX-ENGINE (8 CA KIEM THU)
// ============================================================================
writeUtf8(
    'tests/latex-engine/parser.test.ts',
    `import crypto from 'node:crypto';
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

  it('parses \\\\choice with nested braces, metadata ID and \\\\loigiai', () => {
    const tex = [
      '\\\\begin{ex}%[2D1N1-1]',
      'Giá trị của $I = \\\\int_0^1 x^2 \\\\,dx$ bằng',
      '\\\\choice',
      '{\\\\True $\\\\dfrac{1}{3}$}',
      '{$\\\\dfrac{1}{2}$}',
      '{$1$}',
      '{$3$}',
      '\\\\loigiai{Ta có $I = \\\\left.\\\\dfrac{x^3}{3}\\\\right|_0^1 = \\\\dfrac{1}{3}$.}',
      '\\\\end{ex}',
    ].join('\\n');

    const batch = parseExTestLatex(tex);
    expect(batch.items).toHaveLength(1);
    const q = batch.items[0];
    expect(q.format).toBe('mcq_4');
    expect(q.inferredLevel).toBe('NB');
    expect(q.metadataTag).toBe('2D1N1-1');
    expect(q.options).toEqual(['$\\\\dfrac{1}{3}$', '$\\\\dfrac{1}{2}$', '$1$', '$3$']);
    expect(q.answerKey.correctLetter).toBe('A');
    expect(q.guardrails.passed).toBe(true);
  });

  it('parses \\\\choiceTF with multiple \\\\True flags without requiring \\\\False', () => {
    const tex = [
      '\\\\begin{ex}[VD]',
      'Cho hàm số $y = x^2$.',
      '\\\\choiceTF[t]',
      '{\\\\True $y(0) = 0$}',
      '{$y(-1) = -1$}',
      '{\\\\True $y(2) = 4$}',
      '{Đạo hàm $y\\x27(1) = 3$}',
      '\\\\loigiai{Mệnh đề a, c đúng.}',
      '\\\\end{ex}',
    ].join('\\n');

    const batch = parseExTestLatex(tex);
    const q = batch.items[0];
    expect(q.format).toBe('true_false');
    expect(q.inferredLevel).toBe('VD');
    expect(q.answerKey.correctFlags).toEqual([true, false, true, false]);
    expect(q.guardrails.passed).toBe(true);
  });

  it('parses \\\\shortans and strips surrounding $ delimiters', () => {
    const tex = '\\\\begin{ex}%[2D1C2-3]Tính $2+3$.\\\\shortans[oly]{$5$}\\\\loigiai{Bằng 5.}\\\\end{ex}';
    const batch = parseExTestLatex(tex);
    const q = batch.items[0];
    expect(q.format).toBe('short_answer');
    expect(q.inferredLevel).toBe('VDC');
    expect(q.answerKey.shortAnswer).toBe('5');
    expect(q.guardrails.passed).toBe(true);
  });

  it('freezes tkz-tab and pgfplots verbatim into question_assets and restores losslessly', () => {
    const tkzBlock = [
      '\\\\begin{tikzpicture}',
      '\\\\tkzTabInit{$x$/0.6,$y\\x27$/0.6,$y$/2}{$-\\\\infty$,$0$,$+\\\\infty$}',
      '\\\\tkzTabLine{,-,0,+,}',
      '\\\\end{tikzpicture}',
    ].join('\\n');

    const pgfBlock = [
      '\\\\begin{tikzpicture}',
      '\\\\begin{axis} \\\\addplot {x^2}; \\\\end{axis}',
      '\\\\end{tikzpicture}',
    ].join('\\n');

    const tex = \`\\\\begin{ex}Đề bài:\\n\${tkzBlock}\\nĐồ thị:\\n\${pgfBlock}\\n\\\\shortans{0}\\\\loigiai{Xem hình.}\\\\end{ex}\`;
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
    const a = '\\\\begin{ex}% comment 1\\nTính $1+1$.\\\\shortans{2}\\\\end{ex}';
    const b = '\\\\begin{ex}   Tính   $1+1$.  % comment 2\\n\\\\shortans{2}\\\\end{ex}';
    expect(computeQuestionContentHash(a)).toBe(computeQuestionContentHash(b));

    const batch = parseExTestLatex(\`\${a}\\n\${b}\`);
    expect(batch.internalDuplicateHashes).toHaveLength(1);
  });

  it('catches unbalanced braces, missing \\\\True and unclosed math via Guardrails', () => {
    const broken = '\\\\begin{ex}Cho $x = \\\\dfrac{1{2} \\\\choice{1}{2}{3}{4}\\\\end{ex}';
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
`
);

console.log('\n=== HOAN TAT SINH BO TEP BUOC 5 ===');