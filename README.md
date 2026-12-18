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

Requires Node 24.22.3 or a later 24.x (Payload's minimum) and Bun 1.4.2. Bun only installs; Node runs everything (never `bun --bun`).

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
bun install                # core's dependencies may have changed
bun run generate:importmap && bun run generate:types && bun run tsc && bun run build
git add labkit bun.lock
git commit -m "chore: bump labkit"
```

DIAL never creates migrations; core does. If the bump brings new files in `labkit/packages/core/src/migrations/`, migrate production **before** deploying. Pushing to main deploys, and the build doesn't migrate:

1. Take a Turso branch of `dial-prod` for rollback: `turso db branch dial-prod dial-prod-pre-<change>-<date>`.
2. Rehearse on a copy: `turso db export dial-prod --output-file backup/dial.db`, then `TURSO_DATABASE_URL=file:backup/dial.db PAYLOAD_DB_PUSH=false bun run payload migrate`. Check the site against it.
3. Apply to production. Payload's CLI doesn't read `.env.production.local` on its own (it loads `.env.development.local`, `.env.local` and `.env`), so export the production values into the shell first, then confirm with `migrate:status` before and after:
   ```bash
   set -a; . ./.env.production.local; set +a   # TURSO_DATABASE_URL=libsql://…, TURSO_AUTH_TOKEN
   bun run payload migrate:status
   bun run payload migrate
   bun run payload migrate:status
   ```
4. Push the bump straight away. Nobody should edit in the dashboard between steps 1 and 4: the old code can write rows the new schema doesn't expect, and a rollback loses the edits.

A Vercel rollback can't undo a migration. Rolling back means pointing the deployment at the Turso branch.

## Production

- `dial-prod` on Turso (`aws-ap-south-1`) serves `dial-research.vercel.app`. Vercel functions are pinned to `bom1` in `vercel.json`, because every request loads the whole corpus and the default `iad1` region would add an ocean round trip per query. The Blob store is in `bom1` too.
- The Turso variables are scoped to the Production environment only, so preview deploys have no database and fail the Turso guard in `labkitDb()` on purpose. Never give previews `dial-prod`'s URL and token.
- There's no jobs cron. Hobby rejects sub-daily crons, and only LabKit's parked dashboard enqueues `imports` jobs.
- Media lives in Vercel Blob (`BLOB_READ_WRITE_TOKEN`). `scripts/media-to-blob.mjs` copied the launch database's local Media files up to Blob. It reads the pre-Payload-4 `sizes_*` columns, so it only works on a database from before the 20261030 migrations.
- Rollback points: none standing. The branches from launch and the November migrations were deleted on 2026-12-18. Take a new one before each migration (step 1 above).

To roll back after a bad migration: point `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in Vercel's Production environment at the branch taken before it, then redeploy the dial-site commit from before the bump.

Vercel settings: install `bun install`, build `bun run build`, root directory `.`, Node 24.x. Vercel clones the `labkit` submodule over HTTPS, which works only while LabKit's repo is public.

## Commits

Conventional Commits, enforced by commitlint. Never add a `Co-Authored-By` line.
