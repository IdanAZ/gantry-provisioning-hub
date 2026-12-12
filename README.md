# Gantry · Provisioning Hub

**Live demo:** https://gantry-provisioning-hub.pages.dev/

![Gantry overview](screenshots/desktop_overview.png)

## What is this?

When someone joins a company, changes role or leaves, they need the right access to many systems, quickly, and they must lose it just as quickly. Doing this by hand means tickets, emails and waiting, and accounts that nobody remembers stay open.

**Gantry** is a joiner / mover / leaver (JML) provisioning engine for a fictional insurer, Kestrel Mutual Insurance:

1. **Reads HR events.** Joiners, movers, leavers and attribute changes arrive from one source of truth, the HR feed.
2. **Plans access from birthright rules.** 33 rules by department and title decide which accounts and entitlements a person should get, keep or lose.
3. **Asks for approval on sensitive access.** Sensitive entitlements wait for the right approver, and separation-of-duties checks remove conflicting access before granting new access.
4. **Provisions across 10 target systems.** A directory (LDAP + SCIM), mail, VPN, SaaS apps, a database warehouse and two manual systems handled through ServiceDesk tickets.
5. **Handles failures.** A provisioning queue with per-connector concurrency, retries with exponential backoff, a dead-letter queue and connector pause/resume.
6. **Reconciles and proves it.** Reconciliation finds drift such as orphaned accounts, and every step is written to a SHA-256 hash-chained audit trail that can be verified.

## Live scenario with an outcome

The **Live scenario** plays a joiner, mover or leaver end to end, split between "What people see" and "Behind the scenes". Each run ends on an outcome screen: accounts created, changed or disabled per system, time to provision compared with a manual process, orphaned accounts removed, a recap timeline, a before/after comparison, and links to the event record and audit trail. The run is written into the live data, so it appears in HR events, the queue, the audit trail and SQL. **Try it yourself** sends a new event through the real engine running in the browser.

![Outcome of the joiner scenario](screenshots/desktop_finale_joiner.png)

## Screens

- **Overview:** 8 KPIs (time to provision and deprovision, operations, retries, dead-letter queue, approvals, orphaned accounts, connector health), operations per day, trend against the 15-minute target, items needing attention.
- **HR events:** list, event detail with plan and live progress, and a **Simulate HR event** form with live preview.
- **Provisioning queue** and **Approvals:** statuses, replay, close ticket, the request sent to each system (SCIM, LDIF, REST, SQL, ticket).
- **Connectors:** health, success rate, p95, queue depth, error budget, pause/resume, test connection, attribute mapping.
- **Birthright rules:** rule preview, separation-of-duties pairs, department × entitlement matrix, entitlement catalogue.
- **Reconciliation:** drift by system and findings with fix or accept-as-exception.
- **Audit trail:** hash chain, verify chain, filter, CSV export.
- **Data & SQL:** schema diagram and DuckDB-WASM in the browser over 11 live tables, with 8 preset queries.
- **For managers:** a plain-English explanation.

Every KPI, panel and area has a hover, focus or tap tooltip.

## What is real and what is simulated

The company, the people and all data are synthetic. The engine is real: it runs in the browser, plans from the rules, respects approvals, retries with backoff, writes the hash-chained audit trail and stores everything in tables you can query with SQL. Calls to target systems, their response times and errors are simulated. Secrets shown in payloads are obviously fake placeholders. The "manual process" times on the outcome screens are illustrative.

## Run locally

```sh
./build.sh                          # src/*.js -> site/app.js
python3 -m http.server 8950 --directory site
# open http://localhost:8950/
```

Regenerate the dataset with `python3 gen/generate.py` (deterministic, seed 20261212).

## Tests

```sh
cd test && npm i puppeteer-core     # Chrome at /usr/bin/google-chrome
node verify.mjs                     # 100 end-to-end checks
node a11y.mjs                       # axe-core, 20 views at 1440 and 390
```

Set `BASE` to test another host, e.g. `BASE=https://gantry-provisioning-hub.pages.dev/ node verify.mjs`.

## Layout

- `site/`: the deployable static site (Cloudflare Pages, no build step). DuckDB-WASM loads from jsDelivr when the Data & SQL page opens.
- `src/`: application source, concatenated by `build.sh`.
- `gen/`: synthetic data generator.
- `test/`: verification, accessibility and screenshot scripts.
- `screenshots/`: desktop 1440×900 and phone 390×844.

## License

MIT © 2026 Idan Azarya. Fonts: Archivo and DM Mono, SIL Open Font License (see `site/fonts/`).
