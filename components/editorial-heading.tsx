import Link from "next/link";
import { PrintButton } from "./print-button";

export function EditorialHeading({
  label,
  title,
  intro,
  printButton = false,
}: {
  label: string;
  title: string;
  intro?: string;
  printButton?: boolean;
}) {
  return (
    <header className="reading-header reading-width">
      <Link className="back-link" href="/">← Table of Contents</Link>
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      {intro && <p className="reading-intro">{intro}</p>}
      {printButton && (
        <p className="reading-export">
          <PrintButton />
        </p>
      )}
    </header>
  );
}
