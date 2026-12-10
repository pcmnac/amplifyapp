# 0001. Replace Create React App with Vite, React 19 and Amplify v6

- Status: Accepted
- Date: 2026-12-09

## Context

The project was a 2020 tutorial app on Create React App 4, React 17, `aws-amplify` 3 and `@aws-amplify/ui-react` 0.2. That toolchain is unmaintained and could not meet the dependency and audit standards applied to these repos.

## Decision

Move to Vite 8 with React 19, `aws-amplify` 6 (modular imports such as `aws-amplify/api` and `aws-amplify/storage`) and `@aws-amplify/ui-react` 6 (`Authenticator`). Tests run on Vitest with Testing Library in jsdom, with Amplify mocked. The behavior stays the same: sign in, list/create/delete notes, attach an image. The Gen 1 backend in `amplify/` is untouched.

## Consequences

- Build output is `dist/` (was `build/`) and `npm start` became `npm run dev`.
- `AmplifySignOut` no longer exists in the new UI library, so a sign-out button replaced it.
- The real sign-in, AppSync and S3 flows were not exercised during the migration (no AWS calls); only unit tests, lint and build were run.
