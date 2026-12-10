// Honours eligibility for the Department of Computing (2021/22 call): the GPA of the best 65 credits
// from semesters 1–5, and the minimum requirements in the 2026 application form.
import { displayCode, earnsCredit, GRADE_POINTS, isNonGpaCode, truncate2 } from "@/lib/gpa";

export const TARGET_CREDITS = 65;
export const D_GRADES = ["D+", "D"];
export const MIN_GPA = 3.0;
const MIN_GROUP_PROJECT = GRADE_POINTS["C+"];

export const PROGRAMMES = {
  it: { id: "it", label: "BSc Honours in Information Technology", short: "IT", maxD: 8, groupProject: "ICT3411" },
  cs: { id: "cs", label: "BSc Honours in Applied Sciences (Computer Science main)", short: "Applied Sciences · CS", maxD: 6, groupProject: "COM3405" },
};

/** Y1 S1 to Y3 S1: the five semesters the application counts. */
export function inFirstFive(course) {
  return course.year < 3 || (course.year === 3 && course.semester === 1);
}

export function defaultProgramme(deptId) {
  return deptId === "it" ? "it" : "cs";
}

const isGpaCourse = (c) => !c.nonGpa && !isNonGpaCode(c.code) && c.credits > 0;
const hasGrade = (grades, c) => grades[c.id] in GRADE_POINTS;
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Best-65 GPA and the 2026 application form's minimum requirements for one programme.
 * `courses` is the student's active course list (hidden courses already removed).
 */
export function evaluateHonours({ courses, grades, programme }) {
  const prog = PROGRAMMES[programme] || PROGRAMMES.it;
  const counted = courses.filter((c) => inFirstFive(c) && isGpaCourse(c));
  const graded = counted.filter((c) => hasGrade(grades, c)).map((c) => ({ ...c, grade: grades[c.id] }));
  const pending = counted.filter((c) => !hasGrade(grades, c));
  const available = graded.reduce((s, c) => s + c.credits, 0);

  const pick = pickBest(graded);
  const chosen = new Set(pick.selected.map((c) => c.id));
  const selected = graded.filter((c) => chosen.has(c.id));
  const leftOut = graded.filter((c) => !chosen.has(c.id));
  const credits = graded.length ? pick.credits : 0;
  const gpa = credits > 0 ? truncate2(pick.points / credits) : null;
  const sum = (list) => list.reduce((s, c) => s + c.credits, 0);
  const dCredits = sum(selected.filter((c) => D_GRADES.includes(c.grade)));
  const eCredits = sum(selected.filter((c) => c.grade === "E"));
  const creditsCOrAbove = sum(selected.filter((c) => earnsCredit(c.grade)));

  const checks = [
    gpa == null
      ? { id: "gpa", status: "unknown", label: "GPA of 3.00 for the best 65 credits", detail: "No graded courses in semesters 1–5 yet." }
      : {
          id: "gpa",
          status: gpa >= MIN_GPA ? "pass" : "fail",
          label: "GPA of 3.00 for the best 65 credits",
          detail: `${gpa.toFixed(2)} over ${credits} credits.`,
        },
    {
      id: "dGrades",
      status: credits === 0 ? "unknown" : dCredits <= prog.maxD ? "pass" : "fail",
      label: `No more than ${prog.maxD} credits with D grades`,
      detail: credits === 0 ? "No graded courses in semesters 1–5 yet." : `${plural(dCredits, "credit")} with D+ or D in your best ${credits}.`,
    },
    {
      id: "eGrades",
      status: credits === 0 ? "unknown" : eCredits === 0 ? "pass" : "fail",
      label: "No credits with an E grade",
      detail: credits === 0 ? "No graded courses in semesters 1–5 yet." : eCredits === 0 ? "No E grade in your best credits." : `${plural(eCredits, "credit")} with E in your best ${credits}.`,
    },
    groupProjectCheck(courses, grades, prog),
    {
      id: "groupMarks",
      status: "reminder",
      label: "At least 40% in the group project's individual components",
      detail: "Your individual marks aren't on the EIS. The department releases them; check that you have 40% or more.",
    },
    foundationCheck(courses, grades, prog),
  ];

  return {
    programme: prog.id,
    gpa,
    credits,
    available,
    provisional: available < TARGET_CREDITS || pending.length > 0,
    selected,
    leftOut,
    pending,
    dCredits,
    eCredits,
    checks,
    form: {
      gpa,
      credits,
      csCredits: sum(selected.filter((c) => c.code.startsWith("COM"))),
      creditsCOrAbove,
      creditsBelowC: credits - creditsCOrAbove,
    },
  };
}

function groupProjectCheck(courses, grades, prog) {
  const label = `At least C+ for ${displayCode(prog.groupProject)} Group Project`;
  const gp = courses.find((c) => c.code === prog.groupProject);
  const grade = gp && grades[gp.id];
  if (!(grade in GRADE_POINTS)) {
    return { id: "groupProject", status: "unknown", label, detail: gp ? "No grade yet." : "Not in your course list. Add it in the calculator." };
  }
  return {
    id: "groupProject",
    status: GRADE_POINTS[grade] >= MIN_GROUP_PROJECT ? "pass" : "fail",
    label,
    detail: `Your grade: ${grade}.`,
  };
}

// Foundation courses and the compulsory IDCs need C or better. IDC 3201 (compulsory for IT) sits in
// Year 3 Semester II, so it is only checked once it has a grade.
function foundationCheck(courses, grades, prog) {
  const label = "Foundation (FDN) and compulsory IDC courses at C or better";
  const required = courses.filter(
    (c) => c.code.startsWith("FDN") || c.code === "IDC1201" || c.code === "IDC1202" || (prog.id === "it" && c.code === "IDC3201" && hasGrade(grades, c)),
  );
  if (!required.length) return { id: "foundation", status: "unknown", label, detail: "None of these courses are in your course list." };
  const below = required.filter((c) => hasGrade(grades, c) && !earnsCredit(grades[c.id]));
  const missing = required.filter((c) => !hasGrade(grades, c));
  const names = (list) => list.map((c) => displayCode(c.code)).join(", ");
  if (below.length) return { id: "foundation", status: "fail", label, detail: `Below C: ${names(below)}.` };
  if (missing.length) return { id: "foundation", status: "unknown", label, detail: `No grade yet: ${names(missing)}.` };
  return { id: "foundation", status: "pass", label, detail: `${names(required)} all at C or better.` };
}

/**
 * The subset of graded courses with the most grade points at exactly `target` credits, or at the smallest
 * reachable total above it; with fewer credits than the target, every course. Equal points go to the
 * subset with fewer D credits, then fewer E credits.
 */
export function pickBest(candidates, target = TARGET_CREDITS) {
  // Credits are counted in tenths, so a custom course with fractional credits (1.5) still fits the table.
  const units = (n) => Math.round(n * 10);
  const items = [...candidates].sort((a, b) => a.code.localeCompare(b.code));
  const total = items.reduce((s, c) => s + units(c.credits), 0);
  const best = new Array(total + 1).fill(null);
  best[0] = { points: 0, d: 0, e: 0, items: [] };

  const better = (a, b) => !b || a.points > b.points + 1e-9 || (Math.abs(a.points - b.points) < 1e-9 && (a.d < b.d || (a.d === b.d && a.e < b.e)));

  for (const c of items) {
    const pts = GRADE_POINTS[c.grade] * c.credits;
    const d = D_GRADES.includes(c.grade) ? c.credits : 0;
    const e = c.grade === "E" ? c.credits : 0;
    const w = units(c.credits);
    for (let t = total; t >= w; t--) {
      const from = best[t - w];
      if (!from) continue;
      const next = { points: from.points + pts, d: from.d + d, e: from.e + e, items: [...from.items, c] };
      if (better(next, best[t])) best[t] = next;
    }
  }

  let pick = -1;
  for (let t = units(target); t <= total; t++) {
    if (best[t]) {
      pick = t;
      break;
    }
  }
  if (pick < 0) pick = total;
  const chosen = best[pick];
  return { selected: chosen.items, credits: pick / 10, points: chosen.points };
}
