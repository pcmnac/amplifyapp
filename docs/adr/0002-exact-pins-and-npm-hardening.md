# 0002. Exact dependency pins and npm supply-chain settings

- Status: Accepted
- Date: 2026-12-09

## Context

Version ranges and dependency lifecycle scripts let a newly published, possibly malicious release run code on a developer machine or in CI without any reviewable change in the repo.

## Decision

- Every dependency in `package.json` is an exact version, and `package-lock.json` is committed. CI installs with `npm ci`.
- `.npmrc` sets `save-exact=true`, `ignore-scripts=true`, `engine-strict=true`, `audit-level=high` and `min-release-age=3` (versions younger than 3 days are refused).
- `engines.node` is `>=22.0.0` and `packageManager` pins `npm@11.20.0`.
- npm stays the package manager (the repo already used npm; no conversion to pnpm or yarn).

## Consequences

- Nothing here needs an install script: esbuild and rolldown ship prebuilt platform packages. If a package ever needs a build step, run `npm rebuild <pkg>` explicitly and document why in the README.
- Upgrades happen only through reviewable diffs, mostly Dependabot PRs (see 0003).
- `npm audit` fails the build on high or critical advisories.
