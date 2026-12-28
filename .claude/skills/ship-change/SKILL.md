---
name: ship-change
description: Take a finished change from the working tree to the live site, by running the checks, opening a pull request, merging it once Sofia approves, cleaning up and checking the live site. Use this when Sofia asks to ship, publish, deploy, release or put a change live, to open a pull request, or to merge one.
---

# Ship a change

Merging to `main` publishes to sofia.bio straight away, so Sofia approves each merge. Being asked to open a pull request, or to merge an earlier one, doesn't cover merging this one. "Merge it if the checks pass" does.

Start from whichever step fits, as there may already be a branch or a pull request.

## 1. Check

Look through `git status` and `git diff` for anything unrelated or private. This repo is public. Leave unrelated changes out and mention them.

```sh
npm run format
npm run check:types
npm run build
npm run check:cv
```

If the change could affect how anything looks, follow the `visual-check` skill as well.

## 2. Open a pull request

1. If on `main`, create a branch with a short descriptive name.
2. Commit with a short past-tense summary, like the existing history: "Added new project entry for geo.sofia.bio".
3. Push, and open a pull request into `main`. Say what changed and why, what was tested, and anything that wasn't.
4. Wait for both the `checks` workflow and Vercel with `gh pr checks <number> --watch`. If it says no checks were reported, they haven't started yet, so try again after a few seconds.

If a check fails, read its log and fix the cause. Then share the link and ask Sofia whether to merge.

## 3. Merge

Once Sofia approves and the checks have passed:

```sh
gh pr merge <number> --merge --match-head-commit "$(git rev-parse HEAD)"
```

`--match-head-commit` stops the merge if someone has pushed something that wasn't checked.

Confirm that GitHub shows the pull request as `MERGED`. Then switch to `main`, fast-forward it, delete the local and remote branch, and prune. Use `git branch -d`, not `-D`: if it refuses, there are commits that weren't merged, so stop and ask.

## 4. Check the live site

Wait for Vercel to finish deploying the merge commit, or this will test the old version:

```sh
gh api "repos/{owner}/{repo}/commits/$(git rev-parse origin/main)/status" --jq .state
npm run check:live
```

When the state is `success`, run the live check, and confirm that the change itself is visible on sofia.bio.

If the live site is broken, tell Sofia straight away and offer to revert the merge with a new pull request.

## Report

Say what's live, whether the checks passed, and anything left to do.
