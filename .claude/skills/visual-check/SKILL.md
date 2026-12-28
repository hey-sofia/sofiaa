---
name: visual-check
description: Compare how every page of the site and the PDF CV look before and after a change, at desktop and mobile widths in light and dark mode. Use this after changing styles, layout, components, fonts or page text, after upgrading packages, and whenever Sofia asks whether something still looks right or what changed visually. The automated checks can't see how a page looks.
---

# Visual check

```sh
npm run check:visual                    # compare with origin/main
npm run check:visual -- --pdf           # only the CV, which is quicker
npm run check:visual -- --base <ref>    # compare with another commit
```

Run `git fetch` first so that `origin/main` is current. The first comparison with a new commit takes longer, as it has to be built. If Playwright says its browser is missing, run `npx playwright install chromium --only-shell`.

## Read the results

- **same:** pixel-identical, so there's nothing to look at.
- **CHANGED:** open the `-changes.png` image. It shows before, after, and the changed pixels in red. Any changed text is listed underneath.
- **NEW** or **REMOVED:** a page that only exists in one version.

Differences aren't failures. Decide whether each one is what the change was meant to do. For a package upgrade or refactor, expect none at all, and find the cause of any that appear. For a design change, look at the pages that should have changed and at those that shouldn't.

Look at the images themselves. A small percentage can still be a missing space or an invisible heading.

The script hides the background noise texture, because it's random in every build. If you change that texture, check it by eye in the dev server.

## Check it still works

Screenshots don't cover behaviour. If the change affects the header, page transitions, accordions or downloads, or upgrades a package, start the dev server and run:

```sh
npm run check:live -- http://localhost:4321
```

## Report

Say what changed and whether it was intended, naming the pages and sizes. Tell Sofia about anything unexpected before fixing or accepting it.
