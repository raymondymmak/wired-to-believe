import Script from "next/script";

export function XPostEmbed({ url, caption }: { url: string; caption: string }) {
  return (
    <figure className="reflection-embed">
      <blockquote className="twitter-tweet" data-dnt="true">
        <p lang="en" dir="ltr">
          {"When I review YC applications now, founders who went to Bay Area high schools always pique my interest. Especially when they didn't go to Harvard / Stanford / MIT, because they have the extra chip on their shoulder."}
          <br />
          <br />
          {"Being surrounded by the smartest kids in the world, in the… "}
          <a href="https://t.co/tytcHZeCxR">https://t.co/tytcHZeCxR</a>
        </p>
        {"— "}
        Vivian Midha Shen (@vivianmshen) <a href={url}>December 4, 2026</a>
      </blockquote>
      <Script src="https://platform.twitter.com/widgets.js" strategy="afterInteractive" charSet="utf-8" />
      <figcaption>
        {caption} <a href={url}>View on X</a>
      </figcaption>
    </figure>
  );
}
