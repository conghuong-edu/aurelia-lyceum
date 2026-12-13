import type { AssetType, QuestionAssetDraft } from './types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanMathLabel(raw: string): string {
  return raw
    .replace(/\$/g, '')
    .replace(/\\infty/g, '∞')
    .replace(/\\pm/g, '±')
    .replace(/\\to/g, '→')
    .replace(/\\pi/g, 'π')
    .replace(/[{}]/g, '')
    .trim();
}

function detectAssetType(tikzSource: string): AssetType {
  if (/\\tkzTab(?:Init|Line|Var|Val|Ima)/.test(tikzSource)) {
    return 'tkz_tab';
  }
  if (/\\begin\{axis\}/.test(tikzSource)) {
    return 'pgfplots';
  }
  return 'tikz';
}

function buildTkzTabSvg(source: string, slotKey: string): string {
  const xRowMatch = source.match(/\\tkzTabInit(?:\[[^\]]*\])?\{[^}]*\}\{([^}]*)\}/);
  const lineMatch = source.match(/\\tkzTabLine\{([^}]*)\}/);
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
      return `<text x="${cx}" y="32" fill="#F1ECE1" font-size="13" text-anchor="middle">${escapeXml(pt)}</text>`;
    })
    .join('');

  const signNodesSvg = signs
    .map((sgn, idx) => {
      const ratio = signs.length > 1 ? idx / (signs.length - 1) : 0.5;
      const cx = Math.round(leftCol + 16 + ratio * (plotWidth - 32));
      const color = sgn === '0' || sgn === 'd' ? '#E6C24A' : '#F1ECE1';
      return `<text x="${cx}" y="70" fill="${color}" font-size="13" text-anchor="middle">${escapeXml(sgn)}</text>`;
    })
    .join('');

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="w-full max-w-[560px] rounded-lg border border-[#24324A] bg-[#0B1320]">`,
    `<rect x="0" y="0" width="${width}" height="${height}" fill="#0B1320" />`,
    `<line x1="10" y1="46" x2="${width - 10}" y2="46" stroke="#24324A" stroke-width="1.2" />`,
    `<line x1="10" y1="84" x2="${width - 10}" y2="84" stroke="#24324A" stroke-width="1.2" />`,
    `<line x1="${leftCol}" y1="10" x2="${leftCol}" y2="${height - 12}" stroke="#24324A" stroke-width="1.2" />`,
    '<text x="42" y="32" fill="#E6C24A" font-size="13" font-weight="600" text-anchor="middle">x</text>',
    '<text x="42" y="70" fill="#E6C24A" font-size="13" font-weight="600" text-anchor="middle">y&apos;</text>',
    '<text x="42" y="130" fill="#E6C24A" font-size="13" font-weight="600" text-anchor="middle">y</text>',
    xNodesSvg,
    signNodesSvg,
    `<path d="M ${leftCol + 20} 145 L ${leftCol + Math.round(plotWidth * 0.34)} 102 L ${leftCol + Math.round(plotWidth * 0.66)} 145 L ${width - 28} 102" fill="none" stroke="#1E6F8C" stroke-width="2" />`,
    `<text x="${width - 14}" y="${height - 6}" fill="#9FB0C8" font-size="10.5" text-anchor="end">${escapeXml(slotKey)} · tkz-tab SVG (2-tier)</text>`,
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
    '<path d="M 75 135 Q 150 30 210 92 T 345 48" fill="none" stroke="#E6C24A" stroke-width="2.2" />',
    `<text x="16" y="22" fill="#E6C24A" font-size="12" font-weight="600">${escapeXml(slotKey)}</text>`,
    `<text x="404" y="168" fill="#9FB0C8" font-size="11" text-anchor="end">${escapeXml(label)}</text>`,
    '</svg>',
  ].join('');
}

export function freezeGraphicsAssets(
  text: string,
  existingCount = { tab: 0, fig: 0 }
): { text: string; assets: QuestionAssetDraft[] } {
  const assets: QuestionAssetDraft[] = [];
  const regex = /\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g;

  const replaced = text.replace(regex, (match) => {
    const assetType = detectAssetType(match);
    let slotKey: string;
    if (assetType === 'tkz_tab') {
      existingCount.tab += 1;
      slotKey = `TAB_${existingCount.tab}`;
    } else {
      existingCount.fig += 1;
      slotKey = `FIG_${existingCount.fig}`;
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

    return `[[ASSET:${slotKey}]]`;
  });

  return { text: replaced, assets };
}

export function restoreFrozenAssets(
  text: string,
  assets: Pick<QuestionAssetDraft, 'slotKey' | 'latexSource'>[]
): string {
  let restored = text;
  for (const asset of assets) {
    restored = restored.split(`[[ASSET:${asset.slotKey}]]`).join(asset.latexSource);
  }
  return restored;
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, '')
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
