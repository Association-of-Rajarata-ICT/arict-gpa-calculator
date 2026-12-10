# Honours eligibility checker (best 65 credits): design

Date: 2026-12-10 · Status: approved 2026-12-10

## Intent

The Department of Computing has opened applications for 4th-year Honours for the 2021/2022 batch. The programmes are BSc Honours in IT and BSc Honours in Applied Sciences with Computer Science as the main subject. The deadline is **20.12.2026**.

The main selection measure is the **GPA for the best 65 credits** from semesters 1–5, worth 70% of the interview mark. Students currently have to work it out by hand. They also have to fill in a "Results" box on the application form and attach a self-prepared results sheet.

This feature gives them, from the grades the app already holds:
- the best-65 GPA,
- a pass/fail check against every minimum requirement,
- the exact numbers the form asks for,
- a printable results sheet.

## Sources (both define requirements)

1. **Call for applications, 2021/2022 batch** (Department of Computing advert).
2. **Application form 2026** (`HONOURS_DEGREE_APPLICATION_FORM_2026.pdf`). It is the newer document, so it wins where the sources differ.
3. **FAS Student Handbook 2021/22**, §8.11.10.1 (IT) and §8.11.2.1 (Applied Sciences, CS main). Used for background only.

The course codes, credits and semesters come from the app's existing catalogue (`src/data/courses.js`, taken from the timetables). They do **not** come from the handbook tables, because the handbook course lists are out of date (decided by the user).

## Rules the feature implements

| # | Rule | IT | Applied Sci (CS main) |
|---|------|----|----|
| 1 | GPA of best 65 credits from semesters 1–5 | ≥ 3.00 | ≥ 3.00 |
| 2 | Credits with D grades inside those 65 | ≤ 8 | ≤ 6 |
| 3 | Credits with E inside those 65 | 0 | 0 |
| 4 | Group Project grade | ICT 3411 ≥ C+ | COM 3405 ≥ C+ |
| 5 | Group Project individual components ≥ 40% | reminder only (the app has no marks) | same |
| 6 | Relevant FDN and compulsory IDC courses ≥ C "by the time students apply" | yes | yes |

Definitions:
- **"Semesters 1–5"** means Y1 S1, Y1 S2, Y2 S1, Y2 S2, Y3 S1. A course's semester is the one it has in the app, after the student's own `moved` changes and EIS changes.
- **"Best 65 credits"** is chosen from *all* graded GPA courses in semesters 1–5. No course is forced in (decided by the user: "overall 65 credits from sem 1 to 5").
- **GPA-bearing** courses exclude `nonGpa` courses and `NON_GPA_CODES` (FDN courses, IDC 1202), as the app already does. Custom courses are also checked with `isNonGpaCode`, because EIS-added custom courses always arrive with `nonGpa: false`.
- **Grades** come from `data.grades`, the same map the calculator uses. Repeat attempts are already resolved there.

## The calculation (`src/lib/honours.js`, pure functions)

1. **Candidates.** Take the active courses (`buildCourses` minus `hidden`) that are in semesters 1–5, are GPA-bearing, have credits > 0, and have a valid grade.
2. **Selection.** Run a 0/1 knapsack over the candidates' credits. It finds, for every reachable credit total, the subset with the most grade points.
   - Pick total = 65 if it can be reached exactly.
   - Otherwise pick the smallest reachable total above 65. *(My call.)*
   - Ties at equal points go to the subset with fewer D credits, then fewer E credits.
   - With roughly 30 candidates and totals up to about 120, this is trivial to compute.
3. **Fewer than 65 graded credits.** Use all of them and mark the result "provisional: only N graded credits so far".
4. **Outputs**
   - `selected` and `left out` lists
   - `gpa65`, truncated to 2 decimals like the rest of the app (`truncate2`)
   - `credits` (65, or the actual total)
   - `dCredits`: D+ and D count (decided by the user); C- does not
   - `eCredits`
   - `pending`: GPA courses in semesters 1–5 with no grade yet
5. **Requirement checks.** Each check returns `pass`, `fail`, `unknown` or `reminder`, plus a one-line reason.
   - Group project: look the grade up wherever the course sits. COM 3405 is placed in Y3 S2 in the catalogue, so the semester is ignored.
   - FDN/IDC: check every FDN course and IDC 1201 and IDC 1202 that are in the student's active list. IDC 3201 is also checked for IT once it has a grade. The app places it in Y3 S2, so before it is graded it is skipped rather than shown as missing.
   - An ungraded required course is `unknown`, not `fail`.
6. **Form figures.** These fill the form's "Results (up to the first semester of third academic year)" box. They are computed over the **best-65 selection** (decided by the user: the form's GPA is the best-65 GPA, not the overall GPA):
   - GPA: `gpa65`
   - total credits: the credits in the selection
   - CS credits: the sum of `COM`-prefixed credits in the selection, shown for Applied Sciences only
   - credits with C or above (`earnsCredit`), in the selection
   - credits below C, in the selection

   *My call:* the credit figures use the same selection as the GPA, so the box is internally consistent. The overall semester 1–5 GPA is not shown on the form panel.

## Where it lives (approach A, chosen by the user)

### New page `/honours` (`src/app/honours/page.js`, plus a client component)

- **Data.** Reads the saved state with `loadState()`. The grades the student entered or imported in the calculator appear with no retyping.
- **Empty state.** If nothing is saved yet, it offers:
  - "Import from EIS", reusing `EISLoginDialog` and the `buildImportState` and `saveState` path the calculator uses,
  - "Enter grades in the calculator" (a link).
- **Programme switch:** IT | Applied Sciences (CS main).
  - Defaults to IT when `dept === "it"`. Otherwise it defaults to Applied Sciences.
  - For a department other than Computing or Physical Sciences, a one-line note says this check is for Department of Computing honours applicants.
- **Sections, in order**
  1. Headline: the best-65 GPA, with a ✓/✗ against 3.00, the credits used, and a "provisional" tag when grades are missing.
  2. Eligibility checklist: the 6 rules above with their status and reasons.
  3. "Your application form numbers": the form figures, with a copy button.
  4. Courses counted (the 65) and courses left out, grouped by semester, with code, title, credits and grade.
  5. "How selection works": the interview marking scheme from the **2026 form**, as static information. Also: minimum 06 positions, deadline 20.12.2026, apply by email to comp@as.rjt.ac.lk.
  6. Disclaimer: unofficial, the official results are on EIS, and the department decides.
- **Results sheet.** A "Print results sheet" button calls `window.print()` with a print stylesheet. The sheet shows:
  - name and registration number (from `loadProfile`, editable),
  - the semester 1–5 course table,
  - the form figures and the best-65 summary.

  *My call:* browser print rather than a new pdf-lib layout, given the 10-day window. A pdf-lib version can follow later.
- **Metadata.** Page `title`, `description` and canonical URL, following `calculator/page.js`. Add the page to `sitemap.js`.

### Homepage (`src/app/page.js`)

- A new `HonoursFeature` section (`id="honours"`) with a NEW badge and a link to `/honours`.
- It sits right after "How it works", ahead of the planner section, because it is time-sensitive.
- It follows the visual pattern of `PlannerFeature`: copy on one side, a static preview card on the other.

### Elsewhere

- Header `NAV`: add "Honours" → `/honours`.
- Calculator: a small link card to `/honours` near the planner. It shows only when the department is Computing or Physical Sciences and there is at least one graded Year 3 course.
- FAQ (`src/data/faq.js`): one new entry, "How is the best 65 credits GPA for Honours calculated?"

## Goals

- A 2021/22 Computing applicant can see their best-65 GPA and every eligibility check within seconds of opening `/honours`. This works with grades already saved, or with one EIS import.
- The page gives every number on the application form.
- The feature is live and shareable before 20.12.2026.

## Non-goals

- Estimating the interview total. The documents don't say how GPA maps onto the 70 marks, and the other components depend on interview judgement.
- Honours selection for other departments, which use different rules.
- Storing or sending any data. Everything stays in localStorage, as in the rest of the app.
- Changing the GPA calculator's own rules.

## Anti-goals (a failure even if it works)

- Presenting the result as official, or as a guarantee of eligibility.
- Silently treating ungraded or missing courses as fails, or as passes.
- A different GPA from the calculator for the same courses, because of different truncation or grade handling. Reuse `GRADE_POINTS`, `truncate2` and `earnsCredit`.

## Constraints

- Next.js 16 app router, plain JS, and the Tailwind v4 tokens already in `globals.css` (`ink`, `muted`, `brand`, `line`, `surface`, `mist`, `good`). Follow the existing components' patterns. Run the ui-consistency checks before building the UI.
- The page must not break for older saved states. `sanitize` already normalises them.

## Left to the builder

- Component split and file names under `src/components/`.
- Exact copy, and the preview-card design for the homepage section.
- Whether the copy button copies plain text or a small table.

## Decisions settled by the user

1. The form's GPA is the best-65 GPA, not the GPA of all semester 1–5 courses.
2. D+ counts toward the D-credit limit along with D.

## Addendum (2026-12-10): expected grades

Approved by the user (approach A).

- **The problem.** A check whose course has no grade yet shows "Can't tell yet". Today that is usually the ICT 3411 Group Project (4 credits, counted in the 65) or IDC 1202 (no GPA credits). A student should be able to enter the grade they expect and see the GPA and every check update.
- **Where the grade is stored.** Expected grades live in `data.expected` (`{ [courseId]: grade }`), saved with the rest of the state and kept by `sanitize`. They never go into `data.grades`, so the calculator and its PDF report are unchanged.
- **Which grade is used.** A real grade always wins. An expected grade is used only while the course has no real grade.
- **Resync from EIS.** Importing or re-syncing from EIS clears every expected grade, since it brings the latest real results. Restoring a backup keeps them.
- **How expected grades are shown.**
  - Each "Can't tell yet" check gets a grade dropdown for the course(s) it is waiting on.
  - Every course in the "No grade yet" list gets the same dropdown.
  - Any course using an expected grade is marked "Expected" in the course list and on the results sheet.
  - The headline says "Includes N expected grade(s)" with a Clear button that removes them all.
  - The form numbers note that they include expected grades.
