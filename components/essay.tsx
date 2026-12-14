import Link from "next/link";
import Markdown from "react-markdown";
import { formatWords, getEssay, getSentenceTexts } from "../lib/manuscript";
import { compareEssays } from "../lib/revision-diff";
import { projects, site, type Project } from "../lib/site";
import { ProjectSources } from "./project-sources";
import { ReadingProgress } from "./reading-progress";
import { RevisionCompare } from "./revision-compare";

export function Essay({ project, original = false }: { project: Project; original?: boolean }) {
  const { title, wordCount, blocks } = getEssay(project, original);
  const base = `/${project.slug}`;
  const next = !original && projects[projects.findIndex(({ slug }) => slug === project.slug) + 1];
  const comparison =
    !original && project.hasOriginal
      ? compareEssays(getEssay(project, true).blocks, blocks)
      : undefined;
  const originalSentences = !original && project.hasOriginal ? getSentenceTexts(project, true) : [];
  const finalSentences = !original && project.hasOriginal ? getSentenceTexts(project) : [];

  return (
    <article className="paper">
      <ReadingProgress />
      <header className="reading-header reading-width">
        <Link className="back-link" href="/">← Table of Contents</Link>
        <p className="eyebrow">{original ? `Project ${project.numeral} / Original draft` : `PART ${project.numeral} · ${project.arcTheme}`}</p>
        <h1>{title}</h1>
        <p className="byline">{site.author} <span>·</span> {formatWords(wordCount)} <span>·</span> {site.term}</p>
        <nav className="reading-links" aria-label="Project editions">
          <Link href={`${base}/process`}>Process</Link>
          {project.hasOriginal && <Link href={original ? base : `${base}/original`}>{original ? "Final essay" : "Original draft"}</Link>}
        </nav>
      </header>
      <div className="reading-width">
        <div className="essay-prose prose" id="essay-body">
          {blocks.map((block, index) => {
            if (block.type === "prose") return <Markdown key={index}>{block.text}</Markdown>;
            if (block.type === "break") return <div key={index} className="essay-break" role="separator"><span aria-hidden="true">———</span></div>;
            if (block.type === "video") return (
              <figure className="essay-figure" key={index}>
                <iframe src={block.url} title={block.caption} loading="lazy" allowFullScreen
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" />
                <figcaption>{block.caption} <a href={block.watch}>Watch on YouTube</a></figcaption>
              </figure>
            );
            return (
              <figure className="essay-figure" key={index}>
                {block.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={block.image} alt={block.caption} loading="lazy" />
                ) : (
                  <div className="figure-slot" aria-hidden="true"><span>Image slot</span></div>
                )}
                <figcaption>{block.caption}</figcaption>
              </figure>
            );
          })}
        </div>
        {comparison && (
          <RevisionCompare
            rows={comparison.rows}
            counts={comparison.counts}
            originalSentences={originalSentences}
            finalSentences={finalSentences}
          />
        )}
        {!original && (
          <section className="citation-section" id="works-cited" aria-labelledby="works-cited-heading">
            <h2 id="works-cited-heading">Works Cited</h2>
            <ProjectSources project={project} />
          </section>
        )}
        <div className="end-links">
          <Link className="back-link" href="/">← Table of Contents</Link>
          {next && <Link className="card-link" href={`/${next.slug}`}>Next in the arc →</Link>}
        </div>
      </div>
    </article>
  );
}
