# Personal FSU Opportunity Tracker

A private FSU opportunity inbox with a Next.js web app on Netlify, Supabase storage and an hourly Trigger worker. Browse upcoming events, save or pass on individual occurrences, check monitored application and ticket notices, and review uploaded flyers.

- Use **Deadlines & tickets → Fellowships** for campus and national deadlines. Search by program, term, or deadline text. Estimates and dates missing a year need confirmation. All history includes earlier listings.
- **Add something** queues uploaded pages for private reading. Check the results against the original before acting.
- **Save** only records a decision. A calendar addition needs separate approval for that item. Email, purchases and automatic calendar additions are off.

**Stage 2 remains under evaluation.** The app and worker are live. Read [current results and gaps](docs/status.md), [operations](docs/runbook.md), [private extraction](docs/stage-2-runbook.md), [deployment](docs/deployment.md) and [acceptance criteria](docs/stage-plan.md). Stop before Stage 3.

## Run locally

Use Node 22 and Python 3.10+. `.env.local` is ignored; enter values directly there, never in chat or Git. Do not overwrite an existing file.

```sh
npm ci
npm run check:env
npm test
npm run test:db
npm run typecheck
npm run build
make check
npm run dev
```

For a new installation only, apply all migrations in order, create the owner Auth account, then register its UUID. Keep development separate from production.

```sh
npm run setup:owner -- EXISTING_AUTH_USER_UUID
npm run setup:sources
npm run dispatch
```

The last command runs the same collection service locally; it is **not** evidence of Trigger Cloud execution. See the runbook for the independent worker setup and hosted checks.

## Reproduce live and replay evidence

```sh
npm run collect:live -- --start=2026-10-20
npm run prove:live
node --import tsx scripts/prove-dispatcher-replay.ts
npm run evidence:inbox
```

Choose the current date explicitly for a new observation. Full responses, database backups, exported rows, HTML and screenshots remain under ignored `private/`. Sanitized reports are in `reports/stage-1-*.json`. The dispatcher replay explicitly replaces HTTP and Storage with saved-response/private-file test adapters; it executes the actual production handler and SQL, and makes no cloud-integration claim.

## Boundaries

Central collection follows and validates Localist pagination. Music covers its public preview only. Native event and occurrence identities are separate; replay preserves decisions. Unknown locations, timezone/end times and ticket availability remain visible. The catalog retains broad source listings before ranking. HQ member activity, stale archives and unconfigured social routes remain visible gaps; no campus-wide completeness promise is made.

Manual links are retained without fetching. Private uploads use OCR and deterministic extraction. Suggestions remain unverified until reviewed. Instagram collection is blocked and repair is paused. Hosted deletion remains disabled pending safe refresh and restore checks.

[Source registry](config/source-registry.json), [source evidence](docs/source-probe-findings.md), [coverage gaps](docs/coverage-gaps.md), [cost model](docs/cost-model.md), and the [evaluation scenarios](evaluation/cases.json) retain Stage 0 context. Scenario descriptions and test adapters are not live integration evidence.
