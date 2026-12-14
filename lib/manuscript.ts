import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Project } from "./site";

export function readMarkdown(file: string) {
  return readFileSync(join(process.cwd(), "data", `${file}.md`), "utf8").trim();
}

export function getProcessStages(project: Project) {
  const stages = readMarkdown(`process/${project.slug}`).split(/^## Step /m).slice(1);
  if (stages.length !== 6) throw new Error(`Expected six process stages for ${project.slug}`);
  return stages.map((stage, index) => {
    const [, number, title, notebook, summary, excerpts] = stage.match(
      /^(\d+) · (.+) \((.+)\)\r?\n\*\*What changed:\*\* ([^\r\n]+)\r?\n\r?\n\*\*From my notebook:\*\*\r?\n([\s\S]+)$/,
    ) ?? [];
    if (Number(number) !== index + 1 || !excerpts) {
      throw new Error(`Invalid stage ${index + 1} for ${project.slug}`);
    }
    return { title, notebook, summary, excerpts: excerpts.trimEnd() };
  });
}

export function publicFigure(file: string) {
  return existsSync(join(process.cwd(), "public", "figures", file)) ? `/figures/${file}` : undefined;
}

const videos = [
  { prefix: "Penn Jillette's Amazing Rope Trick", id: "tvz_JKqJiP8", suffix: "?start=37" },
  { prefix: "selective attention test", id: "vJG698U2Mvo", suffix: "" },
];

const figures = [
  { prefix: "A type of joss paper bag", file: "joss-paper-bag.jpg" },
  { prefix: "A group of people burn joss paper", file: "ching-ming-burning.jpg" },
  { prefix: "Paper offerings inspired by gaming consoles", file: "paper-game-consoles.jpg" },
  { prefix: "The Internet Memorial Service,", file: "internet-memorial-service.jpg" },
];

type Block =
  | { type: "prose"; text: string }
  | { type: "break" }
  | { type: "video"; caption: string; url: string; watch: string }
  | { type: "figure"; caption: string; image: string | undefined };

const segmenter = new Intl.Segmenter("en", { granularity: "word" });

export function getEssay(project: Project, original = false) {
  const [heading, ...body] = readMarkdown(`${project.slug}${original ? "-original" : ""}`).split("\n");

  const blocks = body.join("\n").trim().split(/\n\s*\n/).map<Block>((paragraph) => {
    const text = paragraph.trim();
    if (text === "———") return { type: "break" };
    if (project.slug === "project-1") {
      const video = videos.find(({ prefix }) => text.toLowerCase().startsWith(prefix.toLowerCase()));
      if (video) return {
        type: "video",
        caption: text,
        url: `https://www.youtube-nocookie.com/embed/${video.id}${video.suffix}`,
        watch: `https://www.youtube.com/watch?v=${video.id}${video.suffix ? "&t=37s" : ""}`,
      };
    }
    if (project.slug === "project-2") {
      const figure = figures.find(({ prefix }) => text.startsWith(prefix));
      if (figure) return { type: "figure", caption: text, image: publicFigure(figure.file) };
    }
    return { type: "prose", text };
  });

  const wordCount = blocks.reduce((total, block) =>
    block.type === "prose"
      ? total + Array.from(segmenter.segment(block.text)).filter((part) => part.isWordLike).length
      : total, 0);

  return { title: heading.replace(/^#+\s+/, ""), blocks, wordCount };
}

export function getSentenceTexts(project: Project, original = false) {
  return getEssay(project, original)
    .blocks.filter((block): block is Extract<Block, { type: "prose" }> => block.type === "prose")
    .map((block) => block.text);
}

export function formatWords(count: number) {
  return `${count.toLocaleString("en-US")} words`;
}
