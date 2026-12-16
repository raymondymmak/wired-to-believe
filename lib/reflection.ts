import { readFileSync } from "node:fs";
import { join } from "node:path";

const segmenter = new Intl.Segmenter("en", { granularity: "word" });

export function countWords(text: string) {
  return Array.from(segmenter.segment(text)).filter((part) => part.isWordLike).length;
}

export function highlightSegments(text: string) {
  const parts = text.split("==");
  if (parts.length % 2 === 0) throw new Error("Unbalanced == highlight marks");
  return parts.flatMap((part, index) =>
    part.length === 0 ? [] : [{ highlighted: index % 2 === 1, text: part }],
  );
}

type Comparison = { before: string[]; after: string };

export type ReflectionBlock =
  | { type: "prose"; text: string }
  | { type: "embed"; url: string; caption: string }
  | { type: "comparison"; pair: "03" | "04"; caption: string; before: string[]; after: string };

function loadComparisons(): Record<"03" | "04", Comparison> {
  const parsed = JSON.parse(readFileSync(join(process.cwd(), "data", "reflection-comparisons.json"), "utf8")) as Record<
    string,
    Comparison
  >;
  for (const pair of ["03", "04"] as const) {
    const entry = parsed[pair];
    if (!entry || entry.before.length === 0 || !entry.after.includes("==")) {
      throw new Error(`Missing before/after text for reflection comparison ${pair}`);
    }
    highlightSegments(entry.after);
  }
  return parsed as Record<"03" | "04", Comparison>;
}

function captioned(chunk: string) {
  const lines = chunk.split("\n");
  if (lines.length !== 2 || !lines[1].startsWith("Caption: ")) {
    throw new Error(`Expected a Caption line under: ${lines[0]}`);
  }
  return { first: lines[0], caption: lines[1].slice("Caption: ".length) };
}

export function getReflection() {
  const comparisons = loadComparisons();
  const raw = readFileSync(join(process.cwd(), "data", "reflection.md"), "utf8").replace(/\n$/, "");
  const blocks = raw.split("\n\n").map<ReflectionBlock>((chunk) => {
    if (chunk.startsWith("[[EMBED X POST:")) {
      const { first, caption } = captioned(chunk);
      const url = first.match(/^\[\[EMBED X POST:\s+(\S+)\s*\]\]$/)?.[1];
      if (!url) throw new Error(`Unreadable X post placeholder: ${first}`);
      return { type: "embed", url, caption };
    }
    if (chunk.startsWith("[[HTML BEFORE/AFTER COMPARISON:")) {
      const { first, caption } = captioned(chunk);
      const pair = first.match(/^\[\[HTML BEFORE\/AFTER COMPARISON: pair (03|04)\b/)?.[1] as "03" | "04" | undefined;
      if (!pair) throw new Error(`Unreadable comparison placeholder: ${first}`);
      return { type: "comparison", pair, caption, ...comparisons[pair] };
    }
    if (chunk.startsWith("[[") || chunk.includes("\n")) {
      throw new Error(`Unrecognised reflection block: ${chunk.slice(0, 80)}`);
    }
    return { type: "prose", text: chunk };
  });

  const wordCount = blocks.reduce(
    (total, block) => (block.type === "prose" ? total + countWords(block.text) : total),
    0,
  );

  return { blocks, wordCount };
}
