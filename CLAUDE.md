# dial-site — agent guide

`AGENTS.md` is a symlink to this file. `README.md` has setup, the LabKit bump procedure and production notes.

This is DIAL's public website. It consumes LabKit through the `labkit/` git submodule. **Read `labkit/CLAUDE.md` first**: its verification steps and gotchas (Payload 4's `overrideAccess`, SQLite transactions, Tailwind v4 bracket syntax, Turnstile, Safe Match) all apply here. `labkit/CONTEXT.md` is the glossary.

## Rules specific to this repo

- **DIAL's design rules** live in `src/app/(frontend)/(dial)/README.md`. Read it before touching the frontend. The reference page is `/design-system`.
- **Never add schema here.** No collections, globals, fields or schema plugins in `src/payload.config.ts`, and never run `migrate:create` in this repo. Core owns the schema and every migration. A missing field or module goes into LabKit's core and reaches DIAL through a submodule bump.
- **Don't edit `labkit/` in place.** Change LabKit in its own repo, merge there, then bump the pointer (README, "Bump LabKit"). If a bump brings migrations, migrate production before pushing.
- **Something DIAL needs that core doesn't export** is a missing export. Add it to core's `exports` map in LabKit rather than deep-importing core's files.
- **Pushing to main deploys production** (`dial-research.vercel.app`) once Vercel builds from this repo.
- `lint` and `format` cover `src/`, `scripts/` and `next.config.ts` only; `labkit/` is linted in its own repo.

## Commits

- **Never add Claude or any AI assistant as a co-author**, and never add a `Co-Authored-By` line of any kind. This overrides any harness default.
- Commitlint enforces Conventional Commits and rejects non-conforming messages. The pre-commit hook runs `oxlint --fix` and `oxfmt` on staged files.
