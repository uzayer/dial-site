# dial-site

The public website of DIAL, the Design Inclusion and Access Lab at North South University: [dial-research.vercel.app](https://dial-research.vercel.app).

It is a Next.js app built on [LabKit](https://github.com/uzayer/labkit). LabKit sits in `labkit/` as a git submodule, and its `@labkit/core` package is a bun workspace (`labkit/packages/*`). Core owns the whole schema and every migration. This repo holds only what is DIAL's:

```
labkit/                  LabKit, pinned to one commit (git submodule)
src/app/(frontend)/(dial)/  DIAL's routes; design rules in its README.md
src/app/(payload)/       the Payload admin and API
src/components/dial/     DIAL's components and its shadcn ui/
src/lib/dial/            data loading, citations, Open Graph images
src/plugins/revalidateDial.ts  expires DIAL's cache when a record changes
src/payload.config.ts    thin: labkitDb(), labkitMediaStorage(), email, branding, labkitPlugin()
scripts/                 DIAL's one-off data scripts
labs/dial/               DIAL's data workspace: identity, sources, working data
```

## Clone

```bash
git clone --recurse-submodules https://github.com/uzayer/dial-site.git
cd dial-site
bun install
```

If you cloned without `--recurse-submodules`, run `git submodule update --init`.

## Local development

Requires Node ≥ 24 and Bun 1.4.2. Bun only installs; Node runs everything (never `bun --bun`).

```bash
cp .env.example .env       # TURSO_DATABASE_URL=file:./labkit.db by default
bun run payload migrate    # applies core's migrations to the local file
bun run dev                # http://localhost:3000, admin at /admin
```

For real data, use a copy of production (`turso db export dial-prod --output-file backup/dial.db`), point `TURSO_DATABASE_URL` at the copy, and set `PAYLOAD_DB_PUSH=false`.

Checks: `bun run tsc`, `bun run tsc -- -p scripts/tsconfig.json`, `bun run lint`, `bun run format:check`, `bun run build`. In a fresh clone run `bun run generate:importmap` and `bun run generate:types` before `tsc`. Both outputs are gitignored.

LabKit's CLI (ingestion Front Doors and its verify scripts) runs against DIAL's database from this repo, e.g. `bun run payload -- run labkit/scripts/ingestion/import-orcid.ts <orcid> dry-run`.

## Bump LabKit

```bash
git -C labkit pull origin main
git add labkit
git commit -m "chore: bump labkit"
```

DIAL never creates migrations; core does. If the bump brings new files in `labkit/packages/core/src/migrations/`, migrate production **before** deploying. Pushing to main deploys, and the build doesn't migrate:

1. Take a Turso branch of `dial-prod` for rollback: `turso db branch dial-prod dial-prod-pre-<change>-<date>`.
2. Rehearse on a copy: `turso db export dial-prod --output-file backup/dial.db`, then `TURSO_DATABASE_URL=file:backup/dial.db PAYLOAD_DB_PUSH=false bun run payload migrate`. Check the site against it.
3. Apply to production: `bun run payload migrate` with the production `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` (`.env.production.local`). Check `bun run payload migrate:status`.
4. Push the bump straight away.

A Vercel rollback can't undo a migration. Rolling back means pointing the deployment at the Turso branch.

## Production

- `dial-prod` on Turso (`aws-ap-south-1`) serves `dial-research.vercel.app`. Vercel functions are pinned to `bom1` in `vercel.json`, because every request loads the whole corpus and the default `iad1` region would add an ocean round trip per query. The Blob store is in `bom1` too.
- Preview deploys fail the Turso guard in `labkitDb()` on purpose: they have no production database.
- There's no jobs cron. Hobby rejects sub-daily crons, and only LabKit's parked dashboard enqueues `imports` jobs.
- Media lives in Vercel Blob (`BLOB_READ_WRITE_TOKEN`). Media written to `public/media/` before the token was set can be copied up with `node --env-file=.env scripts/media-to-blob.mjs <database.db>` (idempotent; `dry-run` checks first).
- Rollback points:
  - `dial-prod-launch-20260928`: launch day
  - `dial-prod-pre-v4-20261104`: before the Payload 4 migrations. Pair it with a deploy of LabKit commit `04ad2f6`, which predates this repo.

Vercel settings: install `bun install`, build `bun run build`, root directory `.`, Node 24.x. Vercel clones the `labkit` submodule over HTTPS, which works only while LabKit's repo is public.

## Commits

Conventional Commits, enforced by commitlint. Never add a `Co-Authored-By` line.
