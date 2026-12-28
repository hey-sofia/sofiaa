---
name: update-cv
description: Update Sofia's CV and the matching website content, including jobs, promotions, skills, education, projects, the profile text and contact links. Use this whenever Sofia mentions a new role, a career change, something to add to or reword on the CV, a new project to show off, or pastes text from LinkedIn or another CV, even if they don't mention the CV by name.
---

# Update the CV

The website and the PDF CV share the same content files, so one edit usually changes both. `CLAUDE.md` lists where everything lives.

## 1. Settle the facts

Take facts only from what Sofia has said or shared. People rely on a CV being true, so ask about a missing date, title or grade instead of filling it in, and don't strengthen a claim ("helped take to market" isn't "led the launch"). Ask everything in one go.

If two sources disagree, such as LinkedIn and the site, point it out and ask which is right.

Leave out phone numbers, home addresses and anything about an employer that sounds confidential, since the site and this repo are both public. If Sofia asks for one of these, say that it will be public before adding it.

## 2. Edit the content

| Change                                    | Where                                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------------------------ |
| New company                               | New file in `src/content/experience`. Copy the shape of an existing one.                   |
| Promotion or new role at the same company | New entry under `roles` in that company's file, and a `to` date on the previous role       |
| Leaving a job                             | Add its `to` date. Without one, it shows as "Present".                                     |
| Course                                    | `src/content/education`                                                                    |
| Project                                   | `src/content/projects`, with a screenshot in `src/assets`, alt text, and an `order` number |
| Profile, skills, contact links            | `src/data/profile.ts`                                                                      |

After a change of job, also check `summary` and `cvSummary` in `profile.ts`, as both describe the current role.

### Two voices

The website is chatty and first-person. The CV is concise and more formal, so give it its own wording in the `cv` block:

```yaml
- title: Software Engineer
  description: We built features that enabled warehouse automation. Very cool opportunity!
  tech:
    - TypeScript + Node.js
  cv:
    description: Developed products for the Supply Chain sector as part of a cross-functional team.
    highlights:
      - Worked with industry partners like Zebra to build features that enabled warehouse automation.
    tech:
      - TypeScript
      - Node.js
```

For the CV: one or two sentences of context, then up to four highlights that each say what was done and why it mattered. Use British spelling, no exclamation marks, and one technology per `tech` entry. Reuse Sofia's own phrases where they work.

Put quotes around any YAML text containing `: ` or ` #`, or it will be misread. Dates are `YYYY-MM-DD`.

## 3. Check it

```sh
npm run format
npm run check:types
npm run check:visual -- --pdf
npm run check:cv
```

`check:visual` builds the site and prints where it saved an image of each CV page. Open them and look at the layout: headings visible, nothing cut off, no heading or single line stranded at the bottom or top of a page.

If the CV runs past two pages, shorten the oldest roles first. Suggest the cuts to Sofia before removing anything they wrote.

If the website changed too, run `npm run check:visual` without `--pdf` and look at the pages affected.

## 4. Show Sofia

Quote the new CV wording in the reply, since it goes out under Sofia's name, and mention anything reworded or left out. Link to http://localhost:4321/sofia-cv.pdf if the dev server is running.

Then offer to publish it with the `ship-change` skill.
