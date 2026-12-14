export type DiffBlock = { type: "prose"; text: string } | { type: string };

export type RevisionRow =
  | { kind: "unchanged"; original: string; final: string }
  | { kind: "edited"; original: string; final: string }
  | { kind: "added"; final: string }
  | { kind: "removed"; original: string };

export type RevisionCounts = { unchanged: number; edited: number; added: number; removed: number };

export const EDITED_THRESHOLD = 0.45;

const sentenceSegmenter = new Intl.Segmenter("en", { granularity: "sentence" });

export function splitSentences(text: string): string[] {
  return Array.from(sentenceSegmenter.segment(text))
    .map((part) => part.segment.trim().replace(/\*/g, ""))
    .filter(Boolean);
}

const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

function wordTokens(text: string): string[] {
  return normalize(text).toLowerCase().match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) ?? [];
}

function diceSimilarity(a: string, b: string): number {
  const left = wordTokens(a);
  const right = wordTokens(b);
  if (!left.length || !right.length) return 0;
  const counts = new Map<string, number>();
  for (const token of left) counts.set(token, (counts.get(token) ?? 0) + 1);
  let shared = 0;
  for (const token of right) {
    const available = counts.get(token) ?? 0;
    if (available > 0) {
      shared += 1;
      counts.set(token, available - 1);
    }
  }
  return (2 * shared) / (left.length + right.length);
}

function exactAnchors(original: string[], final: string[]): Array<[number, number]> {
  const rows = original.length;
  const cols = final.length;
  const dp: number[][] = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      dp[i][j] =
        normalize(original[i]) === normalize(final[j])
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const pairs: Array<[number, number]> = [];
  let i = 0;
  let j = 0;
  while (i < rows && j < cols) {
    if (normalize(original[i]) === normalize(final[j])) {
      pairs.push([i, j]);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return pairs;
}

export function alignSentences(
  original: string[],
  final: string[],
  threshold: number = EDITED_THRESHOLD,
): RevisionRow[] {
  const rows: RevisionRow[] = [];
  let originalIndex = 0;
  let finalIndex = 0;

  const flushGap = (originalEnd: number, finalEnd: number) => {
    const originalGap = original.slice(originalIndex, originalEnd);
    const finalGap = final.slice(finalIndex, finalEnd);
    const candidates: Array<{ score: number; original: number; final: number }> = [];
    originalGap.forEach((originalText, x) => {
      finalGap.forEach((finalText, y) => {
        candidates.push({ score: diceSimilarity(originalText, finalText), original: x, final: y });
      });
    });
    candidates.sort((a, b) => b.score - a.score || a.original - b.original || a.final - b.final);
    const pairedOriginal = new Set<number>();
    const pairedFinal = new Set<number>();
    for (const candidate of candidates) {
      if (candidate.score < threshold) break;
      if (pairedOriginal.has(candidate.original) || pairedFinal.has(candidate.final)) continue;
      pairedOriginal.add(candidate.original);
      pairedFinal.add(candidate.final);
      rows.push({
        kind: "edited",
        original: originalGap[candidate.original],
        final: finalGap[candidate.final],
      });
    }
    originalGap.forEach((text, x) => {
      if (!pairedOriginal.has(x)) rows.push({ kind: "removed", original: text });
    });
    finalGap.forEach((text, y) => {
      if (!pairedFinal.has(y)) rows.push({ kind: "added", final: text });
    });
  };

  for (const [originalAt, finalAt] of [...exactAnchors(original, final), [original.length, final.length] as [number, number]]) {
    flushGap(originalAt, finalAt);
    if (originalAt < original.length) {
      rows.push({ kind: "unchanged", original: original[originalAt], final: final[finalAt] });
    }
    originalIndex = originalAt + 1;
    finalIndex = finalAt + 1;
  }
  return rows;
}

export function compareEssays(
  originalBlocks: DiffBlock[],
  finalBlocks: DiffBlock[],
): { rows: RevisionRow[]; counts: RevisionCounts } {
  const sentencesOf = (blocks: DiffBlock[]) =>
    blocks.flatMap((block) =>
      block.type === "prose" ? splitSentences((block as { text: string }).text) : [],
    );
  const rows = alignSentences(sentencesOf(originalBlocks), sentencesOf(finalBlocks));
  const counts: RevisionCounts = { unchanged: 0, edited: 0, added: 0, removed: 0 };
  for (const row of rows) counts[row.kind] += 1;
  return { rows, counts };
}

export function tokenizeForWordDiff(text: string): string[] {
  return text.match(/\s+|[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]+/gu) ?? [];
}

export function wordDiffMarks(
  original: string,
  final: string,
): { original: string[]; originalChanged: boolean[]; final: string[]; finalChanged: boolean[] } {
  const left = tokenizeForWordDiff(original);
  const right = tokenizeForWordDiff(final);
  const rows = left.length;
  const cols = right.length;
  const dp: number[][] = Array.from({ length: rows + 1 }, () => new Array<number>(cols + 1).fill(0));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      dp[i][j] = left[i] === right[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const originalChanged: boolean[] = [];
  const finalChanged: boolean[] = [];
  let i = 0;
  let j = 0;
  while (i < rows && j < cols) {
    if (left[i] === right[j]) {
      originalChanged.push(false);
      finalChanged.push(false);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      originalChanged.push(true);
      i += 1;
    } else {
      finalChanged.push(true);
      j += 1;
    }
  }
  while (i < rows) {
    originalChanged.push(true);
    i += 1;
  }
  while (j < cols) {
    finalChanged.push(true);
    j += 1;
  }
  return { original: left, originalChanged, final: right, finalChanged };
}
