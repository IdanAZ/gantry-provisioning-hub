# Gantry · Provisioning Hub (JML provisioning engine demo)


Brand: renamed from "Switchyard" to "Gantry" on 11 Dec 2026 because Switchyard is the brand of the Model routing / FinOps demo (/workspace/model_finops/).
Status (12 Dec 2026, 17:47 Asia/Jerusalem): Idan approved go-live. Live at https://gantry-provisioning-hub.pages.dev/ (Cloudflare Pages project gantry-provisioning-hub, production deployment b10802c0-e3b8-465c-b9c3-8b1391894423; 25/25 files + index 200, sha256 match, title OK). GitHub repo IdanAZ/gantry-provisioning-hub, local copy C:\Users\idan9\gantry. LinkedIn not touched.

## What it is
A static, single-page provisioning console for a fictional insurer, "Kestrel Mutual Insurance". HR events (joiner / mover / leaver / attribute change) drive account create / update / disable and entitlement grant / revoke across 10 target systems. All data is synthetic.
Look: warm graphite + signal orange ("gantry crane") theme, Archivo + DM Mono (self-hosted, SIL OFL). Distinct from ER Triage (green), ETL Control Room (navy), Identity Desk/Fabric (cyan/white), Plumbline (plum/amber), Sluice (ink/teal).

## Screens (hash router)
- Overview: 8 KPIs (time to provision/deprovision, ops, retries, DLQ, approvals, orphans, connector health), ops/day stacked bars, TTP trend vs 15-min target, needs-attention, connector health strip, JML mix, recent events
- Live scenario (#/scenario/joiner|mover|leaver[/step]): split screen, "What people see" vs "Behind the scenes", autoplay with pause/step/jump, ends on an Outcome screen (headline, 6 count-up KPIs, per-system results, recap timeline that jumps back, before/after comparison, evidence links to the event + audit trail, CTAs: Replay / Next scenario / Try it yourself / Open the event record). The run is committed to the session data (event, ops, approvals, accounts, audit).
  - Joiner: Maya Levin, Fraud Investigator → identity match, username collision, 9 birthright rules, plan, phone approval for fraud access, 5 connectors with a ClaimsCore 429 + backoff retry, badge ticket, read-back verify.
  - Mover: Daniel Ortiz, Claims → Finance AP → access diff, SoD (Claims adjuster + AP invoice entry), revoke-before-grant gate, ClaimsCore account disabled.
  - Leaver: Ruth Navon → inventory finds unlinked orphan rnavon_test (RC-5001), sessions killed first, handover to manager, 5 disabled + 2 ServiceDesk tickets, blocked sign-in.
- HR events: list + filters; event detail with plan, live progress, approvals; Simulate HR event form with live preview (real in-browser engine)
- Provisioning queue: active / DLQ / tickets / awaiting approval; replay, close ticket; op drawer shows the actual SCIM / LDIF / REST / SQL GRANT payload and attempts
- Approvals: pending / decided, approve / reject (releases or cancels the op)
- Connectors: 10 cards (health, success, p95, queue depth, error budget, sparkline), pause/resume, test connection, details drawer with attribute mapping
- Birthright rules: rule preview, SoD pairs with live holder counts, department × entitlement matrix, rules, entitlement catalogue
- Reconciliation: drift by system, findings (orphan, leaver still enabled, missing, access outside rules, attribute mismatch) with fix / accept-as-exception, run reconciliation
- Audit trail: SHA-256 hash chain, verify chain (detects tampering), filter by event, CSV export
- Data & SQL: ER diagram + DuckDB-WASM 1.29.0 (jsDelivr, lazy) over 11 live tables, 8 presets
- For managers: plain-English explanation

Every KPI, panel and area has a hover / focus / tap tooltip (TIPS in src/03_tips.js; verify checks none are missing).

## Engine (src/02_engine.js)
Plans from birthright rules; dependencies (DIR first, grants after create, mover revokes before grants, leaver DIR first); per-connector concurrency 3; transient errors retry with exponential backoff up to 5 attempts, permanent → dead letter; manual systems → ServiceDesk ticket; sensitive grants wait for approval; every step appended to the hash-chained audit log. Session state in localStorage `gantry.v1` (Reset demo data in the sidebar).

## Paths
- `site/` deployable static site (~2.4 MB incl. CSVs + bundle.json). `src/*.js` → `./build.sh` → `site/app.js`
- `gen/generate.py` deterministic generator (seed 20261212) → `site/data/*.csv` + `bundle.json`
- `test/verify.mjs` (100 checks), `test/a11y.mjs` (axe-core, 20 views × desktop + phone), `test/shots.mjs`, `test/smoke.mjs`
- `screenshots/` desktop 1440×900 and phone 390×844 @3x

## Dataset (synthetic)
667 workers, 10 systems, 31 entitlements (13 sensitive), 33 birthright rules, ~3,600 accounts, ~4,000 entitlement assignments, 116 HR events / ~650 operations over 30 days, approvals, 34 reconciliation findings, ~1,430 hash-chained audit records. Fake secrets only ("demo-signature-not-real", "demo-token-not-real").

## Go-live checklist (done 12 Dec 2026, except LinkedIn)
1. Cloudflare Pages project (e.g. `gantry-provisioning-hub`) via Cloudflare MCP; upload ALL files every deploy; verify each file 200 + hashes + <title>.
2. GitHub repo (e.g. `gantry-provisioning-hub`) via the MSI (box has no GitHub auth).
3. Copy to MSI (e.g. C:\Users\idan9\gantry).
4. LinkedIn Featured "Add a link" (Featured only, no post).
