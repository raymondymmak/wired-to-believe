import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { EditorialHeading } from "../../../components/editorial-heading";
import { Essay } from "../../../components/essay";
import { ProcessRevisionCompare } from "../../../components/process-revision-compare";
import { ProcessTimeline } from "../../../components/process-timeline";
import { getEssay, getProcessStages, getSentenceTexts } from "../../../lib/manuscript";
import { compareEssays } from "../../../lib/revision-diff";
import { projects } from "../../../lib/site";

type Props = { params: Promise<{ project: string; edition: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...projects.map(({ slug }) => ({ project: slug, edition: "process" })),
    ...projects.filter(({ hasOriginal }) => hasOriginal).map(({ slug }) => ({ project: slug, edition: "original" })),
  ];
}

async function resolveEdition({ params }: Props) {
  const { project: slug, edition } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project || (edition !== "process" && !(edition === "original" && project.hasOriginal))) notFound();
  return { project, original: edition === "original" };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project, original } = await resolveEdition(props);
  return {
    title: original ? `${getEssay(project, true).title} — Original Draft` : `Project ${project.numeral} — Process`,
    description: original ? project.description : `The writing process for Project ${project.numeral}, from initial ideas through revision.`,
    alternates: { canonical: `/${project.slug}/${original ? "original" : "process"}` },
  };
}

export default async function EditionPage(props: Props) {
  const { project, original } = await resolveEdition(props);
  if (original) return <Essay project={project} original />;
  const stages = getProcessStages(project).map(({ excerpts, ...stage }) => ({
    ...stage,
    excerpts: <Markdown>{excerpts}</Markdown>,
  }));

  const comparison = project.hasOriginal
    ? compareEssays(getEssay(project, true).blocks, getEssay(project).blocks)
    : undefined;

  return (
    <section className="paper">
      <EditorialHeading label={`Project ${project.numeral} / ${project.theme}`} title="Writing Process"
        intro="An archive of the thinking, drafting, and revision behind the essay." printButton />
      <div className="reading-width">
        <ProcessTimeline key={project.slug} essayHref={`/${project.slug}`} stages={stages} />
        {comparison && (
          <ProcessRevisionCompare
            project={project}
            rows={comparison.rows}
            counts={comparison.counts}
            originalSentences={getSentenceTexts(project, true)}
            finalSentences={getSentenceTexts(project)}
          />
        )}
      </div>
    </section>
  );
}
