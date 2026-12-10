# 0004. Amplify config built at runtime from `VITE_*` variables

- Status: Accepted
- Date: 2026-12-09

## Context

The 2020 app read its backend settings from a generated `aws-exports.js`, which carries account-specific identifiers. `amplify/team-provider-info.json` also held an AWS account id, stack ids and the Amplify app id and was tracked in git.

## Decision

Build the Amplify v6 configuration at runtime in `src/config.js` from `VITE_*` variables listed in `.env.example`. If one is missing, the app lists which ones instead of failing. `aws-exports.js` and `amplify/team-provider-info.json` are git-ignored (the latter was untracked). Nothing real is committed.

## Consequences

- The values are public identifiers that end up in the bundle: never put a secret in them.
- A new checkout needs `.env.local` (or `amplify pull`) to talk to a backend; `npm run check` needs none.
- The old identifiers remain in git history. They are identifiers, not credentials; no keys or tokens were found in the history.
