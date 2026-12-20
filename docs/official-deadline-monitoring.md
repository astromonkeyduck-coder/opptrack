# Official fellowship, research and career deadline monitoring

## December 19, 2026 · FSU fellowship tables

The [Office of National Fellowships](https://onf.fsu.edu/important-dates) replaced its single list with tables. An HTTP 200 response with the wrong layout correctly left the prior successful listing in place. The ONF parser now handles both formats. Other routes retain their previous parser. See [release checks](../reports/tracker-checkpoint-20261219.json).

- A successful table scan keeps campus and national deadlines separate. Each identity combines the term, normalized title and deadline scope. Changing one deadline revises that record. Reordering does not create a new one.
- A term is display context. A campus date can precede its named term by a calendar year. Only an explicit full, nonprojected date can become a calendar day. Missing years, estimates, approximations and TBA stay undated. N/A means no milestone for that column.
- The first successful table scan records term IDs in the existing cursor. Upcoming views use those terms. Earlier lists and terms remain available under **All history**. A removed row in a still-active term can remain visible. Check the source before acting. The collector never infers cancellation from omission.
- A malformed table, detached heading, ambiguous column, duplicated program identity or invalid date leaves the last successful cursor intact and reports a collection problem. The read-only monitor creates no reminders.

## Historical rollout

The user explicitly requested these bounded official sources on October 21, 2026. The adapter is `official-deadlines-v1`; source seeds and exact public routes are in [the route configuration](../config/official-deadline-routes.json). The Stage 0 source registry remains historical access evidence. The existing ONF source identity `fsu-onf-dates` is reused; CRE and Career have distinct identities. All three routes have now succeeded on the genuine scheduled Production run recorded below; the earlier public probes remain separate historical evidence.

| Route | Actual fresh read at 23:39 UTC October 21 | Limits |
| --- | --- | --- |
| [ONF Important Dates](https://onf.fsu.edu/important-dates) | One captured HTML response; 18 fellowship programs / 18 closing milestones | Rows omit individual years under a 2026–2027 heading; all retain source text and unknown absolute dates. Four approximate/TBA rows remain approximate. Workshops are outside this parser. Publisher editor IDs can change when a page is rewritten. |
| [CRE public application directory](https://fsu-cre.smapply.us/prog/ds/?page=1&base_query=all) | Two complete JSON pages, all 14 programs / 28 opening-or-closing milestones; five future exact closes, eight past closes, one unpublished close | Public program windows only, no applications/applicant profiles/login. Old program descriptions, eligibility and cross-page conflicts are not resolved by the directory. |
| [Career Center Intern FSU](https://career.fsu.edu/programs-services/internfsu) | One captured HTML response; one Spring 2027 program / two student milestones | October 15 opening and November 9 at 11:59 PM closing omit row years/timezone. They remain unknown absolute dates rather than assigning 2026 from the season. Employer/admin steps and NoleNetwork vacancies are excluded. |

The fresh run made **four GETs / 235,362 response bytes**, normalizing **33 programs / 48 milestones / zero attendance occurrences**. Complete raw captures stay ignored and mode 0600 under `private/official-deadlines-live/`. A local replay of these actual responses produced identical native identities and semantic hashes for every route. This is local network/replay evidence, separate from Trigger scheduling, hosted storage and the owner interface. The [sanitized collection report](../reports/official-deadlines-collection.json) preserves the first DNS-denied attempts as failures.

The five explicit future CRE closing dates are Global Scholars Ambassador November 2, Global Scholars 2027 November 6, FURC funding November 7, Julius Scholars December 1, and IDEA Grants February 1, 2027. Each exact local clock and literal EST/EDT offset comes from the portal, including Julius Scholars' explicit `12:00 AM` at the start of December 1. The interface must show source text and uncertainty rather than presenting a guessed end-of-day reminder. The portal's fixed EST/EDT offsets are represented by IANA fixed-offset zones `Etc/GMT+5` / `Etc/GMT+4`; no DST correction is silently substituted.

Programs and milestones remain separate from attendance occurrences. A changed deadline updates the same native milestone identity and fact version. Closed records remain historical; a disappearing program does not establish cancellation. Save, application submission, email delivery and calendar approval are separate actions. This extension enables none of those executions. In-app monitoring/freshness does not mean a Resend alert was sent.

Run read-only proof with:

```sh
node --import tsx scripts/probe-official-deadlines.ts
node --import tsx --test tests/official-deadlines.test.ts
```

The parser checks complete HTML, exact section/table association, expected native IDs and duplicate protection. The CRE envelope must have stable totals/pages and every page must be visited, with no repeated identities, unexplained empty pages or premature terminal page. A login/error page, schema mismatch, redirect outside the exact allowlist, HTTP failure, interrupted/oversized response or page budget exhaustion never becomes “nothing new.” Failed/partial batches retain a reason and do not advance a cursor. Runtime evidence validation reconstructs each row from its private capture and checks the normalized milestone's identity/date against that evidence.

## Actual scheduled Production ingestion

The migration is applied as hosted `20261021235402`; the exact four-source activation completed at **`2026-10-21T23:59:04.171094Z`**, after the collector deployment was verified. No unrelated source configuration or environment variable changed. Production worker `20261022.1` then ran **`run_06gm1sfdc83ge1to43d0erep01`**, with non-test scheduled provenance on schedule `sched_7piwpgtckcngy15icqk45`, nominal `2026-10-22T00:00Z`. Actual execution was `00:10:49.350–00:11:36.981Z` (8:10:49–8:11:37 pm Eastern October 21).

| Source | Correlated SQL source-run ID | Actual source fetch, October 22 UTC | Persisted facts |
| --- | --- | --- | --- |
| Career | `ade3a2f3-18fb-47af-aecc-2e65760c257f` | `00:11:09.667–00:11:09.837Z` | One program / two milestones / one private capture |
| CRE | `efd5f16d-9df6-46ac-abe5-c35abae3e67f` | `00:11:10.577–00:11:11.008Z` | 14 programs / 28 milestones / two private captures |
| ONF | `20bdccb2-b506-4b1f-943f-942bf5687fc3` | `00:11:11.765–00:11:11.874Z` | 18 programs / 18 milestones / one private capture |

All three were healthy with released leases at `00:11:54.382315Z`; their next nominal poll was **`2026-10-22T06:00Z`**. The same run verified Central, Music, HQ and Opening Nights, for **seven public successes and 27 blocked Instagram sources**. Instagram repair is paused by the user; retained failures remain visible. The combined database has **66 milestones**: 48 application milestones and 18 current ticket notices, with zero duplicate milestone native groups. The authenticated [deadline inbox](https://luxury-longma-01d2fa.netlify.app/deadlines) displayed 44 upcoming or undated notices and successful source health.

A populated hosted rollback audit passed **12/12** at `00:12:15.551641Z`, including owner visibility, other-user and anonymous denial, private capture metadata, worker-only leasing and protected source configuration. This proves SQL roles/local claims, not signed-JWT or Storage HTTP body access. The public fetches and Cloud ingestion are live; synthetic provider responses and in-memory Storage remain confined to replay tests. The laptop was active; this is not powered-off or physical-phone proof, nor completion of every Stage 1 acceptance gate. [Scheduled release evidence](../reports/official-monitors-hosted-release.json), [policy results](../reports/official-hosted-policy-checks.json).

All three routes are targeted every six hours within the existing hourly dispatcher. At the observed two-page CRE directory, this is **480 public GETs and about 28.24 MB response bodies per 30 days**. Upstream public GET charges are zero. The observed combined scheduled run displayed **46 billed seconds / $0.00157993** before credits ($0.000025 invocation + $0.00155493 compute), including all seven public producers and 27 blocked Instagram attempts. This is not marginal deadline cost, an invoice or a monthly average. No upgrade or paid connector was enabled. Retention deletion stays disabled. The public vendor bundles used to discover the endpoint are exploratory evidence only; production never fetches or executes them.

Coverage stays bounded: no all-FSU completeness claim, general web search worker, private research portal, employer detail scraping, fellowship-provider reconciliation, automated application, organizer contact, paid connector, model/OCR, email execution or calendar writer. Missing years, stale program descriptions and applicant-specific eligibility remain visible. Stage 2 has not started.
