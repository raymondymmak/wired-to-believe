import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  alignSentences,
  compareEssays,
  splitSentences,
  wordDiffMarks,
  type RevisionCounts,
} from "../lib/revision-diff";

// Expected counts are computed from the current manuscripts. If a draft or
// final is edited, this test fails until the new numbers are recorded here —
// the summary line on the page is always computed from the text at build time.
const EXPECTED: Record<string, RevisionCounts> = {
  "project-1": { unchanged: 22, edited: 25, added: 43, removed: 82 },
  "project-2": { unchanged: 79, edited: 12, added: 0, removed: 2 },
};

function proseSentences(slug: string, original: boolean) {
  const markdown = readFileSync(
    join(process.cwd(), "data", `${slug}${original ? "-original" : ""}.md`),
    "utf8",
  );
  const [, ...body] = markdown.trim().split("\n");
  return body
    .join("\n")
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(
      (paragraph) =>
        paragraph !== "———" &&
        !paragraph.startsWith("Penn Jillette's Amazing") &&
        !paragraph.startsWith("Selective Attention Test") &&
        !paragraph.startsWith("selective attention test") &&
        !paragraph.startsWith("A type of joss paper bag") &&
        !paragraph.startsWith("A group of people burn") &&
        !paragraph.startsWith("Paper offerings inspired") &&
        !paragraph.startsWith("The Internet Memorial Service"),
    )
    .flatMap(splitSentences);
}

test("sentence splitter keeps citations attached and drops markdown emphasis", () => {
  assert.deepEqual(
    splitSentences("One sentence here. *Emphasised* words follow (Kuhn 3). U.S. examples differ."),
    ["One sentence here.", "Emphasised words follow (Kuhn 3).", "U.S. examples differ."],
  );
});

test("alignSentences anchors exact sentences and pairs near matches", () => {
  const rows = alignSentences(
    ["Same sentence.", "The quick brown fox jumps over the lazy dog.", "Gone entirely now."],
    ["Same sentence.", "The quick brown fox leaps over the lazy dog.", "Brand new wording here."],
  );
  assert.deepEqual(
    rows.map((row) => row.kind),
    ["unchanged", "edited", "removed", "added"],
  );
});

for (const slug of ["project-1", "project-2"] as const) {
  test(`${slug}: revision counts match the manuscripts`, () => {
    const original = proseSentences(slug, true);
    const final = proseSentences(slug, false);
    const rows = alignSentences(original, final);
    const counts: RevisionCounts = { unchanged: 0, edited: 0, added: 0, removed: 0 };
    for (const row of rows) counts[row.kind] += 1;
    assert.deepEqual(counts, EXPECTED[slug]);
    assert.equal(counts.unchanged + counts.edited + counts.added, final.length);
    assert.equal(counts.unchanged + counts.edited + counts.removed, original.length);
    const { counts: viaBlocks } = compareEssays(
      original.map((text) => ({ type: "prose" as const, text })),
      final.map((text) => ({ type: "prose" as const, text })),
    );
    assert.deepEqual(viaBlocks, EXPECTED[slug]);
  });
}

test("wordDiffMarks marks changed words and keeps shared ones", () => {
  const { original, originalChanged, final, finalChanged } = wordDiffMarks(
    "the quick brown fox",
    "the quick red fox",
  );
  assert.equal(original.join(""), "the quick brown fox");
  assert.equal(final.join(""), "the quick red fox");
  assert.equal(original[original.indexOf("brown")], "brown");
  assert.equal(originalChanged[original.indexOf("brown")], true);
  assert.equal(finalChanged[final.indexOf("red")], true);
  assert.equal(originalChanged[original.indexOf("quick")], false);
  assert.equal(finalChanged[final.indexOf("quick")], false);
});
