# Integration Control Tower — app

Production build of the Integration team's OpCo systems tracker. Vite + React +
TypeScript. Replaces the single-file `prototype/index.html`, which stays in the
repo as the design reference.

```bash
npm install
npm run dev        # http://localhost:4174
npm test           # rules tests
npm run build      # tsc -b && vite build → dist/
```

## Layout

```
src/
  domain/      types.ts, rules.ts, rules.test.ts   ← pure, no React, no I/O
  data/        seed.ts, adapter.ts                 ← the swap point
  store/       Data / Auth / Scope / Modal / Toast providers
  components/  layout/, tracker/, ui/
  pages/       SignIn, Tracker, NeedsAttention, admin/
  hooks/       useTrackerParams (phase, open cell, filters live in the URL)
```

`domain/rules.ts` is deliberately framework-free so the backend can port it
verbatim and both implementations can be run against `rules.test.ts`.

## The two seams engineering needs

**Data** — everything above `data/adapter.ts` works against the `DataAdapter`
interface. `localAdapter` (seed + localStorage) is the default; `httpAdapter`
is stubbed against the endpoint contract. Flip `VITE_DATA_SOURCE=http` and set
`VITE_API_BASE_URL`.

**Auth** — `store/AuthProvider.tsx`. `VITE_AUTH_MODE=mock` lets you pick a
seeded user. Real sign-in means implementing `signInWithGoogle` and keeping the
`SessionUser` shape; nothing else reads an identity provider.

See `.env.example` for every flag.

## Rules that must not regress

**Phase 2 progress is the share of working-layer steps completed — never
elapsed time since close.** The earlier `days_since_close / expected_days`
formula let the calendar move the bar: five OpCos over a year past close scored
89–96% while their Phase 1 access rows were still open. Step-driven, the same
portfolio reads under 50%. A milestone with nothing scoped is `unscoped` —
excluded from the average, not counted as 0% or as complete.

**Overdue applies only to work that is still open.** A confirmed item never
goes overdue, however long ago it was reported. This reflects Soumya's rule
that Phase 1 is binary and settled work does not decay.

**There is exactly one deadline concept.** An item is overdue when its own
clock — `anchor` (close or LOI) plus `daysAllowed` — runs out while it is
still incomplete. Nothing else. A cell is overdue because one of its items
is, never on a clock of its own.

Three things used to compete for this and could disagree: a per-function,
per-phase budget (`overdueDays1` / `overdueDays2`, defaulting to 90), a
per-item `dueOffsetDays` on the Propose form, and the anchor + days-allowed
pair on the template page. The first two are deleted; the third is the only
one left. An item with no `daysAllowed` has **no deadline** and says so —
there is deliberately no hidden default.

**Days in the template, a date at a company.** The distinction is the whole
design, and getting it backwards in either direction has been a bug twice.

*The template* (Admin → Standard Functionality Template, Admin → Functions)
stores `anchor` + `daysAllowed`. A template item applies to every OpCo at
once and they all closed on different days, so a literal date is not a thing
it can mean. `DeadlinePicker` still *looks* like a date picker — it draws a
real month grid against the most recently closed company so "30 days" can be
seen rather than imagined — but clicking a day sets the day count. No code
path writes a fixed date onto a template item.

*One company's row* stores `Requirement.dueDate`, a real date, set with a
plain date field in the cell drawer. Here the company is known, so a date is
exactly what a person means. It wins over the template outright, and
clearing it returns the row to the standard rather than freezing today's
resolved date onto it.

`overdueStateFor` is the only place either is resolved, and it returns
`deadlineFromTemplate` so the UI can say which one is in force. A per-OpCo
override in *days* also existed briefly; it was removed because it read as
arithmetic nobody asked for and — worse — was ignored by the overdue clock,
so setting it appeared to do nothing.

**Template changes are immediate and retroactive.** The checklist is resolved
from `ds.functions` on every read — nothing is ever copied onto an OpCo — so
approving an item makes it appear as Incomplete on every company at once,
including ones that were reading 100% for that function, and a newly added
OpCo starts with the whole list. There is no "apply the template" action and
no way to end up with a company quietly missing part of the standard.

**Phase 1 carries no partial credit,** and the at-risk flag is independent of
the checklist — a confirmed cell can still be flagged and must never read as
unconfirmed.

**Proposed items are inert.** Adding a confirmation item creates a `pending`
proposal that does not reach the grid, the counts or the drawer until an admin
approves it (`activeItems()` in `rules.ts` is the single choke point).

**The timeline's scale is days since close, never the calendar.** Every row
on Deployment grid → Timeline starts at its own company's close date, because
the portfolio spans two years of closes and a wall calendar would put
AutoHub and GemTalk in different halves of the chart with no common window
to compare. The axis stops a little past the longest *budget*, not the
longest *overrun* — letting AutoHub's 769 days set it squeezed everyone
else's 180-day window into the first fifth and made the view useless for the
companies actually in flight. A company past the end of the axis gets an
edge marker rather than a line pretending to be positioned.

**Vertical space above the grid is a budget.** The table's first row must be
visible without scrolling on a laptop. Explanations go in an `InfoTip` next
to the thing they explain, not in paragraphs on the page; page-level controls
go on the shell's title row via `PageActions`. Four stacked bands of chrome
is how it got bad the first time.

**Flags are resolved, never deleted.** Resolving requires an explanation and
moves the flag into `flagHistory` with the resolver and date attached.

**Attaching evidence uses the same check as changing a status** —
`canEditTask`. Settled on the Sep 22 call after being raised twice as a
suspected bug; it is not one. Evidence is an assertion that the work is done,
so it carries the weight of the status it supports, and a read-only viewer who
could file proof could effectively pre-confirm an item. Raising a flag stays
open to everyone, because that is the opposite act. See the block comment on
`canAttachEvidence` in `domain/access.ts` before changing it.

**Function lead is a per-pair grant, not a role.** `User.functionLeads` holds
`${functionId}|${opcoId}` keys. It grants add/delete of tasks in that one
function at that one company, plus visibility of that company and the right to
tick items inside it — and nothing anywhere else. It stacks with `taskScope`
rather than replacing it. `leadKey()` and `taskKey()` build the same-shaped
string from different things and their lists must never be compared; there is
a test for exactly that confusion.

**The status `'na'` is displayed as "Disabled".** Renamed from "N/A" and "Out
of scope" on Sep 22. The stored value is unchanged — renaming it would
invalidate every saved dataset for a wording change. Read the label from
`STATUS_LABELS` and never inline it; three competing names for one state is
how this started.

## Known gaps

- **No UI to edit an OpCo POC.** The field is read-only in the drawer and there
  is no mutation for it. The "rows with no named OpCo POC" metric therefore
  counts a gap nobody can currently close from inside the app.
- **`Requirement.notes` is a static description, not a comment thread.** One
  string, overwritten wholesale, with no author, timestamp or history — and
  nothing in the UI edits it after creation. Converting it to item-level
  comments (the DCC template) is a separate piece of work.
- **Proposer and approver are the same people today,** because all four users
  are Admin. The mechanism is real; the separation of duties is not, until
  function leads get logins (open question 1).
- **Items added with a brand-new function are active, not proposed.** Only
  adding to an existing function goes through approval.
- **Search in the top bar is not wired.**
