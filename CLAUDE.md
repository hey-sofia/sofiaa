# sofia.bio

Sofia's portfolio, CV and contact page. A static Astro site with a few React components, styled with Tailwind 3 and deployed by Vercel on every push to `main`. This repo is public.

## Where content lives

- `src/content/experience`, `education` and `projects`: one Markdown file per company, course or project. The fields are defined in `src/content.config.ts`.
- `src/data/profile.ts`: name, location, summaries, skills and contact links.
- `src/pages/index.astro`: the rest of the homepage text.

The CV at `/sofia-cv.pdf` is generated from the same content during the build, by `src/components/cv`. Some fields only affect the PDF:

- `cv` on a role or project overrides the website's wording. On a role, `cv.highlights` adds bullet points.
- `cvSummary` and `cvSkills` in `profile.ts`.

`sofia.cv` redirects to `/cv`, and `sofia.cv/pdf` to the PDF. The rules are in `vercel.json`.

## Commands

- `npm run dev`: local server at http://localhost:4321. It runs in the background; stop it with `npx astro dev stop`.
- `npm run format`: fix formatting.
- `npm run check:format`, `check:types` and `check:cv`: these also run on every pull request. Run `npm run build` before `check:cv`.
- `npm run check:visual`: compare how the site and CV look with `main`.
- `npm run check:live`: check the live site and `sofia.cv` work.

## Things to know

- In `.astro` files, a line break between text and a tag isn't rendered as a space. Write `{" "}` where one is needed. The pull request checks don't notice a missing one, but `check:visual` does.
- The PDF uses the TTF copy of Excalifont in `src/assets/fonts`. With the WOFF2 version the text is there but invisible, so look at the rendered PDF instead of relying on its text.
- The dev server keeps fonts in memory, so restart it after changing one.
- Projects are shown in the order of their `order` field, lowest first.
- The background noise texture is random in every build, so built files always differ slightly.
- Stay on Tailwind 3, as moving to 4 is a separate piece of work. Stay on TypeScript 5 until `@astrojs/check` supports 7.
