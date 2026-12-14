import Link from "next/link";

export function EditorialHeading({ label, title, intro }: { label: string; title: string; intro?: string }) {
  return (
    <header className="reading-header reading-width">
      <Link className="back-link" href="/">← Table of Contents</Link>
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      {intro && <p className="reading-intro">{intro}</p>}
    </header>
  );
}
