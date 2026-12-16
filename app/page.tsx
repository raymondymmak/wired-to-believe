import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { formatWords, getEssay } from "../lib/manuscript";
import { projects, site, type Project } from "../lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const thumbnails = {
  "project-1": {
    src: "/project-thumbnails/amazing-randi.webp",
    width: 420,
    height: 588,
    alt: "The Amazing Randi escape-act poster, with Randi standing beside a metal can and broken restraints.",
    credit: "Center for Inquiry",
    source: "https://centerforinquiry.s3.amazonaws.com/wp-content/uploads/sites/29/2021/01/22162044/Randi-poster-732x1024.jpeg",
  },
  "project-2": {
    src: "/project-thumbnails/joss-paper.webp",
    width: 520,
    height: 520,
    alt: "A clear packet of red and gold joss paper with a yellow label.",
    credit: "Buy1d product photo",
    source: "https://www.buy1d.com/image/cache/sellers/681/IMG_6344-1000x1000.JPG",
  },
  "project-3": {
    src: "/project-thumbnails/inc-cover.webp",
    width: 420,
    height: 420,
    alt: "Inc. magazine cover showing Elizabeth Holmes beside the headline “The Next Steve Jobs.”",
    credit: "Inc. cover via Vox Media",
    source: "https://platform.vox.com/wp-content/uploads/sites/2/chorus/uploads/chorus_asset/file/6454333/scan0008_3_73.0.jpg",
  },
} satisfies Record<Project["slug"], {
  src: string;
  width: number;
  height: number;
  alt: string;
  credit: string;
  source: string;
}>;

export default function HomePage() {
  const essays = projects.map((project) => ({
    project,
    thumbnail: thumbnails[project.slug],
    ...getEssay(project),
  }));

  return (
    <>
      <section className="site-width hero" aria-labelledby="site-title">
        <p className="eyebrow hero-kicker">Writing Portfolio · {site.term}</p>
        <h1 id="site-title">{site.title}</h1>
        <p className="hero-subtitle">Three essays on the same human instinct to believe—when we ask to be fooled, when belief holds a family together, and when someone turns that wiring into a pitch deck.</p>
        <div className="hero-credit">
          <p><strong>{site.author}</strong> <span>· {site.affiliation}</span></p>
          <p>{site.course} “{site.seminar}” <span>· Instructor: {site.instructor}</span></p>
        </div>
      </section>

      <section className="contents-section" id="contents" aria-label="Portfolio projects and companion pages">
        <div className="site-width">
          <div className="project-grid grid gap-x-8 md:grid-cols-3">
            {essays.map(({ project, thumbnail, title, wordCount }) => (
              <article key={project.slug} className={`project-card project-${project.number}`}>
                <Link
                  className="project-card-link"
                  href={`/${project.slug}`}
                  aria-labelledby={`${project.slug}-title`}
                  draggable={false}
                >
                  <p className="card-kicker">PROJECT {project.numeral} <span>·</span> {project.arcTheme}</p>
                  <h2 id={`${project.slug}-title`}>{title}</h2>
                  <p className="card-description">{project.landingDescription}</p>
                  <div className="card-footer">
                    <span>{formatWords(wordCount)}</span>
                  </div>
                  <div className="project-thumbnail">
                    <Image
                      src={thumbnail.src}
                      width={thumbnail.width}
                      height={thumbnail.height}
                      alt={thumbnail.alt}
                      unoptimized
                    />
                  </div>
                </Link>
                <p className="project-thumbnail-credit">Image source: <a href={thumbnail.source}>{thumbnail.credit}</a></p>
                {project !== projects.at(-1) && <span className="project-progression" aria-hidden="true">→</span>}
              </article>
            ))}
          </div>
          <div className="companion-grid grid gap-8 md:grid-cols-2">
            <section className="companion">
              <h2><Link href="/reflection">Reflection</Link></h2>
              <p>What changed in my writing, what stayed with me, and what I’d pass on to next semester’s class.</p>
            </section>
            <section className="companion">
              <h2><Link href="/about">About {site.author}</Link></h2>
              <p>{site.about}</p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
