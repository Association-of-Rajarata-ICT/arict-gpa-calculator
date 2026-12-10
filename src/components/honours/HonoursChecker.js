"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap, Info } from "lucide-react";
import { buildCourses, getDepartment } from "@/lib/gpa";
import { defaultProgramme, evaluateHonours, PROGRAMMES } from "@/lib/honours";
import { EMPTY_DEPT_DATA, EMPTY_STATE, loadProfile, loadState, mergeImported, saveProfile, saveState } from "@/lib/storage";
import EISSection from "../EISSection";
import HeroStage from "../HeroStage";
import { Checklist, FormNumbers, Headline } from "./HonoursResult";
import HonoursCourses from "./HonoursCourses";
import ResultsSheet from "./ResultsSheet";
import SelectionInfo from "./SelectionInfo";

// Departments whose students can apply: IT (Computing) and Applied Sciences with Computer Science (Physical Sciences).
const COMPUTING_DEPTS = ["it", "phy"];

// The honours page: reads the grades the calculator saved on this device (or imports them from EIS),
// then shows the best-65 GPA, the requirement checks and the application form numbers.
export default function HonoursChecker({ intro }) {
  const [state, setState] = useState(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState(null);
  const [details, setDetails] = useState({ name: "", regNo: "" });

  // localStorage only exists in the browser, so the saved grades and name load after hydration.
  useEffect(() => {
    const saved = loadState();
    const profile = loadProfile();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only storage is read after hydration, as in Calculator
    setState(saved);
    setDetails({ name: profile.name, regNo: profile.regNo });
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  const dept = getDepartment(state.dept);
  const data = (dept && state.data[dept.id]) || EMPTY_DEPT_DATA;
  const programme = choice ?? defaultProgramme(state.dept);

  const courses = useMemo(() => {
    if (!dept) return [];
    const hidden = new Set(data.hidden);
    return buildCourses(dept, data).filter((c) => !hidden.has(c.id));
  }, [dept, data]);
  const result = useMemo(
    () => evaluateHonours({ courses, grades: data.grades, expected: data.expected, programme }),
    [courses, data.grades, data.expected, programme],
  );

  // Expected grades stay apart from real ones: the calculator and its report never see them.
  function setExpected(id, grade) {
    setState((s) => {
      const d = s.data[s.dept] || EMPTY_DEPT_DATA;
      const expected = { ...(d.expected || {}) };
      if (grade) expected[id] = grade;
      else delete expected[id];
      return { ...s, data: { ...s.data, [s.dept]: { ...d, expected } } };
    });
  }
  const clearExpected = () => setState((s) => ({ ...s, data: { ...s.data, [s.dept]: { ...(s.data[s.dept] || EMPTY_DEPT_DATA), expected: {} } } }));

  function importState({ state: next, profile, source }) {
    setState((s) => mergeImported(s, next));
    setChoice(null);
    if (profile && (profile.name || profile.regNo)) {
      saveProfile({ ...profile, isEis: source === "eis" });
      setDetails({ name: profile.name || "", regNo: profile.regNo || "" });
    }
  }

  return (
    <>
      <HeroStage anchorId="eis-section">
        {intro}
        <div data-hero="5" className="mt-20 sm:mt-28">
          <EISSection onRestore={importState} selectedDept={dept} data={state.data} />
        </div>
      </HeroStage>

      <section id="honours-check" className="container-page scroll-mt-24 pt-4 pb-24 print:hidden">
        {!ready ? (
          <div className="mt-10 h-96 animate-pulse rounded-3xl bg-mist" aria-hidden />
        ) : !dept ? (
          <NoGrades />
        ) : (
          <>
            <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[13px] font-medium text-muted">{dept.name}</p>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-3xl">{PROGRAMMES[programme].label}</h2>
              </div>
              <ProgrammeSwitch value={programme} onChange={setChoice} />
            </div>

            {!COMPUTING_DEPTS.includes(dept.id) && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border border-line bg-mist px-4 py-3 text-[13.5px] leading-snug text-body">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                <span>
                  This check is for Department of Computing Honours applicants: IT, or Applied Sciences with Computer Science as the main
                  subject. Your saved grades are for {dept.name}.
                </span>
              </p>
            )}

            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
              <div className="order-2 min-w-0 lg:order-1">
                <Checklist result={result} onExpect={setExpected} />
                <HonoursCourses result={result} onExpect={setExpected} />
              </div>
              <aside className="order-1 grid gap-5 lg:sticky lg:top-24 lg:order-2" aria-label="Best 65 credits summary">
                <Headline result={result} onClearExpected={clearExpected} />
                <FormNumbers result={result} details={details} onDetails={setDetails} />
              </aside>
            </div>

            <SelectionInfo />
          </>
        )}
      </section>

      {ready && dept && <ResultsSheet result={result} details={details} programme={PROGRAMMES[programme]} />}
    </>
  );
}

function ProgrammeSwitch({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Honours programme" className="grid grid-cols-2 gap-2 lg:w-[24rem] lg:shrink-0">
      {Object.values(PROGRAMMES).map((p) => {
        const on = value === p.id;
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(p.id)}
            className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
              on ? "border-ink bg-ink text-paper" : "border-line-strong bg-surface text-ink hover:border-ink/40"
            }`}
          >
            <GraduationCap className={`size-5 shrink-0 ${on ? "text-paper" : "text-brand"}`} aria-hidden />
            <span className="min-w-0">
              <span className="block font-display text-[14.5px] leading-tight font-bold">{p.short}</span>
              <span className={`block text-[12px] ${on ? "text-paper/65" : "text-muted"}`}>Up to {p.maxD} D credits</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function NoGrades() {
  return (
    <div className="mt-10 rounded-[28px] border border-line bg-surface px-6 py-10 text-center sm:px-10">
      <p className="font-mono text-xs font-medium tracking-wide text-brand uppercase">No grades yet</p>
      <h2 className="mx-auto mt-3 max-w-lg font-display text-2xl font-bold tracking-[-0.03em] text-balance text-ink">
        Import from EIS above, or enter your grades in the calculator
      </h2>
      <p className="mx-auto mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted">
        Grades you enter in the calculator are saved in this browser and show up here automatically.
      </p>
      <Link
        href="/calculator#departments"
        className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-semibold text-paper transition-colors hover:bg-brand hover:text-white"
      >
        Enter grades in the calculator <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </div>
  );
}
