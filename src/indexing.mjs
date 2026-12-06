// .github/workflows/deploy.yml builds pull request previews with NOINDEX=true.
// Only production (sawmill.so, built from main) may be crawled and indexed. A
// local build counts as production, so audits see the real site.
export const INDEXABLE = process.env.NOINDEX !== "true";
