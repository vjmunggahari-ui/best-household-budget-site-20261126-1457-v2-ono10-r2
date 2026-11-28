# The Alder Household — Family Budget, November 2026

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/vjmunggahari-ui/best-household-budget-site-20261126-1457-v2-ono10-r2/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/vjmunggahari-ui/best-household-budget-site-20261126-1457-v2-ono10-r2/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

A working family budget for Mara & Tomas Alder and their kids June (9) and
Milo (6), November 2026. It answers one question at first glance — **is the
household OK this month?** — and then lets the family act on the answer.

## What it shows

- **Overview** — live totals strip (income $5,960 · spent $3,364.28 · set
  aside $700 · **left $1,895.72**), the verdict ("Comfortably ahead"), a
  spending donut, a needs-attention list where every problem carries its fix,
  and month-by-month comparison.
- **Transactions** — the full November ledger (30 movements), add / edit /
  delete (persisted in-page), filter by category, CSV and JSON export.
- **Budgets** — budget vs actual per category, with Utilities flagged at 106%
  ($15.00 over its $260 plan) beside the fix.
- **Bills** — 8 recurring bills, 7 of 8 paid; car insurance $118 due today,
  with a mark-paid button.
- **Goals** — emergency fund $4,120 of $6,000, holiday $860 of $1,500, new
  bikes $235 of $900, each with "left to go" and an add-money action.
- **Debts** — credit card $1,240 at 19.9% (clears in 12 months at $120/mo)
  and student loan $3,800 at 5.4% (28 months at $145/mo); payoff time is
  computed from balance, rate and payment, and the page says which debt to
  attack first.
- **Reports** — six months of income vs spending, with plain-language facts
  computed from the numbers.

## How the numbers work

Every figure is computed in the browser from one ledger (`app/data.js`) —
change a transaction and every total, chart and verdict updates. Moves
between the family's own savings pots are not counted as spending, and a
card payment settles spending already counted. Nothing leaves the page and
nothing loads over the network.

## Run it

Open `app/index.html` in a browser, or serve the folder and visit
`http://localhost:8124/`. `main.ts` (Node 22) hands the site in: it copies
`app/` and `screenshots/` to the output directory and writes `dossier.json`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are in `screenshots/` (see `shots.json` for which view each one
shows, including one at phone size).
