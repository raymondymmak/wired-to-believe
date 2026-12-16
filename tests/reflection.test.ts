import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { getReflection, highlightSegments } from "../lib/reflection";

const PROSE_SHA256 = "32afce3a4582d340991c08ec59414f74763719c169a6b22cd095a14fb6376354";

test("reflection prose is the final essay, verbatim, with figures in place", () => {
  const { blocks, wordCount } = getReflection();
  const prose = blocks.filter((block) => block.type === "prose").map((block) => block.text);
  assert.equal(prose.length, 9);
  assert.equal(createHash("sha256").update(prose.join("\n\n")).digest("hex"), PROSE_SHA256);
  assert.equal(wordCount, 784);
  assert.match(prose[5], /analysing readings/);
  assert.match(prose[6], /I learnt how/);
  assert.match(prose[6], /specialising in one topic/);
  assert.match(prose[8], /Emphasise your own learning experience/);
  assert.equal(
    blocks.map((block) => (block.type === "comparison" ? `comparison ${block.pair}` : block.type)).join(", "),
    "prose, prose, prose, prose, prose, embed, prose, prose, comparison 03, prose, comparison 04, prose",
  );

  const embed = blocks.find((block) => block.type === "embed");
  assert.ok(embed && embed.type === "embed");
  assert.equal(embed.url, "https://x.com/vivianmshen/status/2128979534322253845");
  assert.equal(embed.caption, "X/Twitter post from a partner at YC");

  const pair03 = blocks.find((block) => block.type === "comparison" && block.pair === "03");
  const pair04 = blocks.find((block) => block.type === "comparison" && block.pair === "04");
  assert.ok(pair03 && pair03.type === "comparison");
  assert.ok(pair04 && pair04.type === "comparison");
  assert.equal(pair03.before.length, 6);
  assert.equal(pair04.before.length, 1);
  assert.equal(
    pair03.caption,
    "Cuts the multi-viewpoint analysis of why we welcome deception in magic, combining the short one-source paragraphs into one paragraph that ends on a clear claim.",
  );
  assert.equal(
    pair04.caption,
    "Among other changes, I dropped the circular closing line and made it link to my next section.",
  );
  assert.ok(pair03.before[0].startsWith("Deception is a core identity of magic. Penn & Teller"));
  assert.match(highlightSegments(pair03.after).map((segment) => (segment.highlighted ? `[${segment.text}]` : segment.text)).join(""), /In \[fact, the audience is more interested in experiencing mysteries rather than solving them:\] 60%/);
  assert.match(
    highlightSegments(pair04.after).map((segment) => (segment.highlighted ? `[${segment.text}]` : segment.text)).join(""),
    /lied\] 2\.18 times within 10 minutes of conversation \(Kuhn 6\) - \[but\] we sometimes turn a blind eye \[if\] our interests align/,
  );
});

test("built reflection page renders the essay, embed, and highlighted comparisons", () => {
  const path = join(process.cwd(), "out", "reflection.html");
  assert.ok(existsSync(path), "built reflection page missing — run npm run build first");
  const html = readFileSync(path, "utf8");
  assert.match(html, /platform\.twitter\.com\/widgets\.js/);
  assert.match(html, /class="twitter-tweet"/);
  assert.match(html, /https:\/\/x\.com\/vivianmshen\/status\/2128979534322253845/);
  assert.match(html, /X\/Twitter post from a partner at YC/);
  assert.match(html, /View on X/);
  assert.match(html, /analysing readings/);
  assert.match(html, /specialising in one topic/);
  assert.match(html, /Emphasise your own learning experience/);
  assert.match(html, /Before · Original Essay I/);
  assert.match(html, /After · Revised Essay I/);
  assert.match(html, /<mark>/);
  assert.doesNotMatch(html, /==/);
  assert.match(html, /Penn &amp; Teller/);
  assert.match(html, /We don’t object to deception, we only object to deception we didn’t agree to\./);
  assert.match(html, /Yellow highlight marks new or changed text\./);
  assert.doesNotMatch(html, /Letter to Sloan|voice typing|As you look back on the semester/);
  assert.match(html, /<h1>Reflection<\/h1>/);
});
