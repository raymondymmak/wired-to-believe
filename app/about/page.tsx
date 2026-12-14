import type { Metadata } from "next";
import { EditorialHeading } from "../../components/editorial-heading";
import { site } from "../../lib/site";

export const metadata: Metadata = {
  title: "About Raymond Mak",
  description: site.about,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <article className="paper">
      <EditorialHeading label="About the Author" title={site.author} intro={site.affiliation} printButton />
      <div className="prose reading-width">
        <p>{site.about}</p>
        <p>I wrote these three essays for {site.course}, “{site.seminar},” at UC Berkeley in Fall 2026 with {site.instructor}.</p>
        <p><a href="https://raymondymmak.vercel.app">Raymond Mak’s personal website</a></p>
      </div>
    </article>
  );
}
