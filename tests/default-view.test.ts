import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

function builtHtml(slug: string) {
  const path = join(process.cwd(), "out", `${slug}.html`);
  assert.ok(existsSync(path), `built page missing at ${path} — run npm run build first`);
  return readFileSync(path, "utf8");
}

function essayBodyText(html: string) {
  const start = html.indexOf('id="essay-body">');
  assert.ok(start >= 0, "essay body not found");
  const afterBody = html.slice(start);
  const compareAt = afterBody.indexOf('<section class="revision-compare');
  const citeAt = afterBody.indexOf('<section class="citation-section"');
  const end = compareAt >= 0 ? compareAt : citeAt;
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
  test(`${slug}: default view shows the final essay unchanged`, () => {
    const html = builtHtml(slug);
    assert.equal(essayBodyText(html), finalEssayText(slug));
    if (slug !== "project-3") {
      assert.match(html, /Compare with original draft/);
      assert.match(html, /sentences unchanged, <!-- -->|sentences unchanged,/);
    } else {
      assert.doesNotMatch(html, /Compare with original draft/);
    }
  });
}

test("git diff is empty for manuscript data files", () => {
  const out = execFileSync("git", ["diff", "--name-only", "HEAD", "--", "data/"], {
    encoding: "utf8",
  }).trim();
  assert.equal(out, "", `manuscript files changed:\n${out}`);
});
