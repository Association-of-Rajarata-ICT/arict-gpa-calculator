import { test } from "node:test";
import assert from "node:assert/strict";
import { buildImportState } from "../src/lib/eis.js";
import { buildCourses, computeGpa, getDepartment } from "../src/lib/gpa.js";
import { EMPTY_DEPT_DATA } from "../src/lib/storage.js";

const eis = (courses) => ({ student: { regNo: "ICT/2022/001", name: "" }, semesters: [{ year: 1, semester: 1, courses }] });

test("an EIS-added FDN course is not counted toward GPA", () => {
  const { state } = buildImportState(eis([{ code: "FDN1202", title: "Introduction to Computers", grade: "A" }, { code: "ICT1404", title: "Maths", grade: "C" }]));
  const custom = state.data.it.custom.find((c) => c.code === "FDN1202");
  assert.equal(custom.nonGpa, true);
  assert.equal(custom.credits, 0);
  const courses = buildCourses(getDepartment("it"), state.data.it);
  assert.equal(computeGpa(courses, state.data.it.grades).gpa, 2.0);
});

test("a saved custom FDN course flagged GPA is still left out", () => {
  const data = { ...EMPTY_DEPT_DATA, custom: [{ id: "eis-FDN1202", code: "FDN1202", title: "Intro", year: 1, semester: 1, credits: 2, nonGpa: false }], grades: { "eis-FDN1202": "A", ICT1404: "C" } };
  const courses = buildCourses(getDepartment("it"), data);
  const fdn = courses.find((c) => c.id === "eis-FDN1202");
  assert.equal(fdn.nonGpa, true);
  assert.equal(fdn.credits, 0);
  assert.equal(computeGpa(courses, data.grades).gpa, 2.0);
});
