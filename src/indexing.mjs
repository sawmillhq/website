// Only production (sawmill.so, built from main) may be crawled and indexed.
// Cloudflare Pages sets CF_PAGES_BRANCH when it builds; every other branch is
// a preview. A local build counts as production, so audits see the real site.
const branch = process.env.CF_PAGES_BRANCH;
export const INDEXABLE = !branch || branch === "main";
