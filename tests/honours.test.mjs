import { test } from "node:test";
import assert from "node:assert/strict";
import { pickBest } from "../src/lib/honours.js";

const cand = (id, credits, grade) => ({ id, code: id, credits, grade });
const ids = (r) => r.selected.map((c) => c.id).sort();

test("picks the most points at exactly the target", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 2, "B"), cand("C", 2, "E"), cand("D", 3, "A"), cand("E", 3, "C")], 6);
  assert.deepEqual(ids(r), ["A", "B"]);
  assert.equal(r.credits, 6);
  assert.equal(r.points, 22);
});

test("falls back to smallest total above target", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 4, "B"), cand("C", 4, "C")], 6);
  assert.equal(r.credits, 8);
  assert.deepEqual(ids(r), ["A", "B"]);
});

test("uses everything when under 65", () => {
  const r = pickBest([cand("A", 4, "A"), cand("B", 4, "B")]);
  assert.deepEqual(ids(r), ["A", "B"]);
  assert.equal(r.credits, 8);
});

test("prefers fewer D credits on equal points", () => {
  const r = pickBest([cand("X", 4, "C"), cand("Y", 2, "B"), cand("Z", 2, "D")], 4);
  assert.deepEqual(ids(r), ["X"]);
});

test("drops an E when 65 is reachable without it", () => {
  const list = Array.from({ length: 15 }, (_, i) => cand(`F${String(i).padStart(2, "0")}`, 4, "B"));
  list.push(cand("T3", 3, "B"), cand("T2", 2, "B"), cand("E2", 2, "E"));
  const r = pickBest(list);
  assert.equal(r.credits, 65);
  assert.ok(!ids(r).includes("E2"));
});

// ---- evaluateHonours ----
import { evaluateHonours } from "../src/lib/honours.js";

const course = (code, year, semester, extra = {}) => ({
  id: code,
  code,
  title: code,
  year,
  semester,
  credits: Number(code[4]),
  nonGpa: false,
  ...extra,
});
const check = (r, id) => r.checks.find((c) => c.id === id);

test("only semesters 1 to 5 count", () => {
  const courses = [course("ICT1404", 1, 1), course("ICT3303", 3, 1), course("ICT3301", 3, 2), course("ICT4302", 4, 1)];
  const grades = { ICT1404: "A", ICT3303: "B", ICT3301: "A", ICT4302: "A" };
  const r = evaluateHonours({ courses, grades, programme: "it" });
  const seen = [...r.selected, ...r.leftOut].map((c) => c.code).sort();
  assert.deepEqual(seen, ["ICT1404", "ICT3303"]);
});

test("ignores non-GPA codes even when flagged GPA", () => {
  const courses = [course("ICT1404", 1, 1), course("FDN1201", 1, 1, { id: "eis-FDN1201", nonGpa: false, credits: 2 })];
  const r = evaluateHonours({ courses, grades: { ICT1404: "B", "eis-FDN1201": "A" }, programme: "it" });
  assert.deepEqual(r.selected.map((c) => c.code), ["ICT1404"]);
});

test("counts D+ and D but not C- as D credits", () => {
  const courses = [course("ICT1201", 1, 1), course("ICT1303", 1, 1), course("ICT2204", 2, 1)];
  const r = evaluateHonours({ courses, grades: { ICT1201: "D+", ICT1303: "D", ICT2204: "C-" }, programme: "it" });
  assert.equal(r.dCredits, 5);
});

test("group project check per programme", () => {
  const base = [course("ICT1404", 1, 1)];
  const gp = course("ICT3411", 3, 1);
  assert.equal(check(evaluateHonours({ courses: [...base, gp], grades: { ICT1404: "A", ICT3411: "C" }, programme: "it" }), "groupProject").status, "fail");
  assert.equal(check(evaluateHonours({ courses: [...base, gp], grades: { ICT1404: "A", ICT3411: "C+" }, programme: "it" }), "groupProject").status, "pass");
  assert.equal(check(evaluateHonours({ courses: base, grades: { ICT1404: "A" }, programme: "it" }), "groupProject").status, "unknown");
  const com = course("COM3405", 3, 2);
  assert.equal(check(evaluateHonours({ courses: [course("COM1302", 1, 2), com], grades: { COM1302: "A", COM3405: "B" }, programme: "cs" }), "groupProject").status, "pass");
});

test("foundation check", () => {
  const fdn = course("FDN1201", 1, 1, { nonGpa: true });
  const idc1 = course("IDC1201", 1, 2);
  const idc2 = course("IDC1202", 1, 2, { nonGpa: true });
  const idc3 = course("IDC3201", 3, 2);
  const failing = check(evaluateHonours({ courses: [fdn, idc1, idc2], grades: { FDN1201: "C-", IDC1201: "B", IDC1202: "C" }, programme: "it" }), "foundation");
  assert.equal(failing.status, "fail");
  assert.match(failing.detail, /FDN 1201/);
  const pending = check(evaluateHonours({ courses: [fdn, idc1, idc2], grades: { FDN1201: "C", IDC1201: "B" }, programme: "it" }), "foundation");
  assert.equal(pending.status, "unknown");
  const skipped = check(evaluateHonours({ courses: [fdn, idc1, idc2, idc3], grades: { FDN1201: "C", IDC1201: "B", IDC1202: "B" }, programme: "it" }), "foundation");
  assert.equal(skipped.status, "pass");
});

test("gpa and D-limit checks", () => {
  const fours = Array.from({ length: 14 }, (_, i) => course(`ICT14${String(i).padStart(2, "0")}`, 1, 1));
  const at300 = evaluateHonours({ courses: [course("ICT1401", 1, 1)], grades: { ICT1401: "B" }, programme: "it" });
  assert.equal(at300.gpa, 3.0);
  assert.equal(check(at300, "gpa").status, "pass");
  const courses = [...fours, course("ICT2201", 2, 1), course("ICT2202", 2, 1)];
  const grades = Object.fromEntries(fours.map((c) => [c.id, "B"]));
  grades.ICT2201 = "B";
  grades.ICT2202 = "B-";
  const at299 = evaluateHonours({ courses, grades, programme: "it" });
  assert.equal(at299.gpa, 2.99);
  assert.equal(check(at299, "gpa").status, "fail");

  const dCourses = [course("ICT1401", 1, 1), course("ICT1402", 1, 1), course("ICT1403", 1, 1)];
  const dGrades = { ICT1401: "A", ICT1402: "D", ICT1403: "D+" };
  assert.equal(check(evaluateHonours({ courses: dCourses, grades: dGrades, programme: "it" }), "dGrades").status, "pass");
  assert.equal(check(evaluateHonours({ courses: dCourses, grades: dGrades, programme: "cs" }), "dGrades").status, "fail");
});

test("form figures come from the selection", () => {
  const courses = [course("COM1302", 1, 2), course("MAT1201", 1, 1), course("CHE1201", 1, 1)];
  const r = evaluateHonours({ courses, grades: { COM1302: "A", MAT1201: "C-", CHE1201: "B" }, programme: "cs" });
  assert.equal(r.form.gpa, r.gpa);
  assert.equal(r.form.credits, r.credits);
  assert.equal(r.form.creditsCOrAbove + r.form.creditsBelowC, r.form.credits);
  assert.equal(r.form.creditsBelowC, 2);
  assert.equal(r.form.csCredits, 3);
});

test("groupMarks is always a reminder", () => {
  const r = evaluateHonours({ courses: [], grades: {}, programme: "it" });
  const c = check(r, "groupMarks");
  assert.equal(c.status, "reminder");
  assert.match(c.detail, /40%/);
  assert.deepEqual(r.checks.map((x) => x.id), ["gpa", "dGrades", "eGrades", "groupProject", "groupMarks", "foundation"]);
  assert.equal(r.gpa, null);
  assert.equal(r.provisional, true);
});

test("handles a custom course with fractional credits", () => {
  const r = pickBest([cand("A", 1.5, "A"), cand("B", 4, "B")], 5);
  assert.equal(r.credits, 5.5);
  assert.deepEqual(ids(r), ["A", "B"]);
});

test("D and E checks are unknown with nothing graded", () => {
  const r = evaluateHonours({ courses: [course("ICT1404", 1, 1)], grades: {}, programme: "it" });
  assert.equal(check(r, "dGrades").status, "unknown");
  assert.equal(check(r, "eGrades").status, "unknown");
});
