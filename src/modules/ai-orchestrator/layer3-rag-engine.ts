import type { RagDocument, RagHit } from './types';

function normalizeTokens(raw: string): string[] {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 2);
}

/**
 * Ham nhung xac dinh 64 chieu (0d) giup tinh Cosine Similarity ngay ca khi chua co quota Embedding API.
 * Neu topic_nodes.embedding tu pgvector da ton tai va khop so chieu, he thong uu tien dung truc tiep.
 */
export function embedTextDeterministic(text: string, dims = 64): number[] {
  const vec = new Array<number>(dims).fill(0);
  const tokens = normalizeTokens(text);
  for (const tok of tokens) {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i += 1) {
      h ^= tok.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % dims;
    vec[idx] += 1;
    // Bo sung bigram ki tu de bat cac tu khoa gan nghia
    if (tok.length >= 4) {
      const idx2 = Math.abs(h >>> 5) % dims;
      vec[idx2] += 0.5;
    }
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export function retrieveTopRagHits(
  query: string,
  documents: RagDocument[],
  locale: 'vi' | 'en',
  topK = 3,
  minScore = 0.08
): RagHit[] {
  if (!documents.length || !query.trim()) return [];
  const qVec = embedTextDeterministic(query, 64);
  const qTokens = new Set(normalizeTokens(query));

  const scored: RagHit[] = [];
  for (const doc of documents) {
    const combinedText = [doc.slug, doc.titleVi, doc.titleEn, doc.body].join(' ');
    const dVec =
      Array.isArray(doc.embedding) && doc.embedding.length === qVec.length
        ? doc.embedding
        : embedTextDeterministic(combinedText, 64);

    let score = cosineSimilarity(qVec, dVec);

    // Bonus nhe khi trung khop truc tiep tu khoa chuyen de
    const docTokens = normalizeTokens(combinedText);
    let overlap = 0;
    for (const t of docTokens) {
      if (qTokens.has(t)) overlap += 1;
    }
    if (overlap > 0) {
      score = Math.min(1, score + Math.min(0.25, overlap * 0.06));
    }

    if (score >= minScore) {
      scored.push({
        id: doc.id,
        sourceType: doc.sourceType,
        slug: doc.slug,
        title: locale === 'vi' ? doc.titleVi : doc.titleEn,
        score: Number(score.toFixed(3)),
        snippet: doc.body.slice(0, 160),
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, topK);
}
