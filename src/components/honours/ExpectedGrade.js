"use client";

import { displayCode, GRADES } from "@/lib/gpa";

// A grade the student expects for a course with no result yet. Dashed and in the brand colour while set,
// so it never reads as a real result. Choosing "No grade" removes it.
export default function ExpectedGrade({ course, onExpect, compact = false }) {
  const value = course.expected ? course.grade : "";
  return (
    <select
      value={value}
      onChange={(e) => onExpect(course.id, e.target.value || null)}
      aria-label={`Expected grade for ${displayCode(course.code)} ${course.title}`}
      className={`grade-select rounded-xl border pr-8 pl-3 font-display font-bold tabular-nums transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
        compact ? "h-8 w-[5.5rem] text-[13px]" : "h-9 w-28 text-[14px]"
      } ${value ? "border-dashed border-brand bg-brand/[0.04] text-brand" : "border-line-strong bg-surface text-muted hover:border-ink/40"}`}
    >
      <option value="">{compact ? "Expect" : "Expected"}</option>
      {GRADES.map((g) => (
        <option key={g.grade} value={g.grade}>
          {g.grade}  ·  {g.points.toFixed(1)}
        </option>
      ))}
    </select>
  );
}
