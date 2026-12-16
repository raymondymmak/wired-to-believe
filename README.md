# Wired to Believe

Raymond Mak’s UC Berkeley COLWRIT R4A writing portfolio. A standalone Next.js App Router and Tailwind app.

## Run or deploy

With Node.js 22, run `npm ci` and `npm run dev` from the repository root. To check a release, run `npm run lint` and `npm run build`. The build produces `out/`, a static export with crawlable HTML for every route. To serve that export locally, run `npx serve@14 out`.

Deploy `raymondymmak/wired-to-believe` from `main` using the existing Vercel project. Keep **Root Directory** at the repository root, use the **Next.js** framework preset, and leave the build and output overrides unset. No environment variables are needed. The canonical production URL is [wired-to-believe.vercel.app](https://wired-to-believe.vercel.app), set in `lib/site.ts` for canonical URLs, robots.txt, and the sitemap. Leave production access public so search engines can crawl it.

## Edit the portfolio

- `data/project-1.md`, `data/project-2.md`, and `data/project-3.md` hold the final essays. `data/project-1-original.md` and `data/project-2-original.md` hold the original drafts. Keep the first Markdown heading as the title and separate paragraphs with blank lines. Individual project counts on the home page and essay byline counts are generated from essay prose only; they omit titles, media captions, and bibliography entries.
- Edit `data/project-1-sources.md`, `data/project-2-sources.md`, or `data/project-3-sources.md` to update Works Cited on the corresponding final essay.
- Both editions of Essay II use the same four photos under `public/figures/`, with captions in the manuscript files. If you edit the start of a caption, update its match in `lib/manuscript.ts`.
- Edit `data/process/project-1.md`, `data/process/project-2.md`, or `data/process/project-3.md` for the process timelines. Keep six ordered headings in the form `## Step 1 · Title (Notebook section)`, a single `**What changed:**` summary line, a blank line, and `**From my notebook:**` followed by the excerpts as Markdown blockquotes. Keep the excerpts verbatim, label them with their notebook sections where available, and leave out private correspondence. Link directly to a step with `/project-1/process?step=3`.
- `data/reflection.md` is the final reflection. Keep its wording verbatim and separate paragraphs with blank lines. An `[[EMBED X POST: url]]` line or an `[[HTML BEFORE/AFTER COMPARISON: pair 03 …]]` / `pair 04` line, followed by a `Caption:` line, is rendered as an X embed or a before/after comparison. The comparison passages, including `==highlight==` marks, live in `data/reflection-comparisons.json`.

Rebuild after edits. Only add material that can be published publicly, including photos and screenshots; do not include grades or private instructor correspondence.
