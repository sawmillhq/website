---
name: website
description: Working on Sawmill's website (sawmill.so, this repo) — Astro pages, layout, styles, the latest-release function, redirects, Cloudflare Pages — and the rules for every change here: worktrees, issues, PRs, housekeeping. Use for any work in this repo.
---

# The website

This repo is sawmill.so: an Astro site built into static files that
Cloudflare Pages serves, plus one Pages Function. `README.md` has the
layout, the commands and the Cloudflare setup. The app is in
[sawmillhq/sawmill](https://github.com/sawmillhq/sawmill), and so is the
brand (`brand/`).

## Working here

- **Worktrees:** several jobs run at the same time, so each gets its own
  git worktree on a new branch from the latest `origin/main` (in T3 Code
  `t3_worktree_handoff` with `startFromOrigin: true`; elsewhere `git fetch
  origin && git worktree add .claude/worktrees/<name> -b <branch>
  origin/main`). Run `npm install` there first.
- **Issues** are on `sawmillhq/website`. Look for one before starting (`gh
  issue list --search "<words>"`), open one unless the change is trivial,
  one label for its kind (`bug`, `enhancement`, `chore`, `documentation`),
  short: what and why, then "Done when". Something found but not fixed now
  becomes an issue too. The repository is public: no private details.
- **Pull requests:** the maintainer approves the work first; open a PR
  only when asked, with `Closes #N`. Cloudflare Pages builds every PR into a
  preview: look at it for visible changes. Copy its address from
  Cloudflare's comment on the PR, never build it from the branch name
  (Cloudflare turns `/` into `-` and cuts it to 28 characters, and a wrong
  address answers 404). Then
  merge it yourself once CI passes, without asking again (not with `gh pr
  merge --auto`). **Merging deploys sawmill.so.**
- **After the merge:** remove the worktree, delete the branch locally and
  on GitHub, `git worktree prune`, `git pull` on `main`.
- Never deploy by hand with `wrangler`: Cloudflare builds from Git.
- **Lessons** that would make the work go better next time go in a skill
  here (this one, when it fits). Keep them short; remove wrong ones.

## Keep it plain

- **Plain Astro, HTML and CSS.** No React, Tailwind or UI library: the site
  is a few pages, and every dependency is one more thing to update.
  `astro` is the only package. Something that needs JavaScript in the
  browser is a small inline `<script>` in the page that uses it, and the
  page still works without it.
- **Shared parts** (head, header, footer) are in `src/layouts/Base.astro`.
  Content that repeats in a page (the feature cards) is a list at the top of
  that page, mapped over, not copied markup.
- **No third-party requests:** no Google Fonts, analytics or embeds without
  asking first. The font is self-hosted in `public/fonts/`.
  The privacy policy (`src/pages/privacy.astro`) promises this: anything
  that changes what the site or the app sends anywhere changes that page
  and its date too.

## Look

- **Colours come from the brand** (`brand/README.md`, `brand/tokens.css` in
  the app's repo), each named in a comment where `src/styles/global.css`
  sets it, as in the app. Same rules: amber is an accent, not text (Amber
  700 for amber text on light), primary buttons are Ink on light and Amber
  with Ink text on dark.
- **Light and dark:** the switch in the header sets `data-theme` on
  `<html>` and keeps the choice in `localStorage`; without one (or without
  JavaScript) the system's setting decides. Colours are `light-dark(light,
  dark)` in `:root`, so each is defined once; a picture with a version per
  theme gets both, with the classes `when-light` / `when-dark`. Check every
  change in both, at phone width (390px), at a tablet width (820px) and on
  a desktop width.
- **The logos and favicon** in `public/` are copies of what the app repo's
  `brand/build.py` writes (README, top): copy them over again when the logo
  changes, never edit them here.
- **Spelling and tone** as in the app and its README: plain words,
  "Sawmill" with a capital S in running text, the wordmark only as the logo.

## The latest release

- The download button links straight to GitHub's
  `releases/latest/download/Sawmill_aarch64.dmg`, the latest release's .dmg.
  Never link a versioned file. The short links in `public/_redirects`
  (`/download`, `/install`) are for sharing and the install command: don't
  link them from a page, as `npm run dev` doesn't know them (a 404 there).
- The version and date are filled in when the page is served:
  `functions/_middleware.js` replaces elements with `data-release="version"`
  / `"date"`. Their text in the HTML is what shows when GitHub can't be
  reached: bump it now and then.
- The function only runs for the paths in `public/_routes.json`. A new page
  that shows the version must be added there, or it shows the fallback.

## Gotchas

- **Keep `compressHTML: false`** (astro.config.mjs). With it on, Astro
  drops the space between a line break and the inline element after it, so
  `hosted by⏎<a>Cloudflare</a>` renders as "hosted byCloudflare".
- **Pages are built as `privacy.html`** (`build.format: "file"`), which
  Cloudflare serves at `/privacy`; links never end in `/` (except the home
  page). During the build `Astro.url.pathname` ends in `.html`: Base.astro
  strips it for the canonical URL.
- **Files in `public/` are served as they are**, and only `public/` (via
  `dist/`) is: the README, the skills and `functions/` source are not on
  the site.
- **`npm run dev` doesn't run the function or `_redirects`**: the version
  shows its fallback and `/download` is a 404 there. Use `npm run preview`
  (build + `wrangler pages dev`) to try those.
- **The Content-Security-Policy is in `public/_headers`**, not Astro's
  `security.csp`: Astro only hashes the scripts it bundles, so it blocks
  the pages' own inline scripts (the theme switch stays hidden). The policy
  allows only `'self'` plus inline scripts; a new kind of resource (an
  image host, a font) needs a line there, and asks first (see above).
- **Without `404.astro`** Cloudflare Pages would answer unknown paths with
  the home page and status 200. Keep it.
- `functions/` sits in the Pages root directory (the repo root), next to
  `dist/`, not in `public/`. Files and folders in it whose name starts with
  `_` (`_lib/`) aren't routes.
- Run interactive-looking commands (`npx`, `cat >`) with `</dev/null`, or
  a stray stdin read hangs the shell.

## Before finishing a change

Before saying it's done, committing or opening a PR:

1. **Housekeeping, short:** look at the change (`git diff main`). Is it the
   shortest solution that fully solves the problem? Anything unused left
   behind (code, styles, files, dependencies)? Anything repeated that should
   be one thing? Nothing that loads or sends more than it must?
2. `npm run build` passes.
3. **Looks right** in light and dark, at phone, tablet and desktop width,
   with no sideways scrolling. Screenshot it with `playwright-core` (`npx
   -y`, from a script in the scratchpad) against `npm run preview`, and
   look at the pictures. Give such a page `<meta charset="utf-8">` or "…"
   comes out garbled.
4. **Works for everyone:** one `<h1>`, images with `width`/`height` and the
   right `alt` (empty when decorative), links that make sense on their own,
   focus visible, nothing that needs JavaScript to show.
5. **Cheap speed:** no font, script or image loaded on a page that doesn't
   use it; images about the size they're shown.
6. For a change to the layout, head, fonts or images, or before announcing
   the site, run the `site-audit` skill.

## Housekeeping, full

When asked for housekeeping or a cleanup: the short pass over the whole
repo, the `site-audit` skill, and upkeep:

- `npm outdated </dev/null` and `npm audit </dev/null`; update what's
  behind (Astro's changelog for a major version).
- The Node version in `.node-version` (Cloudflare's build uses it).
- The fallback version and date on the page (see "The latest release").
