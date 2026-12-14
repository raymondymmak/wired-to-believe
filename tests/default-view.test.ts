import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

function builtHtml(relPath: string) {
  const path = join(process.cwd(), "out", relPath);
  assert.ok(existsSync(path), `built page missing at ${path} — run npm run build first`);
  return readFileSync(path, "utf8");
}

function essayBodyText(html: string) {
  const start = html.indexOf('id="essay-body">');
  assert.ok(start >= 0, "essay body not found");
  const afterBody = html.slice(start);
  const citeAt = afterBody.indexOf('<section class="citation-section"');
  const end = citeAt;
  assert.ok(end > 0, "essay body end not found");
  let segment = afterBody.slice(0, end);
  segment = segment.replace(/<script[\s\S]*?<\/script>/g, "");
  segment = segment.replace(/<\/(p|div|figure|figcaption|h\d|li)>/g, " ");
  segment = segment.replace(/<[^>]+>/g, "");
  segment = segment
    .split("&#x27;")
    .join("'")
    .split("&quot;")
    .join('"')
    .split("&amp;")
    .join("&")
    .split("&lt;")
    .join("<")
    .split("&gt;")
    .join(">")
    .split("<!-- -->")
    .join("");
  segment = segment.slice(segment.indexOf(">") + 1);
  return segment.replace(/\s+/g, " ").trim().replace(/\s+([,.;:!?])/g, "$1");
}

function finalEssayText(slug: string) {
  const markdown = readFileSync(join(process.cwd(), "data", `${slug}.md`), "utf8");
  const [, ...body] = markdown.trim().split("\n");
  const paragraphs = body
    .join("\n")
    .trim()
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const isVideoCaption = (paragraph: string) =>
    slug === "project-1" &&
    (paragraph.toLowerCase().startsWith("penn jillette's amazing rope trick") ||
      paragraph.toLowerCase().startsWith("selective attention test"));
  return paragraphs
    .map((paragraph) => {
      if (paragraph === "———") return "———";
      if (isVideoCaption(paragraph)) return `${paragraph} Watch on YouTube`;
      return paragraph
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*/g, "")
        .replace(/\s+/g, " ")
        .trim();
    })
    .join(" ");
}

for (const slug of ["project-1", "project-2", "project-3"]) {
  test(`${slug}: final page shows the essay unchanged with no comparison control`, () => {
    const html = builtHtml(`${slug}.html`);
    assert.equal(essayBodyText(html), finalEssayText(slug));
    assert.doesNotMatch(html, /process-revision|Compare sentence by sentence|Compare with original draft/);
    assert.match(html, /Print \/ Save as PDF/);
  });
}

test("process pages carry the Final vs. original draft section with counts", () => {
  const expected: Record<string, string> = {
    "project-1": "22",
    "project-2": "79",
  };
  for (const slug of ["project-1", "project-2"] as const) {
    const html = builtHtml(`${slug}/process.html`);
    assert.match(html, /Final vs\. original draft/);
    assert.match(html, new RegExp(`${expected[slug]}<!-- --> sentences kept|${expected[slug]} sentences kept`));
    assert.match(html, /Print \/ Save as PDF/);
    assert.match(html, new RegExp(`href="/${slug}/original"`));
    assert.match(html, new RegExp(`href="/${slug}"`));
  }
  const p3 = builtHtml("project-3/process.html");
  assert.doesNotMatch(p3, /Final vs\. original draft/);
  assert.match(p3, /Print \/ Save as PDF/);
});

test("print button appears on printable routes and not on home", () => {
  for (const rel of [
    "project-1.html",
    "project-2.html",
    "project-3.html",
    "project-1/original.html",
    "project-2/original.html",
    "reflection.html",
    "about.html",
  ]) {
    assert.match(builtHtml(rel), /Print \/ Save as PDF/, rel);
  }
  assert.doesNotMatch(builtHtml("index.html"), /Print \/ Save as PDF/);
});

test("git diff is empty for manuscript data files", () => {
  const out = execFileSync("git", ["diff", "--name-only", "HEAD", "--", "data/"], {
    encoding: "utf8",
  }).trim();
  assert.equal(out, "", `manuscript files changed:\n${out}`);
});
