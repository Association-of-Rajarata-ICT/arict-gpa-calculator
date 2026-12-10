import { displayCode, ROMAN } from "@/lib/gpa";
import ExpectedGrade from "./ExpectedGrade";

function bySemester(list) {
  const map = new Map();
  for (const c of list) {
    const key = `${c.year}-${c.semester}`;
    if (!map.has(key)) map.set(key, { year: c.year, semester: c.semester, courses: [] });
    map.get(key).courses.push(c);
  }
  return [...map.values()].sort((a, b) => a.year - b.year || a.semester - b.semester);
}

// The courses in the best 65 credits, and the graded ones left out, grouped by semester.
export default function HonoursCourses({ result, onExpect }) {
  const { selected, leftOut, pending, credits } = result;
  if (!selected.length && !pending.length) return null;
  return (
    <section id="counted" aria-labelledby="counted-title" className="mt-8 scroll-mt-24 overflow-hidden rounded-[28px] border border-line bg-surface">
      <div className="border-b border-line px-5 py-6 sm:px-7">
        <p className="font-mono text-xs font-medium tracking-wide text-brand uppercase">Semesters 1–5</p>
        <h2 id="counted-title" className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          The {credits} credits that count
        </h2>
        <p className="mt-1 text-[13.5px] text-muted">
          The combination of courses that gives the highest GPA at 65 credits. If no combination adds up to exactly 65, the smallest total above it.
        </p>
      </div>
      <div className="grid gap-6 px-5 py-6 sm:px-7">
        {bySemester(selected).map((g) => (
          <Group key={`${g.year}-${g.semester}`} group={g} onExpect={onExpect} />
        ))}
        {leftOut.length > 0 && (
          <div>
            <h3 className="font-display text-[15px] font-bold text-ink">Left out</h3>
            <p className="text-[13px] text-muted">Graded, but lower than the courses above. They don&rsquo;t count toward the 65.</p>
            <Rows courses={leftOut} onExpect={onExpect} muted />
          </div>
        )}
        {pending.length > 0 && (
          <div>
            <h3 className="font-display text-[15px] font-bold text-ink">No grade yet</h3>
            <p className="text-[13px] text-muted">Set the grade you expect to see where you&rsquo;d stand, or add your results in the calculator.</p>
            <Rows courses={pending} onExpect={onExpect} muted />
          </div>
        )}
      </div>
    </section>
  );
}

function Group({ group, onExpect }) {
  const total = group.courses.reduce((s, c) => s + c.credits, 0);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[15px] font-bold text-ink">
          Year {group.year} · Semester {ROMAN[group.semester]}
        </h3>
        <span className="text-[12.5px] text-muted">{total} credits</span>
      </div>
      <Rows courses={group.courses} onExpect={onExpect} />
    </div>
  );
}

// A course with a real grade shows it; one with no result yet, or an expected grade, gets the expected-grade picker.
function Rows({ courses, onExpect, muted = false }) {
  return (
    <ul className={`mt-2 divide-y divide-line rounded-2xl border border-line ${muted ? "[&>li>span]:opacity-70" : ""}`}>
      {courses.map((c) => (
        <li key={c.id} className="flex items-center gap-3 px-3.5 py-2.5">
          <span className="w-16 shrink-0 font-mono text-[12px] font-semibold text-brand">{displayCode(c.code)}</span>
          <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{c.title}</span>
          <span className="text-[12px] text-muted">{c.credits} cr</span>
          {c.expected || !c.grade ? (
            <ExpectedGrade course={c} onExpect={onExpect} compact />
          ) : (
            <span className="w-9 rounded-lg border border-line-strong py-0.5 text-center font-display text-[13px] font-bold text-ink">{c.grade}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
