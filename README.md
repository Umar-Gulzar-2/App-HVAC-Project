# HVAC Comply

A mobile app for small U.S. commercial HVAC companies to manage commercial projects, AC equipment,
refrigerant records, service history, and compliance attention cases.

**Users:** Owner / Administrator · HVAC Technician

> HVAC Comply is a student prototype for commercial HVAC recordkeeping and limited
> compliance-attention support. It is not an EPA-approved product and does not guarantee
> regulatory compliance. Always verify current regulations independently.

---

## Tech stack (course starter versions — do not upgrade independently)

| Package | Version |
|---|---|
| Expo SDK | 57 (`expo ~57.0.26`) |
| Expo Status Bar | `~57.0.1` |
| React | `19.2.3` |
| React Native | `0.86.3` |
| Language | JavaScript ES2020+ (no TypeScript) |
| Navigation | Expo Router (file-based) |
| State | React hooks, Context API, `useReducer` |
| Storage | AsyncStorage / Expo SecureStore (wired in Chunk 2) |
| Date picker | `@react-native-community/datetimepicker 9.1.0` — the exact version
  SDK 57 validates (`expo/bundledNativeModules.json`), installed with
  `npx expo install`, so it runs in Expo Go with no development build. Expo,
  React and React Native versions were unchanged by the install. |
| Testing | Jest + React Native Testing Library (native) · Jest + jsdom +
  react-native-web (`npm run test:web`) |
| Build | EAS Build + EAS Update (`eas.json` included) |

## Run it

```bash
npm install
npm start          # then press w for browser, or scan with Expo Go on Android
npm test           # watch mode
npm run test:ci    # single run with coverage
npm run test:web   # renders every screen as real HTML (jsdom + react-native-web)
npm run test:all   # both projects
npx expo-doctor    # health check (should be 21/21)
```

## Design system

Production-grade, synthesized from top-world mobile patterns:

- **Navigation** — Material 3 bottom tab bar (icon + label, active pill indicator).
  Tabs adapt to the signed-in role: administrators get Catalog and History,
  technicians get Records and Review.
  Native headers appear **only** on detail screens (Unit Details, New Service
  Record, Technician Accounts, Install a Unit, Company Settings); tab screens use
  in-content headers (overline greeting + title + one supporting line).
- **No duplicate profile entry point** — both bottom bars end in a Profile tab, so
  no screen header and no dashboard carries a profile avatar. A second door to the
  same screen is clutter, not convenience: Instagram, Slack, Discord, WhatsApp and
  Telegram all put the profile in the last tab and none of them also puts an avatar
  shortcut on the home screen. Avatars stay where they mean *identity* rather than
  navigation — the profile screen head and rows in a people directory.
- **No nested interactive elements** — a list row and its ⋯ overflow button are
  *siblings*, never nested. Both carry `accessibilityRole="button"`, which
  react-native-web renders as a real HTML `<button>`; a `<button>` inside a
  `<button>` is invalid HTML and React logs a nesting error on every row. It is
  also the honest structure — they are two independent controls. The same rule
  applies to overlays: a sheet's backdrop dismisses on tap but carries **no**
  `accessibilityRole`, because marking it a button made react-native-web render a
  `<button>` wrapping the close button and every form control inside it (seven
  nested buttons on the technician's certification sheet, three on the catalog's).
  The accessible way out of a sheet is its Close button; the backdrop stays a
  pointer convenience. Verified by rendering every screen through react-native-web
  **with its overlays open** — a scan that passes without opening the sheet proves
  nothing — and by permanent `within(row).queryByTestId(menu)` guards in the suite.
- **Role is not a preference** — no screen lets a signed-in user switch role. The
  technician profile used to carry an Administrator | Technician pill, which
  contradicted the separation both workspaces are built on and would have been a
  lie the moment real auth existed: role is enforced by Firestore rules in Chunk 2,
  never by a client-side toggle. To work in the other workspace you sign out and
  sign in as that role.
- **Never store what can be derived** — a stored copy of a number the app can
  compute drifts, and here it drifted into a compliance document. Installed-unit
  rows carried their own `lastService` and `serviceCount`, which nothing rewrote
  when a visit was logged; one seeded appliance claimed a service date while
  having no records at all, and the EPA report printed that date two lines above
  "No service records on file for this appliance". Both fields are gone: the last
  visit and the count come from the log through `lastServiceFor` /
  `serviceCountFor` (servicing) and `lastVisitFor` / `visitCountFor` (any entry),
  the same helpers the report, the picker and the appliance screen use, so one log
  is the only source of truth.
- **A visit and a service record are two different numbers** — installing an
  appliance writes the first entry in its history, so a machine is never a row
  with nothing behind it. But commissioning is not servicing, and the two counts
  answer different questions: the app shows *visits* (every entry, so a unit
  installed last week reads "1 visit · Installed Jun 02, 2024" rather than
  pretending nobody has been) while the EPA report shows *service records*
  (commissioning excluded), because a document asked "when was this last
  serviced?" must not answer with the day it was installed. `INSTALL_RECORD_TYPE`
  in `utils/report.js` is the single source of that distinction; the report
  already prints each appliance's install date in its register block, so nothing
  is lost by excluding it from the service log.
- **Never invent a regulatory deadline** — the app states only what EPA actually
  requires. Section 608 certification credentials do not expire, so the technician
  profile collects no expiry or renewal date; a date field there would send someone
  chasing a card that is already valid for life.
- **One control per kind of choice** — a value picked from a list that grows
  (job sites, AC models) is a dropdown field that opens a bottom sheet, because
  Material 3 puts single-select form values in an exposed dropdown and allows a
  native picker on mobile, and because a sheet keeps the two lines an AC model
  needs — "Carrier 48TC*24" over "Rooftop Unit · 20 tons" — readable where chips
  flatten them and a native spinner truncates them. A short fixed enum
  (refrigerant type, equipment type, EPA certification type) stays a chip row:
  every option visible at once, one tap, nothing opens. Stacked option rows are
  for browsing a collection, not for filling a form — four 68px model rows pushed
  the rest of the install form off the screen.
- **Dates come from a calendar, not a keyboard** — the install date opens the
  platform picker (`DateField`), which on Android is the Material calendar dialog
  with its own keyboard-input toggle. A typed date is how "11/7", "Nov 7th" and
  "last tuesday" reach a record an EPA inspector reads. The field opens on today
  because an installation is normally logged the day it happens, and it cannot be
  set in the future — a future install date is a mistake, not a plan — while past
  dates stay open so older units can be added to the register. Values are stored
  in the app's existing "Mar 15, 2024" form, built from local date parts;
  `toISOString()` would shift the day for anyone not on GMT.
- **The header owns the screen title** — a pushed screen with a native header
  does not repeat that title in its own content. Install a Unit had both, plus an
  explanatory paragraph; the field labels already say what each field is.
- **A screen shows only the data its owner produces** — the catalog lists the
  fields the administrator typed into a form and nothing else. Units installed,
  service records logged and last-service dates are *technician* output, so they
  live in History and Technician Accounts, not on the administrator's data-entry
  screen. Mixing the two implied the admin manages installed units from the
  catalog, which the role boundary forbids.
- **One collection per screen, switched not stacked** — where two related
  collections share a destination, a segmented control switches between them
  rather than stacking them in one scroll. Stacked, the second list falls below
  the fold; as separate bottom tabs, reference data eats navigation slots. Both
  views must share the same row anatomy or the switch feels like a different
  screen. See `ui/SegmentedControl`.
- **Two row shapes, one per kind of noun: people and things.** Every list in this
  app gets the shape that matches what its rows ARE:
  - **The technician roster is a people directory.** Circular avatar (Material 3's
    avatar guidance: a circle represents a **person**), name, sign-in email, an
    inline badge when access is paused, and the kebab with Edit / Pause / Delete —
    the same anatomy as the member lists in Slack admin, Google Workspace and
    GitHub. An earlier revision carried a right-aligned workload column here
    ("8 records", "Last today"), and it was the same category error the Catalog
    corrected: those numbers are produced by technicians in the field, and on a
    screen whose job is account CRUD they only invite the owner to judge people by
    a column while they are trying to add, pause or delete a login. Workload lives
    where the work lives — the technician's feed, the site summaries under
    History, and Reports. The one place a person's record count still appears is
    the delete confirmation, where an irreversible action needs it.
  - **The Catalog is a registry, and registries lead with a cue for the kind of
    thing.** Shopify's product list, Square's item library and Stripe's object
    lists all open the row with a square cue, carry one secondary line and end in
    a single trailing control; Material 3 reserves circles for people and squares
    for products and other content. So a site row leads with a building tile and
    a model row with a cube tile, then the name, one supporting line, an inline
    badge ONLY when an entry deviates from the default (inactive), and the kebab
    as a sibling control for Edit / Deactivate / Delete. The earlier text-first
    rows stacked three grey lines — name, address, site contact — and the badge
    changed the row height; the contact now lives in the edit sheet and on the
    technician's site card, where someone actually needs it.
  - **Row height is constant within a list.** Mixed heights break the scroll
    rhythm and measurably slow scanning, so a badge renders inline with the title
    instead of adding a line.
- **Two row shapes, because a list answers one of two questions.** `ui/ListRow`
  is a **people row**: circular avatar, name, one supporting line, an inline
  status badge, and the kebab as a *sibling* control. It answers "whose account is
  this, and what can I do to it?" — the technician roster. `ui/DrillRow` is a
  **drill-in row**: a leading tile, a name, one supporting line, compact fact
  pills, and a chevron — or a kebab instead of the chevron when the row is managed
  in place, as catalog entries are. It answers "which one of these is the place or the machine I
  want?" — the team feed, the appliance rows on Home, the log-a-visit flow and the
  administrator's Catalog. Material 3 asks
  a leading icon to be "a quick visual cue that relates to the item's label text,
  helping people scan the list" and reserves trailing text for "a price, count, or
  date", which is exactly the tile-and-pill split; the chevron is the iOS disclosure
  indicator, and a people row must NOT carry one, because it opens a menu rather
  than a screen. Both shapes keep the same two invariants: constant row height
  within a list, and a divider inset to the text column so it never crosses the
  leading graphic. That divider is drawn as its own 1px element above the row — the
  first version put its margin on the row wrapper, which indented the whole of every
  row after the first (tile, text, pills and chevron together) until the list read
  as a staircase. A divider is a line, not a container; `MenuRow` had it right all
  along.
- **The fewest facts that still answer the question.** A site row needs "is there
  anything to log here?", so it carries appliances and visits. An appliance row
  needs "is this the machine I am standing in front of, and when was it last
  touched?", so it carries the unit ID, the serial and ONE pill — `Last visit
  Nov 12, 2026` or `Installed Jun 02, 2024`, words that keep a commissioned-only
  machine from reading as a serviced one. Its visit count is on its own screen; a
  second pill wrapped to two lines on a 360dp phone and broke the constant row
  height the list depends on. The field-service apps technicians rate highest put
  the identifying facts on the row — Housecall Pro's equipment item shows make,
  model, serial and last service date, Jobber's job card shows client, address and
  time — so nobody has to open a record to learn where they are going.
- **Shared list primitives** — `ui/SegmentedControl` (equal-weight sister-view
  switch), `ui/FilterChips` (status chips whose counts survive switching),
  `ui/ListRow` (declarative people row: optional avatar, title/subtitle/meta,
  inline badge, optional right-aligned metric column, sibling overflow button; plus
  `ListGroup` for the inset container), `ui/DrillRow` (declarative drill-in row),
  `ui/StatPill` (one icon plus a few words) and `ui/FactStrip` (headline numbers
  separated by hairlines, `tone` picking the role colour). Written once so every
  list in the app filters and scans the same way — `StatPill` and `FactStrip` were
  private to the administrator's Service history screen until the technician's
  log-a-visit flow needed the identical vocabulary, and two screens inventing two
  pill styles is how a design drifts.
- **The signed-in header carries the person, not the brand.** Neither home shows
  the app logo or an avatar at the top — the greeting and the day lead instead.
  Apple's HIG is explicit: "Resist the temptation to display your logo
  throughout your app… especially in navigation bars, where a title is more
  helpful", because someone signed in already knows which app they are holding;
  Material 3's top app bar anatomy is a leading navigation button, a headline
  and trailing actions, with an image logo at most an optional decoration; and
  the field-service apps this project models itself on (Jobber's four-section
  home, Housecall Pro's attention-first dashboard) lead with work, never with
  the brand mark. The mark therefore appears only where the brand IS the
  message — the welcome, login and signup screens. The avatar appears only
  where the account's door is: the Profile tab. SAP Fiori's M3 app-bar guidance
  reserves a trailing profile slot for the main home page of apps whose account
  has no other door; here both workspaces have a Profile tab, so an avatar at
  the top would be a second door to the same room. Both homes greet by daypart
  and first name — "Good afternoon, James" — which is the title Apple says is
  more helpful than a logo.
- **Counts are always pluralized through one helper** — every rendered number
  goes through `pluralize(n, 'unit')`, never a hand-written
  `` `${n} units` ``. A fixed plural reads as a defect at exactly n = 1: "all 1
  sites", "1 records logged", "1 cases". Five files carried that bug and were
  swept in one pass; `pluralize` itself is pinned at n = 0, 1 and many.
- **Field-ready** — 48dp+ touch targets, high-contrast text, card lists with
  name/address/time/status visible at a glance, FAB for the primary create action,
  3–4 taps max for core tasks.
- **States** — loading (skeleton/spinner), empty (one clear action), and error
  (with retry) are first-class on every list. Errors are never shown as "empty".
- **Colors** — deep navy `#0F2A44` (trust), teal `#0E9BB5` (action), slate neutrals,
  amber for needs-review, emerald for success. 8pt spacing grid, one primary
  action per screen.

## App flow (per proposal)

1. **Welcome** (app launch) → two paths: *Create company account* or *Sign in*.
2. **Company setup** (sign-up) — the owner fills in company details → enters the
   **Administrator workspace**. Technicians are added later by the admin, never here.
3. **Sign-in** — each user signs in and the app assigns their role from saved
   account data → administrators enter the **Admin workspace**, technicians enter
   the **completely separate Technician workspace**.

### Administrator workspace (tabs: Home · Catalog · History · Profile)

- **Home** — glance, then go: review-queue hero, a company count strip
  (projects, team, units, records), and a **Manage** grid of four equal tiles in
  2×2 — Service history, Catalog, Technicians, Attention. No project list and no
  team list on this screen; those live on their own screens, so nothing repeats
  (Proposal Screen 2).
- **Catalog** (tab `projects`) — the reference data the administrator enters and
  maintains: commercial projects (sites) and AC models (equipment
  specifications). Add, edit, deactivate and permanently delete both
  (Proposal Screen 3). Structure and reasoning:
  - **One screen, one collection visible at a time, switched by a segmented
    control** (Projects | AC Models). Stacked in one scroll, the second list sat
    below the fold and effectively did not exist until you scrolled; as two
    bottom tabs, a reference catalog took two of the bar's four slots. A
    segmented control is the pattern left, and the right one — Apple's HIG
    prescribes it for "closely related but mutually exclusive" sister views, and
    Material 3 ships `SegmentedButton` for the same job. Segments carry equal
    visual weight, because neither collection is the default or the important
    one. Both views render the same row anatomy under the same search bar and
    chips, so the switch never feels like a different screen.
  - **Only what the administrator entered appears on a row.**
    Projects show name · address · status — the site contact lives in the edit
    sheet and on the technician's site card, not as a third grey line. AC models show
    manufacturer + model · equipment type · capacity · status. Earlier revisions
    printed derived counts on every row — "2 units", "2 records", "1 installed",
    "Last service …". Those numbers are **not** the administrator's data: they
    are produced by technicians registering units and logging visits. Showing
    them here mixed two jobs on one screen and implied the admin manages
    installed units from the catalog, which is against the role boundary —
    registration happens technician-side and the admin only ever views units.
  - **The catalog's real job is to be the source list a technician picks from.**
    At first install `InstallUnit` offers exactly `models.filter(m => m.status ===
    'active')`, so deactivating a model here removes it from what technicians can
    choose. That is what makes this screen data entry rather than a dashboard.
  - **The counts did not leave the app — they moved to where the work is.**
    History reports units, records and last activity per site; Technician
    Accounts reports records per person. Both derive their numbers live from the
    store.
  - **One FAB, whose label follows the segment** ("Add project" / "Add model").
    Because only one collection is visible at a time there is exactly one create
    action on screen, which is the condition under which a single FAB is correct.
    Two section-header Add buttons were the workaround for showing both at once.
  - **Switching collection clears the search and the status chip.** Carrying
    "daikin" from AC Models into Projects would show an empty list that looks
    like the app lost every project.
  - **Status chips count the open collection** — Projects: All (4) · Active (3) ·
    Inactive (1); AC Models: All (4) · Active (4) · Inactive (0). Counts describe
    the collection, not the view: they narrow with the search but never change
    when a chip is tapped.
  - **The delete confirmation is the one place this screen still counts.** It
    names the appliances and log entries that survive — service visits and each
    appliance's installation — because an
    irreversible action cannot be informed without them. Those figures are
    computed live from the store at the moment the dialog opens — never read from
    a stored field.
  - **Stored fiction removed from the seed data.** `MOCK_PROJECTS` carried
    `unitCount: 6 / 4 / 8 / 3` and a `lastService` date per site, while the real
    figures were 2 / 1 / 1 / 0. Nothing read them once the counts left the rows,
    so both fields are deleted rather than left to tempt someone into rendering
    them again.
- **History** — ONE screen for everything technicians logged, in two levels:
  1. **Projects only** — every site with its appliance count, record count,
     and last activity, sorted by most recent. Sites deleted from the catalog
     still appear here, rebuilt from the equipment left behind and badged
     *Removed*, so the log outlives the catalog entry. **This level carries the
     one and only export button** (Proposal Screen 6).
  2. **Tap a project** — all appliances at that site grouped by unit, each
     with its identity facts (serial, refrigerant, full charge, install date)
     and its full service log newest-first; tap any visit to expand the
     complete record. Units sort by Most recent / Unit ID / Model. **Read-only:
     there is deliberately no export button here.**

  **Why one export instead of one per site.** The report used to be a button on
  every project detail screen, which produced one document per site and left no
  way to hand an inspector the whole business. An inspector asks a *business*
  for its records, appliance by appliance — not site by site — so the single
  button on level 1 builds **one company-wide document covering every site**,
  including sites removed from the catalog. Its label says what it covers
  ("Download EPA report · all 4 sites"), and it disappears entirely when there
  is nothing on file, because a report with no sites in it says nothing.
- **Review** — open attention cases; only the admin can resolve or close a case
  with a recorded reason (Proposal Feature 5). Reached from the Home hero and
  Profile.
- **Technician Accounts** (pushed route `/team`, reached from the Home tile or
  Profile) — full CRUD on technician accounts: add, edit, pause access, restore
  access (Proposal Feature 1). Structure and reasoning:
  - **A directory of rows, not a grid of cards.** Cards would roughly triple the
    vertical space per person and push most of the team below the fold; a roster
    has to be scannable in one glance, and there is no workflow here a card serves
    better than a row (Slack admin, Google Workspace, Rippling).
  - **Status chips carry live counts** — All (4) · Active (3) · Inactive (1). The
    counts describe the roster, not the current view, so they stay put while you
    switch chips and only narrow with the search. This also replaces the old
    "4 TECHNICIANS" heading, which said the same thing twice.
  - **Two groups when filtered to All** — *On the team* and *Access paused*. Paused
    accounts stay listed because service history still references them, but they
    sit apart so nobody assigns work to an account that cannot sign in. When one
    status is selected the group heading drops out, since it would only repeat the
    chip. Groups do **not** collapse: collapsing suits a long reference catalog,
    whereas a roster you assign work from should be fully visible.
  - **Row anatomy** — avatar 40 → name 16/600 with the status badge inline →
    email 13 → the ⋯ button as a *sibling* beside it at 44×44. No workload column:
    those numbers are technician-produced and belong to their workspace and to
    Reports, not to an account row — the delete confirmation is the one place a
    person's record count appears, because an irreversible action needs it.
    Dividers are inset past the avatar column so they never cross it. Only the
    exception state gets a badge — labelling every active person "Active" is
    noise — and it reads *Inactive* in words, so the state is never carried by
    colour alone.
  - **The workload moved out of the sentence.** It used to read "4 records · Last
    active 5 days ago" as a third grey line under the email — which is the shape
    of a social profile row, and it made the roster impossible to compare at a
    glance. Now the counts sit right-aligned in their own column, so scanning
    down the team reads 4 · 0 · 0 · 0 and who is idle is obvious. Someone with no
    work shows a real `0 records`, not prose. The avatar stays because these are
    people; Material reserves the circular avatar for a person and square imagery
    for products.
  - **Workload is computed, never stored.** It is derived from the log in the
    store, with last active in words because a date makes an administrator
    count days in their head. The seeded technicians
    used to claim 18/11/7/4 records between them when the log held only four
    entries in total, all of them James Rivera's; a compliance app that invents workload numbers
    is worse than one that shows none. Records name their author instead of carrying
    an id, so the join is a trimmed case-insensitive name match — Chunk 2 should
    store `technicianId` on the record and make this an exact key lookup.
  - **One extended FAB.** This screen has exactly one primary create action, so a FAB
    is correct here (unlike Catalog, which has two creates and puts an Add button on
    each section). It is labelled, because "＋" alone does not say what is being added.
  - **Pausing asks, restoring does not.** Pausing access blocks sign-in, so it
    confirms first and names the person; the row menu closes before the dialog opens
    so two modals never stack. Restoring access is never destructive, so it goes
    straight through.
  - **Delete permanently** is also offered, last and marked destructive. The
    confirmation counts the records that person logged and states that they stay on
    file with their name attached — those records belong to the appliance, not to
    the account. Someone who logged nothing gets a different, plainer message.
  - **Tap the row to edit**, the same sheet the menu opens — matching Projects and
    Models.
- **Profile** — owner identity, company card (tap to edit all company
  details), and a Manage list — Technician Accounts (Proposal Feature 1),
  Catalog, Service history, Compliance attention — with Company settings under
  Account. No role switching — this is the administrator's own workspace.

**The administrator never creates service records.** Records are logged by
technicians in the field; the admin reads, organizes, and exports them. There
is no "new record" action anywhere in the admin workspace, and the shared
Unit Details screen hides its log-a-visit button for administrators.

### EPA report (`utils/report.js`)

Built to match what an owner/operator must be able to produce for a covered
appliance under 40 CFR Part 82, Subpart F (§82.157(l), §82.166(k)).

**Two report shapes, one set of building blocks.** `buildCompanyEpaReport` is
what the administrator downloads; `buildEpaReport` is the same content for a
single site. Both are assembled from the same `siteIdentity` / `applianceRegister`
/ `serviceLog` / `refrigerantTotals` / `completeness` / `references` helpers, so
a fix to the compliance wording lands in both at once instead of drifting apart.
Nothing in the UI calls the single-site builder today — it stays because Chunk 9
(reports and exports) needs a per-site export and the content is already tested.

**The company-wide report** — one document, four sections:

1. Sites covered — every site tabulated (appliances · records · lbs added) with
   a TOTAL row for the whole business
2. Site detail — for each site: location and status, appliance register, service
   log by appliance newest-first, and refrigerant totals
3. Record completeness — the required fields this app does **not** capture
   (technician EPA certification number, leak inspection date/method/locations,
   verification test results, full-charge change history, recovery records),
   listed once for manual completion
4. Official references and the three-year retention rule

Sites are ordered **by name, not by recency**, and the builder sorts them itself
rather than trusting the caller: recency reshuffles every time a technician logs
a visit, so two exports a week apart would list sites differently and be hard to
compare. Alphabetical never moves. The header states the scope in one line
(`All sites — 4 projects · 4 appliances · 4 service records`) plus the period
covered, and a site removed from the catalog is printed with
`Not on file — site removed from catalog` instead of a blank an inspector would
have to ask about.

**Commissioning entries are excluded from the report.** Every number and line in
both shapes derives from one filtered list inside `siteNumbers`, so the scope
line, the period covered, the service log and the refrigerant totals all describe
servicing and none of them can drift out of step with the others. An installation
is a real event with a real date and a named technician — the app shows it in the
appliance's history — but it is not refrigerant added during service, its
`refrigerantAdded` is `—` rather than a quantity, and the register block already
prints `Install date:` where an inspector expects to find it. Filtering in the
blocks instead of in one place would let the header claim "8 service records"
over a log that prints 4.

It calculates **no** leak rates, applies **no** thresholds or repair deadlines,
and certifies **nothing** — Section 3 says so plainly and cites the official EPA
and eCFR pages. Web exports download a real `.txt` file named after the company;
on a phone the OS share sheet opens (save to Files, email, or print) with no
extra dependency.

### EPA Section 608 certification (what the app stores, and what it refuses to guess)

Section 608 is the credential that lets a technician legally handle refrigerant,
and it is the first thing an inspector or a customer asks for. The app stores the
type, the number and the issuing organization on the technician's own record, and
the technician maintains it.

Two facts shaped the design, both from EPA rather than from opinion:

- **The credential does not expire.** EPA states Section 608 Technician
  Certification credentials do not expire — no renewal cycle, no continuing
  education, no retest. So there is no expiry field anywhere, and the profile says
  renewal is not required instead of leaving a hole where a date would be.
- **EPA does not issue the cards.** EPA-approved certifying organizations do
  (ESCO Institute, Mainstream Engineering, HVAC Excellence), each with its own
  number format and no central registry to check against. The number is therefore
  accepted as typed; validating it against a pattern would reject real cards.

The four types are EPA's own categories under 40 CFR Part 82 Subpart F — Type I
(small appliances), Type II (high and very-high pressure), Type III (low-pressure
chillers) and Universal (Core plus all three) — so they are fixed choices, not free
text. Technicians must keep proof of certification at their place of business,
which is why the details live on the phone rather than only on a card in a truck.

This is record-keeping, not a rules engine: nothing here calculates compliance, and
the company-wide EPA report still lists the certification number as a line an
inspector expects to see completed. Permanence covers the federal credential only —
state licensing does expire, and an employer may still require refreshers.

### Technician workspace (tabs: Home · Records · Review · Profile)

- **Home** — three questions answered and nothing else: *what can I do* (one
  dominant log-a-visit action plus the install hand-off), *what needs my
  attention* (an open-cases nudge into Review, derived from the queue and hidden
  entirely when it is empty), and *where was I* (the three newest visits as a
  resume teaser, each opening its appliance, with View all into the feed). An
  earlier version listed the whole appliance register and a slice of the log here
  and became a second, worse copy of two tabs — nine mixed rows where Jobber's
  home manages with four sections. Full lists belong behind their own doors with
  search and filters; a home that repeats them is a miniature of the app, not a
  home (Proposal Feature 4).
- **Install a unit** — reached from Home, and from the log-a-visit flow when a
  replacement is registered or an empty site offers the install flow. On a
  first-time install the
  technician picks the job site and the AC model from two dropdown fields (both
  listing only what the administrator keeps active in the catalog), enters the
  serial number, taps the install date to open the platform calendar, chooses the
  refrigerant from chips and enters the full charge. A permanent unique unit ID
  (`HVAC-<year>-<NNNN>`) is assigned automatically and shown, never typed
  (Proposal Feature 3). Saving writes two things: the appliance in the shared
  register, and its **installation entry** in the log — dated the day it was
  commissioned, authored by the signed-in technician, with no refrigerant quantity
  claimed — so a new machine's history starts at install instead of at its first
  breakdown. There is deliberately **no Units tab**: equipment lives under the job
  site in the log-a-visit flow — the way Housecall Pro stores equipment on the
  service address — with the newest three as a resume teaser on Home and a row per
  visit in the feed, so no
  appliance sits behind a fourth door the other three already open.
- **Records** — the shared log as an activity feed, newest first: every entry the
  company has recorded, service visits and installations alike, each row a drill-in
  row whose TYPE-CODED TILE lets the screen scan by category before it is read —
  "Maintenance — HVAC-2026-0001", Riverside · James Rivera, one date pill, a
  chevron into the appliance's full history. A fact strip under the header carries
  the visits, appliances and sites the current view holds, in the same vocabulary as
  the administrator's site summary, and the filter chips carry counts that describe
  the whole log and hold still when tapped. The refrigerant clause is not on the row
  — it is detail, and detail belongs on the appliance timeline — and a record whose
  appliance has left the register keeps its row but drops the chevron and the tap,
  because a disclosure indicator on a row that goes nowhere is a broken promise. It
  used to be headed "My work" while listing everybody's visits, because the filter
  that would have made that label true was never applied; a row now opens the
  appliance the visit belongs to instead of a blank form. Earlier records are
  never overwritten — a logged visit is append-only evidence.
- **Review** — the open attention cases as an inbox: one card per case carrying its
  priority badge, who raised it and when, the title, the reason in full, and the
  appliance it is about; a card opens that appliance's history. Technicians read
  cases and cannot resolve them — said once in the header rather than stamped on
  every card — and the tab badge is the open-case count, derived from the data
  rather than hard-coded.
- **Profile** — identity block first (avatar, name, role, company), then the
  things a technician is actually asked for in the field:
  - **EPA 608 certification** — type (EPA's four: Type I, Type II, Type III,
    Universal, offered as fixed choices), certification number and issuing
    organization, plus a plain line saying renewal is not required because the
    credential does not expire. The technician edits their own credential.
    The number is never format-checked: cards are issued by the EPA-approved
    certifying organization, not by EPA, so formats vary by issuer.
  - **Contact** — email and phone, which the technician owns. Email is
    format-checked because a mistyped address means they never see what the
    office sent; phone is not, since a wrong-looking number is still reachable.
  - **Company** — office address, phone and email as read-only reference.
  Name, role and access belong to the administrator and are changed in Technician
  Accounts, so every field has exactly one owner and one place to edit it.
  There are no links to Units or Records here: both are tabs, and a second door to
  a room already on the bar is clutter. If the administrator deletes the account
  while the technician is signed in, the screen falls back to the session and goes
  read-only rather than pretending a save would work.

### Logging a service visit (choose the site, then the appliance)

A visit happens at a place, so the flow narrows before it asks for anything:

1. **Job sites** — only the commercial projects the administrator keeps active, as
   drill-in rows: a building tile, the name, the address, pills for that site's own
   appliance and visit counts (the company total never appears on a site row) and a
   chevron. A deactivated site stays readable in history but cannot be logged
   against, and a note at the foot of the list says so instead of leaving someone to
   wonder where it went.
2. **Appliances at that site** — every unit installed there *by any technician*
   (a unit carries no owner, so nothing filters it out), searchable by the serial
   number on the nameplate first, with the assigned unit ID and the make and model
   behind it. Above the list sits ONE site header block — tile, name, address, the
   site contact (which belongs *at* the site, not on every site row) and two
   headline numbers — so a technician can confirm where they are without scrolling
   back up. Each appliance row says which kind of entry is newest, `Last visit
   Nov 12, 2026` or `Installed Jun 02, 2024`, so a machine that has only been
   commissioned is not mistaken for one that has been repaired. **An appliance with
   no log entry is not offered**: a row here is a promise there is a history to add
   to, and since installing records the commissioning, every appliance the app
   registered has one. The rare unit registered before installs were recorded is
   held back with a line saying so — it appears here once a visit or an
   installation is recorded against it — rather than vanishing silently. A site with nothing
   registered offers the install flow rather than a dead end.
3. **The appliance** — its full history from every technician, newest first, and
   the **Log a service visit** button. The visit is written from here, never from
   a standalone form, so a record always has an appliance, a site and an author.

The form shows what it is filing against (make, model, unit ID, serial, site),
offers **Repair · Maintenance · Refrigerant Service · Replacement** — *no*
Installation, because a first-time install is its own flow that assigns the
permanent unit ID and registers the appliance — takes the **service date from the
platform calendar** (capped at today), and fills **who logged it from the signed-in
profile**. Neither the author nor the appliance is typed. Refrigerant added
defaults to `0 lbs`, because a recovery-only visit adds nothing and an empty field
on a refrigerant record is an incomplete record.

A **Replacement** is logged against the unit coming out of service — that visit is
the evidence the old appliance was worked on — and the button then says *Save and
install replacement*, handing off to Install a Unit with the same site already
chosen, so the new appliance is registered in the same job instead of being
forgotten.

Shared detail screens (native header with back button): Unit Details with the
complete service timeline and the visit log, Log a Service Visit (the guided
site → appliance flow), Technician Accounts, Install a Unit (technician
first-time install), and Company Settings (admin edits all company details).

## Folder structure

```
app/                  Expo Router routes ONLY (thin wrappers)
  _layout.js          Root providers + stack (headers on detail screens only)
  index.js            Entry: routes by sign-in state and role
  (auth)/             welcome, signup (company setup), login (role-based)
  (admin)/            Administrator workspace (own tab bar)
  (tech)/             Technician workspace (own tab bar)
  team.js             Technician accounts (admin)
  unit/[id].js        Unit details + shared service timeline + the visit log
  service/new.js      Log a service visit — guided site → appliance flow
  install-unit.js     Technician first-time unit install (ID auto-assigned)
  company-settings.js Admin edits all company details
components/
  screens/admin/      Independent admin experience — home (review hero +
                      count strip + four manage tiles in a 2×2 grid, no
                      project/team lists);
                      AdminProjects = the Catalog screen (segmented
                      Projects | AC Models switch, one collection visible at a
                      time, search + status chips scoped to it, rows showing only
                      admin-entered fields, one FAB whose label follows the
                      segment, deactivate + permanent delete);
                      AdminHistory (projects → appliances + logs, one screen,
                      two levels, ONE company-wide export on level 1; deleted
                      sites stay readable as archived rows); Review; Profile with tappable company
                      card; AdminTeam (grouped people directory: status chips
                      with live counts, derived workload, pause/restore
                      access, permanent delete); CompanySettings edit form.
                      Navy-dominant. No service-record creation anywhere.
  screens/tech/       Independent technician experience — minimal, one job
                      per screen (home: log visit + install unit + recent work;
                      Units; InstallUnit catalog-picker flow; LogService =
                      job sites → appliances at the chosen site, searched by
                      serial number; UnitDetails = one appliance, every
                      technician's history, and the visit log; Records = the
                      shared log; Review;
                      Profile = identity + EPA 608 certification + contact, with
                      no role switcher and no links to tab destinations).
                      Teal-dominant.
                      Each role is a separate design problem (own landing state,
                      own navigation, own visual language) — not one template.
                      Design rule: one job + one primary action per screen,
                      space over boxes, no dashboard grids (top SaaS pattern).
  app/(admin)/_layout.js  Admin tab bar — navy accent, Home/Catalog/History/
                      Profile (4 tabs; Attention route hidden via href:null)
                      (Material 3: icon+label, active pill)
  app/(tech)/_layout.js   Tech tab bar — teal accent, Home/Units/Records/
                      Review/Profile (Material 3: icon+label, active pill)
  utils/format.js     Display helpers — dates, initials, counts, plurals, and
                      formatRelativeDay ("5 days ago") for people screens
  utils/report.js     EPA Section 608 report builders — company-wide (the one
                      export) and single-site, both composed from shared site
                      blocks; CSV companion, date/pounds helpers, the derived
                      last-visit and visit-count helpers every screen shares,
                      and deliverReport (web file download · native share sheet)
  utils/technicians.js  Resolves the signed-in session to its roster record and
                      to the name/id a service record is attributed to
  constants/theme.js  Design system v2 — two role identities (admin navy,
                      tech teal) on a shared foundation
  ui/                 Button, Card, Input, Badge, StatCard, ListItem, SearchBar,
                      Fab, Avatar, SectionHeader, EmptyState, LoadingState,
                      ErrorState, SkeletonList, IconTile, HeroCard, QuickTile,
                      MenuRow, TimelineItem, SummaryStrip, ActionChip, FlatRow,
                      FilterChips (status chips with stable counts), ListRow
                      (people row: row body + sibling overflow button + inset
                      group), DrillRow (drill-in row: tile + fact pills +
                      chevron), StatPill, FactStrip,
                      SegmentedControl (equal-weight sister-view switch),
                      SelectField (single choice from a list, opens a sheet),
                      DateField (+ DateField.web.js — the community picker has no
                      web implementation, so the browser gets a real
                      <input type="date"> with the same Date prop contract)
                      (auth + home screens are card-free: plain background,
                      logo, headline, form, flat lists separated by space)
  layout/             AppHeader, LogoMark (icon-only PNG mark, centered at top
                      of the SIGN-IN screens at 52–60px per SaaS standard, no
                      wordmark/tagline; signed-in homes deliberately show
                      neither mark nor avatar — see the header rule below)
  forms/              TechnicianForm, ProjectForm, ModelForm (admin-owned records),
                      ContactForm + CertificationForm (the two things a technician
                      owns on their own record)
assets/images/        logo-mark.png, logo-mark-light.png, app icons
constants/
  theme.js            Design system (colors, spacing, type, shadows)
  mockData.js         TEMPORARY sample data (replaced by Firestore in Chunk 2)
context/
  AuthContext.js      TEMPORARY sign-in (replaced with Firebase in Chunk 2)
  AppContext.js       Global UI state via useReducer
utils/                format.js, validators.js, technicians.js (pure, tested)
__tests__/            Jest + RNTL tests
```

## Development roadmap (10 chunks)

- [x] **Chunk 1 — Foundation, navigation & production redesign** (Expo Router,
      role-based tabs, reusable components, mock-data screens, tests)
- [ ] Chunk 2 — Firebase, auth, company accounts, roles, security rules
- [ ] Chunk 3 — Technician management
- [ ] Chunk 4 — Commercial projects & AC models
- [ ] Chunk 5 — Installed AC unit registration & shared records
- [ ] Chunk 6 — Service records & unit history
- [ ] Chunk 7 — Admin records & filtering
- [ ] Chunk 8 — Compliance attention & admin review
- [ ] Chunk 9 — Reports & exports (PDF, optional CSV)
- [ ] Chunk 10 — Final testing & Android build

## Testing status

- Automated (native): **253 tests passing** (format incl. relative-time, validators, components,
  navigation structure, data CRUD incl. permanent delete, EPA report incl. the
  company-wide export, Catalog segmented switch and
  admin-only row fields, Technician Accounts, history-preservation-after-delete,
  nested-button guards,
  no-duplicate-profile guard, role separation, header policy, no-demo-language guard,
  dashboard render tests, and the Technician Profile suite: identity block,
  no role switcher, no links to tab destinations, the stored EPA credential,
  no expiry field anywhere, certification and contact saves writing to the roster
  record only, invalid email refused, cancel leaving data untouched, Add vs Edit
  labelling, backdrop and Close dismissal, one-tap sign-out, and the deleted-account
  read-only fallback, and the Install a Unit suite: both catalogs collapsed into
  dropdown fields, options rendered only once opened, only active projects and
  models offered, the chosen value shown in the field, the picked day committed,
  the future-date cap passed to the platform control, no second title or intro
  paragraph, refrigerant still chips, the save writing a real formatted install
  date, and an incomplete form refusing to save, the session→roster resolver
  (matching a signed-in technician to the roster record the administrator edits
  when the two ids differ, the name fallback, case and space tolerance, a
  non-roster user resolving to nothing, and a deleted roster entry still naming
  an author), the EPA report's derived last-visit regression (an appliance with
  no log prints `—`, never a remembered date, in both the single-site and the
  company-wide report, and no unit row stores either field any more), and the
  log-a-visit suites: the guided flow shows only active job sites with each
  site's own counts, narrows to the appliances installed there by any
  technician, finds one by serial number, says plainly when an appliance has
  never been serviced, returns to the sites without leaving the flow, and hands
  an empty site to the install flow; the unit screen refuses to guess when an id
  does not resolve instead of showing the first appliance in the register,
  derives the last visit, lists every technician's visits newest first, keeps
  the log button away from an administrator, offers no Installation type, fills
  the author from the session with no field to type it in, takes the date from a
  calendar, appends a record carrying the appliance, site and author, refuses an
  undescribed visit or an empty refrigerant quantity, and routes a replacement
  into Install a Unit with the same site already chosen — plus the install
  screen honouring that carried site and refusing an inactive one, and the
  Records tab naming technicians, opening the appliance from a row, and
  filtering only by types that exist, the feed's headline numbers following the
  filter and its stranded-record row losing its chevron, and the commissioning-entry
  rules: an
  install writes a dated, authored `Installation` entry joined to the appliance by
  its permanent ID and claims no refrigerant quantity, a unit just installed
  appears in the log-a-visit picker for its site straight away, an appliance with
  no log entry is held back with an explanation instead of being offered or
  silently dropped, a commissioned-only appliance reads as installed rather than
  serviced in the picker and on its own screen, the report excludes commissioning
  from its service log, its totals and its period, the shared
  `refrigerantAddedClause` prints a quantity only when the entry has one, and the
  Catalog and Technician Accounts delete confirmations count every entry that
  survives, the log-a-visit flow's structure (both levels built as drill-in rows
  with a tile and a chevron, the address on the site row so nobody opens it just to
  learn where it is, the contact carried at the site rather than repeated on every
  row, the site header block with its two totals, and the note that explains an
  inactive site), and the shared list primitives (`DrillRow` is one control with a
  decorative chevron and a divider inset to the text column, `StatPill` renders
  nothing when it has no fact so a row keeps its rhythm, `FactStrip` separates cells
  with hairlines and takes the role colour), and the divider regression guards:
  both row shapes render every row flush left and carry the inset on the 1px line
  alone — 62dp on a drill-in row past its tile, 16dp on a row without a
  graphic and 68dp on one with an avatar)).
- Automated (web, `npm run test:web`): **26 checks** — every screen rendered
  through react-native-web **with its sheets, dropdowns, action menus and dialogs
  open** — including the guided log-a-visit flow at both levels, the unit screen
  with its visit-log sheet open and with its date field open, and its
  appliance-not-found state — asserting zero nested interactive elements; plus the `.web.js` date
  fallback, which the native preset never resolves (real `<input type="date">`,
  local-time serialisation with no UTC off-by-one, and a picked value that formats
  to exactly what the native path stores). Taps dispatch the full pointer sequence
  because react-native-web's responder system never sees a bare `click` — a scan
  that dispatches only `click` passes without opening anything.
- Style scan: every `styles.x` reference and every theme token checked against what
  is actually defined, across all source files — zero undefined references.
- Browser preview: verified serving + bundling on web.
- Manual Android (Expo Go): **not yet performed** — to be done on a physical device.
