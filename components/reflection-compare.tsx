import { Fragment } from "react";
import { highlightSegments } from "../lib/reflection";

function Highlighted({ text }: { text: string }) {
  return highlightSegments(text).map((segment, index) =>
    segment.highlighted ? <mark key={index}>{segment.text}</mark> : <Fragment key={index}>{segment.text}</Fragment>,
  );
}

export function ReflectionCompare({
  id,
  before,
  after,
  caption,
}: {
  id: string;
  before: string[];
  after: string;
  caption: string;
}) {
  const beforeId = `${id}-before`;
  const afterId = `${id}-after`;
  const legendId = `${id}-legend`;

  return (
    <figure className="reflection-compare" id={id}>
      <div className="reflection-compare-grid">
        <div className="reflection-compare-col">
          <p className="reflection-compare-kicker" id={beforeId}>
            Before · Original Essay I
          </p>
          <div className="reflection-compare-body" aria-labelledby={beforeId}>
            {before.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="reflection-compare-col reflection-compare-after">
          <p className="reflection-compare-kicker" id={afterId}>
            After · Revised Essay I
          </p>
          <p className="reflection-compare-legend" id={legendId}>
            Yellow highlight marks new or changed text.
          </p>
          <div className="reflection-compare-body" aria-labelledby={`${afterId} ${legendId}`}>
            <p>
              <Highlighted text={after} />
            </p>
          </div>
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
