import type { Metadata } from "next";
import { EditorialHeading } from "../../components/editorial-heading";
import { ReflectionCompare } from "../../components/reflection-compare";
import { XPostEmbed } from "../../components/x-post-embed";
import { getReflection } from "../../lib/reflection";

export const metadata: Metadata = {
  title: "Reflection",
  description:
    "Raymond Mak’s reflection on COLWRIT R4A: how the three projects fit together, what changed in his writing, and advice for the next class.",
  alternates: { canonical: "/reflection" },
};

export default function ReflectionPage() {
  const { blocks } = getReflection();

  return (
    <article className="paper">
      <EditorialHeading label="Reflective Essay" title="Reflection" />
      <div className="reflection-essay">
        {blocks.map((block, index) => {
          if (block.type === "prose") {
            return (
              <div className="reading-width" key={index}>
                <p className="prose">{block.text}</p>
              </div>
            );
          }
          if (block.type === "embed") {
            return (
              <div className="reading-width" key={index}>
                <XPostEmbed url={block.url} caption={block.caption} />
              </div>
            );
          }
          return (
            <ReflectionCompare
              key={index}
              id={`pair-${block.pair}`}
              before={block.before}
              after={block.after}
              caption={block.caption}
            />
          );
        })}
      </div>
    </article>
  );
}
