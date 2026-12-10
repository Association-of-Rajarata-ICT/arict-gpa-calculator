# Honours Eligibility Checker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A `/honours` page that shows a student's GPA for their best 65 credits in semesters 1–5, checks the 2021/22 Computing Honours requirements, and gives them the application form numbers. It also adds a homepage section, a nav link, a calculator link and an FAQ entry.

**Architecture:**
- The logic is pure functions in `src/lib/honours.js`, built on `gpa.js`. The new page reads the same localStorage state the calculator writes.
- The page is a server `page.js` (metadata) plus one client component tree under `src/components/honours/`.
- EIS import reuses the existing `EISSection`.
- The results sheet is a print-only block printed through `window.print()`.

**Tech Stack:** Next.js 16 app router, React 19, plain JS (ESM), Tailwind v4 theme tokens in `src/app/globals.css`, lucide-react icons, and `node:test` for the lib (new, no dependency).

**Spec:** `docs/superpowers/specs/2026-12-10-honours-eligibility-design.md`

## Global Constraints

- Semesters 1–5 means `year < 3 || (year === 3 && semester === 1)`, after the student's `moved` overrides. `buildCourses` already applies them.
- Best 65: choose from all graded GPA courses in semesters 1–5. Pick the most grade points at exactly 65 credits, or the smallest reachable total above 65. Ties go to fewer D credits, then fewer E credits.
- A GPA course has `!c.nonGpa && !isNonGpaCode(c.code) && c.credits > 0`.
- D credits are D+ and D. C- is not a D grade. E credits are grade E.
- IT: at most 8 D credits, group project `ICT3411`. Applied Sciences (CS main): at most 6 D credits, group project `COM3405`. Both need GPA ≥ 3.00, 0 E credits, and a group project grade ≥ C+ (2.3 points).
- The form figures (GPA, total credits, CS credits, credits C or above, credits below C) are all taken over the **best-65 selection**.
- GPA is truncated with `truncate2`. Grade points come from `GRADE_POINTS` and "C or better" from `earnsCredit`. Never re-implement them.
- Nothing is sent anywhere. All data comes from `loadState()`, `saveState()` and `loadProfile()`.
- The 2026 application form outranks the handbook. Its marking scheme: Voluntary work and societies (02%) is office bearer 02, member 01.
- Copy calls the result unofficial: "Your official results are on the EIS. The Department of Computing makes the selection."

## Review Focus

1. **Fewer than 65 graded credits in semesters 1–5** (pending or MC results). Use every graded credit, mark the result `provisional`, never crash. Pinned in Task 1 (`uses everything when under 65`).
2. **No subset sums to exactly 65.** Use the smallest total above 65, not the greedy overshoot. Pinned in Task 1 (`falls back to smallest total above target`).
3. **An EIS-added custom course with an FDN code or IDC1202 arrives with `nonGpa: false`.** It stays out of the 65. Pinned in Task 2 (`ignores non-GPA codes even when flagged GPA`).
4. **A course the student moved from Y3 S2 into Y3 S1, or hid.** The moved one counts and the hidden one doesn't. The page passes active courses only (Task 3), and the lib honours `semester` as given. Pinned in Task 2 (`only semesters 1 to 5 count`).
5. **No saved state, no department, or a non-Computing department.** The page shows the empty state or a note with no error, and reads localStorage only after mount (SSR-safe). Checked by hand in Task 3 step 6.

---

### Task 1: Best-credits selection (`pickBest`)

**Files:**
- Create: `src/lib/honours.js`
- Create: `scripts/test-alias.mjs`. A `module.register` resolve hook: a specifier starting `@/` resolves to `<repo>/src/<rest>.js` (add `.js` when there's no extension).
- Create: `tests/honours.test.mjs`
- Modify: `package.json`. Add the script `"test": "node --import ./scripts/test-alias.mjs --test tests/"`.

**Interfaces:**
- Produces: `pickBest(candidates: {id, code, credits, grade}[], target = 65) -> { selected: candidate[], credits: number, points: number }`. Grades are always valid keys of `GRADE_POINTS`.
- Produces: `TARGET_CREDITS = 65`, `D_GRADES = ["D+", "D"]`

- [ ] **Step 1: Write the failing tests** in `tests/honours.test.mjs`, using a helper `cand(code, credits, grade)`:
  - `picks the most points at exactly the target`
    - Candidates: A 4cr A, B 2cr B, C 2cr E, D 3cr A, E 3cr C. Target 6.
    - Expect ids `[A, B]`, `credits === 6`, `points === 22`.
  - `falls back to smallest total above target`
    - Candidates: three 4cr courses graded A, B, C. Target 6.
    - Expect `credits === 8` and the A and B courses selected.
  - `uses everything when under 65`
    - Candidates: two 4cr courses. Default target.
    - Expect both selected, `credits === 8`.
  - `prefers fewer D credits on equal points`
    - Candidates: X 4cr C (8 pts), Y 2cr B (6 pts), Z 2cr D (2 pts). Target 4.
    - Expect `[X]`.
  - `drops an E when 65 is reachable without it`
    - Candidates: 15 × 4cr B, 1 × 3cr B, 1 × 2cr B, 1 × 2cr E.
    - Expect `credits === 65` and the E course not selected.
- [ ] **Step 2: Run** `npm test`. Expected: FAIL (`pickBest` not exported).
- [ ] **Step 3: Implement `pickBest`** as a 0/1 knapsack over credits.
  - Sort the candidates by `code` first, so the result is deterministic.
  - `best[t]` keeps `{points, d, e, items}` for the best subset with exactly `t` credits.
  - Compare by higher `points`, then lower `d`, then lower `e`.
  - Iterate `t` downward per item.
  - Choose `t = target` if it is reachable. Otherwise choose the smallest reachable `t > target`. If no total reaches the target, choose the largest reachable `t`.
- [ ] **Step 4: Run** `npm test`. Expected: 5 passing.
- [ ] **Step 5: Commit** `feat(honours): best-credits selection with test runner`

### Task 2: Eligibility evaluation (`evaluateHonours`)

**Files:**
- Modify: `src/lib/honours.js`
- Modify: `tests/honours.test.mjs`

**Interfaces:**
- Consumes: `pickBest` (Task 1). From `@/lib/gpa`: `GRADE_POINTS`, `truncate2`, `earnsCredit`, `isNonGpaCode`.
- Produces:
  - `PROGRAMMES = { it: { id:"it", label:"BSc Honours in Information Technology", short:"IT", maxD:8, groupProject:"ICT3411" }, cs: { id:"cs", label:"BSc Honours in Applied Sciences (Computer Science main)", short:"Applied Sciences · CS", maxD:6, groupProject:"COM3405" } }`
  - `MIN_GPA = 3.0`
  - `inFirstFive(course) -> boolean`
  - `defaultProgramme(deptId) -> "it" | "cs"` (`"it"` only for `"it"`)
  - `evaluateHonours({ courses, grades, programme }) -> HonoursResult`. `courses` is the active course list from `buildCourses` minus hidden. `programme` is `"it"` or `"cs"`.
- `HonoursResult`:
  ```
  { programme, gpa: number|null, credits, available, provisional: boolean,
    selected: Row[], leftOut: Row[], pending: Course[],          // Row = course + { grade }
    dCredits, eCredits,
    checks: { id: "gpa"|"dGrades"|"eGrades"|"groupProject"|"groupMarks"|"foundation",
              status: "pass"|"fail"|"unknown"|"reminder", label: string, detail: string }[],
    form: { gpa, credits, csCredits, creditsCOrAbove, creditsBelowC } }
  ```
  - `available` is the total of graded GPA credits in semesters 1–5.
  - `provisional` is `available < 65 || pending.length > 0`.
  - `checks` is always in the order above.

- [ ] **Step 1: Write the failing tests.** Add a helper `course(code, year, semester, extra)` with credits taken from the code's second digit.
  - `only semesters 1 to 5 count`
    - Y3 S2 and Y4 graded courses are never in `selected` or `leftOut`.
    - A course with `year: 3, semester: 1` is a candidate.
  - `ignores non-GPA codes even when flagged GPA`
    - A custom `{code:"FDN1201", nonGpa:false, credits:2}` graded A is not in `selected`.
  - `counts D+ and D but not C- as D credits`
    - A selection containing D+ 2cr, D 3cr and C- 2cr gives `dCredits === 5`.
  - `group project check per programme`
    - IT with `ICT3411` C gives status `fail`. With C+ it gives `pass`. With no `ICT3411` course it gives `unknown`.
    - CS with `COM3405` at year 3, semester 2, graded B gives `pass`.
  - `foundation check`
    - FDN1201 C- gives `fail`, and `detail` mentions `FDN 1201`.
    - IDC1202 ungraded with everything else ≥ C gives `unknown`.
    - IT with an ungraded `IDC3201` gives `pass`. IDC3201 is skipped until it has a grade.
  - `gpa and D-limit checks`
    - A selection at GPA 3.00 passes `gpa`. At 2.99 it fails.
    - IT with 8 D credits passes `dGrades`. CS with 8 fails.
  - `form figures come from the selection`
    - `form.gpa === gpa`
    - `form.credits === credits`
    - `form.creditsCOrAbove + form.creditsBelowC === form.credits`
    - `form.csCredits` sums only `COM` codes in `selected`
  - `groupMarks is always a reminder` with the 40% text.
- [ ] **Step 2: Run** `npm test`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement** the constants, `inFirstFive`, `defaultProgramme` and `evaluateHonours`.
  - The candidates are the GPA courses in the first five semesters with a grade in `GRADE_POINTS`.
  - The check labels follow the form's own wording, e.g. "GPA of 3.00 for the best 65 credits".
- [ ] **Step 4: Run** `npm test`. Expected: all passing. Then run `npm run lint`. Expected: no errors.
- [ ] **Step 5: Commit** `feat(honours): evaluate 2021/22 honours requirements`

### Task 3: The `/honours` page

**Files:**
- Create: `src/app/honours/page.js`. Server component with `metadata` (title "Honours Eligibility: Best 65 Credits GPA", canonical `/honours`, and openGraph/twitter as in `calculator/page.js`), then `<main id="main">`, then `<HonoursChecker />` and `<Footer />`.
- Create: `src/components/honours/HonoursChecker.js`. Client component. It owns state:
  - `loadState()` in `useEffect`, with a `ready` flag
  - programme switch
  - EIS import through `<EISSection onRestore=… selectedDept=… data=…>`. `onRestore` merges `next.data` like `Calculator`'s `importState`, then calls `saveState` and, for EIS, `saveProfile`.
- Create: `src/components/honours/HonoursResult.js`. Contains:
  - the headline (GPA with `AnimatedNumber`)
  - the checklist
  - the form-figures card with a copy button: plain text, one `label: value` per line, via `navigator.clipboard.writeText`, with a "Copied" state
- Create: `src/components/honours/HonoursCourses.js`. The counted and left-out lists, grouped by semester (`Year N · Semester ROMAN`), each row showing code (`displayCode`), title, credits and grade.
- Create: `src/components/honours/ResultsSheet.js`. A `data-print-sheet` block, `hidden print:block`. It holds:
  - name and reg no from `loadProfile()`, as editable inputs on screen
  - a table of every graded course in semesters 1–5
  - the form figures
- Modify: `src/app/globals.css`. Add `@media print { body * { visibility: hidden } [data-print-sheet], [data-print-sheet] * { visibility: visible } [data-print-sheet] { position: absolute; inset: 0 } }`.
- Modify: `src/app/sitemap.js`. Add `${SITE_URL}/honours`, priority 0.8.

**Interfaces:**
- Consumes: `evaluateHonours`, `PROGRAMMES`, `defaultProgramme` (Task 2). Also `buildCourses`, `getDepartment`, `displayCode`, `formatGpa`, `ROMAN` from `@/lib/gpa`, and `loadState`, `saveState`, `loadProfile`, `saveProfile`, `EMPTY_DEPT_DATA` from `@/lib/storage`.
- Produces: the route `/honours`, with element ids `#eligibility`, `#form-numbers`, `#counted` and `#selection`. Task 4 links to `/honours`.

**UI checklist** (ui-consistency, read 2026-12-10). It runs `/honours` against a feature page. It comes from `/calculator` as the reference: 2 page routes in `src/app`, both members.
- [ ] page holder: `<main id="main">`, then the page content, then `<Footer />`. The same in 2 of 2 routes (`src/app/page.js`, `src/app/calculator/page.js`).
- [ ] hero: `HeroStage` with an intro in the `CalculatorIntro` style (the pill with the brand dot, an `h1` split into words with the last word `font-serif italic text-brand`, the muted lead, the `ShieldCheck` privacy line). Reuses the shared piece used by 2 of 2 pages.
- [ ] EIS import: the shared `EISSection`, used as it is. Never a new login form. It is the shared piece (1 use today, in `Calculator.js`).
- [ ] programme switch: a two-option segmented control in the `DegreeStep` style (the nearest existing two-choice control). It shows the selected option as `bg-ink text-paper`.
- [ ] content cards: `rounded-[28px] border border-line bg-surface` sections with a header band `border-b border-line px-5 py-6 sm:px-7`, as in `PlannerPanel`. The eyebrow is `font-mono text-xs font-medium tracking-wide text-brand uppercase`.
- [ ] headline GPA: the dark summary block from `SummaryPanel` (`rounded-3xl bg-[#0b0b0b] … dark:bg-surface`, `AnimatedNumber`, the `formatGpa` value, the progress bar against 4.0). It copies that panel's pattern, not its literals beyond those it shares.
- [ ] check status: pass is `text-good` with `Check`. Fail is `text-brand` with `X`. Unknown is `text-muted` with `Hourglass`. Reminder is `text-muted` with `TriangleAlert`. These are the icons and tones `PlannerPanel` and `SummaryPanel` already use.
- [ ] course rows: `divide-y divide-line`, then code in `font-mono … text-brand`, the title truncated, credits `text-muted`, and the grade. This is the row pattern of `PlannerPreview` and `PlannerPanel`.
- [ ] loading: `h-96 animate-pulse rounded-3xl bg-mist` until `ready`, as `Calculator` does.
- [ ] empty state: no department saved means the `EISSection` plus a link "Enter grades in the calculator" to `/calculator#departments`.
- [ ] colour and type only through the theme tokens (`ink`, `body`, `muted`, `line`, `surface`, `mist`, `brand`, `brand-soft`, `good`) and the `font-display`, `font-mono` and `font-serif` families. No new hex values beyond the `#0b0b0b` and `#e5484d` the summary block already uses.
- [ ] not copied from `/calculator`: the department picker, the semester cards and the planner. They aren't needed here.

- [ ] **Step 1:** Build `HonoursChecker`, covering the loading state, the empty state, the programme switch and its default from `defaultProgramme(state.dept)`. The departments that aren't Computing or Physical Sciences get the one-line note.
- [ ] **Step 2:** Build `HonoursResult`. Sections in order: the headline, which shows the "Provisional: N graded credits so far" or "N courses not graded yet" tag when `provisional`; then the checklist (`#eligibility`); then the form figures (`#form-numbers`). The CS credits row is shown for `cs` only.
- [ ] **Step 3:** Build `HonoursCourses` (`#counted`), then the static "How selection works" card (`#selection`). It shows the 2026 form's marking scheme, "Minimum 06 positions", "Apply by 20.12.2026 to comp@as.rjt.ac.lk" and the disclaimer from the Global Constraints.
- [ ] **Step 4:** Build `ResultsSheet`, add the print CSS, and add a "Print results sheet" button next to the form figures that calls `window.print()`.
- [ ] **Step 5:** Add the sitemap entry. Run `npm run lint` and `npm run build`. Expected: both succeed, and `/honours` is listed as a static route.
- [ ] **Step 6: Check by hand** in `npm run dev`. Each of these must work, in light and dark themes:
  - (a) Fresh browser with no state: the empty state shows, with no console errors.
  - (b) Grades entered in `/calculator` for IT, then open `/honours`: the GPA matches a hand calculation, and the 65 credits are listed.
  - (c) Switch to Applied Sciences: the D limit shows 6, and the group project becomes COM 3405.
  - (d) Print preview shows only the results sheet.
  - (e) The mobile width (375px) has no horizontal scroll.
- [ ] **Step 7:** Run `ui-consistency:verifying` against the checklist above. Fix any drift.
- [ ] **Step 8: Commit** `feat(honours): add /honours eligibility page`

### Task 4: Homepage section, nav, calculator link, FAQ

**Files:**
- Modify: `src/app/page.js`
  - Add `<HonoursFeature />` between `<HowItWorks />` and `<PlannerFeature />`.
  - Add the `HonoursFeature` and `HonoursPreview` functions.
  - Add a `featureList` entry to `JSON_LD`: "Honours eligibility: GPA for the best 65 credits (semesters 1–5) with the Department of Computing requirements".
- Modify: `src/components/Header.js`
  - Add `NAV` item `{ id: "honours", label: "Honours", page: "/honours" }` after "Planner".
  - Add `"/": { honours: "honours", … }` to `SPY`.
- Create: `src/components/honours/HonoursCallout.js`. A one-line link card. It is rendered in `Calculator.js` directly above `<PlannerPanel …/>` only when `dept.id` is `"it"` or `"phy"` and some active course with `year === 3` has a grade.
- Modify: `src/data/faq.js`. Add the entry "How is the best 65 credits GPA for Honours calculated?" Its answer covers: semesters 1–5, the best combination at 65 credits, FDN and IDC 1202 excluded, D+ and D counting toward the 8 or 6 limit, and unofficial status.
- Modify: `public/llms.txt` and `README.md`. One feature line each.

**Interfaces:**
- Consumes: the `/honours` route (Task 3).

**UI checklist** (ui-consistency, read 2026-12-10). It runs the homepage `HonoursFeature` against the feature-section kind, from `PlannerFeature` as the reference: 2 members (`PlannerFeature`, `ReportFeature`) of 5 home sections. `HowItWorks`, `Grading` and `Faq` are not split feature sections.
- [ ] section: `<section id="honours" className="relative isolate scroll-mt-24 overflow-hidden border-t border-line">`, then `container-page grid gap-14 py-20 lg:grid-cols-[…] lg:items-center lg:gap-16`. The same in 2 of 2.
- [ ] eyebrow: `font-mono text-xs … text-brand uppercase` with the `NEW` pill. The pill appears in 1 of 2 (`PlannerFeature`); this section is new, so it carries the pill. The planner's pill comes off, so only one section says NEW.
- [ ] `h2`: `font-display text-3xl font-bold tracking-[-0.03em] text-balance text-ink sm:text-4xl`, with the last phrase in `font-serif italic text-brand`. The class string appears in 2 of 2; the serif phrase is the `PlannerFeature` mechanism.
- [ ] point list: icon tile `size-10 rounded-xl bg-brand-soft text-brand`, then `h3 font-display text-[15.5px] font-bold`, then text `text-[14px] text-muted`, under `data-reveal-stagger`. The same in 2 of 2.
- [ ] CTA: a brand pill `Link` to `/honours` (`h-11 rounded-full bg-brand … hover:bg-brand-dark`, `data-magnetic`), as the `PlannerFeature` primary CTA does.
- [ ] preview: a drawn static miniature in `HonoursPreview` (`aria-hidden`), the same build as `PlannerPreview`. It shows the GPA "3.42", four check rows and three course rows, with sample data only.
- [ ] motion: `data-reveal` on blocks, as in 2 of 2. No new animation code.
- [ ] not copied from `PlannerFeature`: its copy, its ladder data, its blur position (mirror it to the left).

- [ ] **Step 1:** Add `HonoursFeature` and `HonoursPreview`, and take the NEW pill off `PlannerFeature`.
  - Copy (new, for a person to read): eyebrow "Honours eligibility · 2021/22".
  - `h2`: "Your best 65 credits, checked against every *Honours requirement.*"
  - Points: "Best 65 credits, picked for you", "Every requirement, checked", "Numbers for your application form".
  - CTA: "Check my eligibility".
- [ ] **Step 2:** Update the Header `NAV` and `SPY`. Add `HonoursCallout` to `Calculator.js` with the visibility rule above. Its text is "Applying for Honours? See your best 65 credits GPA" and it links to `/honours`.
- [ ] **Step 3:** Add the FAQ entry, the `featureList` entry, and the `llms.txt` and README lines.
- [ ] **Step 4:** Run `npm test`, `npm run lint` and `npm run build`. Expected: all pass.
- [ ] **Step 5: Check by hand** in `npm run dev`:
  - The homepage section reveals and its CTA reaches `/honours`.
  - The nav "Honours" link works on desktop and in the mobile menu.
  - The callout shows for an IT student with Year 3 grades and is hidden for Health Promotion.
  - The FAQ entry renders.
- [ ] **Step 6:** Run `ui-consistency:verifying` against this checklist.
- [ ] **Step 7: Commit** `feat(honours): homepage section, nav, calculator link and FAQ`
