"use client";

import { useState } from "react";
import { Check, ClipboardCopy, Hourglass, Printer, TriangleAlert, X } from "lucide-react";
import { displayCode, formatGpa } from "@/lib/gpa";
import { MIN_GPA, TARGET_CREDITS } from "@/lib/honours";
import { formatRegNo, parseRegNo, prefixesFor, regNoError } from "@/lib/regno";
import { loadProfile, saveProfile } from "@/lib/storage";
import AnimatedNumber from "../motion/AnimatedNumber";
import ExpectedGrade from "./ExpectedGrade";

const STATUS = {
  pass: { icon: Check, tone: "text-good", word: "Met" },
  fail: { icon: X, tone: "text-brand", word: "Not met" },
  unknown: { icon: Hourglass, tone: "text-muted", word: "Can't tell yet" },
  reminder: { icon: TriangleAlert, tone: "text-muted", word: "Check yourself" },
};

/** The form's own labels for its "Results" box, with the values for this student. */
export function formRows(result) {
  const f = result.form;
  const rows = [
    ["Grade Point Average (GPA)", formatGpa(f.gpa)],
    ["Total no of credits", String(f.credits)],
  ];
  if (result.programme === "cs") rows.push(["Total no of credits in Computer Science courses", String(f.csCredits)]);
  rows.push(["No of credits with grade C or above", String(f.creditsCOrAbove)], ["No of credits with grades below C", String(f.creditsBelowC)]);
  return rows;
}

// The best-65 GPA, in the dark block the calculator's summary uses.
export function Headline({ result, onClearExpected }) {
  const { gpa, credits, available, pending, provisional, expectedCount } = result;
  const pct = gpa != null ? (gpa / 4) * 100 : 0;
  const meets = gpa != null && gpa >= MIN_GPA;
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#0b0b0b] p-6 text-white shadow-[0_30px_60px_-30px_rgb(0_0_0/0.55)] ring-1 ring-white/10 dark:bg-surface">
      <div className="pointer-events-none absolute -top-24 -right-20 size-64 rounded-full bg-[#a00000]/45 blur-3xl" aria-hidden />
      <div className="relative">
        <p className="text-[12px] font-semibold tracking-[0.1em] text-white/55 uppercase">GPA · best {TARGET_CREDITS} credits</p>
        <p className="mt-2 font-display text-7xl leading-none font-extrabold tracking-[-0.04em] tabular-nums" aria-live="polite">
          <AnimatedNumber value={gpa} format={formatGpa} />
        </p>
        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
          <div className="h-full rounded-full bg-[#e5484d] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {gpa != null ? (
            <span className="inline-flex h-7 items-center rounded-full bg-white px-3 text-[12.5px] font-bold text-[#0b0b0b]">
              {meets ? "Meets the 3.00 minimum" : "Below the 3.00 minimum"}
            </span>
          ) : (
            <span className="text-[13px] text-white/55">Add grades for semesters 1–5 to see it.</span>
          )}
          {gpa != null && <span className="text-[12.5px] text-white/60">over {credits} credits</span>}
        </div>
        {provisional && gpa != null && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-white/[0.07] px-3 py-2 text-[12.5px] leading-snug text-white/75">
            <Hourglass className="mt-0.5 size-3.5 shrink-0 text-[#ff6b6e]" aria-hidden />
            <span>
              Provisional.{" "}
              {available < TARGET_CREDITS ? `Only ${available} graded credits in semesters 1–5 so far. ` : ""}
              {pending.length > 0 ? `${pending.length} ${pending.length === 1 ? "course has" : "courses have"} no grade yet.` : ""}
              {expectedCount > 0 ? `Includes ${expectedCount} expected ${expectedCount === 1 ? "grade" : "grades"}.` : ""}
            </span>
          </p>
        )}
        {expectedCount > 0 && (
          <button
            type="button"
            onClick={onClearExpected}
            className="mt-2 inline-flex h-8 items-center rounded-full border border-white/20 px-3 text-[12px] font-semibold text-white/80 transition-colors hover:border-white/50 hover:text-white"
          >
            Clear expected grades
          </button>
        )}
      </div>
    </div>
  );
}

export function Checklist({ result, onExpect }) {
  return (
    <section id="eligibility" aria-labelledby="eligibility-title" className="scroll-mt-24 overflow-hidden rounded-[28px] border border-line bg-surface">
      <div className="border-b border-line px-5 py-6 sm:px-7">
        <p className="font-mono text-xs font-medium tracking-wide text-brand uppercase">Minimum requirements</p>
        <h2 id="eligibility-title" className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Can you apply?
        </h2>
        <p className="mt-1 text-[13.5px] text-muted">From the 2026 application form. Every one must be met to be called for the interview.</p>
      </div>
      <ul className="divide-y divide-line">
        {result.checks.map((c) => {
          const s = STATUS[c.status];
          return (
            <li key={c.id} className="flex items-start gap-3.5 px-5 py-4 sm:px-7">
              <span className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-mist ${s.tone}`}>
                <s.icon className="size-4" strokeWidth={2.5} aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="font-display text-[15px] font-bold text-ink">{c.label}</h3>
                  <span className={`text-[12px] font-semibold ${s.tone}`}>{s.word}</span>
                </div>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-muted">{c.detail}</p>
                {c.editable?.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-2">
                    {c.editable.map((course) => (
                      <label key={course.id} className="inline-flex items-center gap-2 text-[12.5px] font-medium text-body">
                        <span className="font-mono text-[12px] font-semibold text-brand">{displayCode(course.code)}</span>
                        <ExpectedGrade course={course} onExpect={onExpect} compact />
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// The numbers for the form's "Results" box, with copy and print.
export function FormNumbers({ result, details, onDetails, deptId }) {
  const [copy, setCopy] = useState(null); // null, "ok" or "failed"
  const rows = formRows(result);
  const parsed = parseRegNo(details.regNo);
  const regProblem = !details.regNo.trim()
    ? null
    : parsed
      ? regNoError(parsed)
      : `Enter it as ${prefixesFor(deptId)[0]}/2022/074.`;

  async function copyRows() {
    try {
      await navigator.clipboard.writeText(rows.map(([k, v]) => `${k}: ${v}`).join("\n"));
      setCopy("ok");
    } catch {
      setCopy("failed");
    }
    setTimeout(() => setCopy(null), 4000);
  }

  // Remembered on this device with the name the PDF report uses; a valid number is saved in its standard form.
  function saveDetails() {
    const regNo = parsed && !regNoError(parsed) ? formatRegNo(parsed) : details.regNo.trim();
    if (regNo !== details.regNo) onDetails({ ...details, regNo });
    // Keep the EIS connection flag as it is: saveProfile would otherwise reset it.
    const { isEis, lastSync } = loadProfile();
    saveProfile({ name: details.name.trim(), regNo: parsed && !regNoError(parsed) ? regNo : "", isEis, lastSync });
  }

  return (
    <section id="form-numbers" aria-labelledby="form-numbers-title" className="scroll-mt-24 rounded-3xl border border-line bg-surface p-5">
      <p className="font-mono text-xs font-medium tracking-wide text-brand uppercase">For your application form</p>
      <h2 id="form-numbers-title" className="mt-1 font-display text-lg font-bold tracking-tight text-ink">
        Results, up to Year 3 Semester I
      </h2>
      <dl className="mt-4 divide-y divide-line rounded-2xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
            <dt className="text-[13px] text-body">{k}</dt>
            <dd className="font-display text-[15px] font-bold text-ink tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[12px] leading-snug text-muted">
        {result.credits > 0 ? `Every figure is for your best ${result.credits} credits.` : `Add grades to get the figures for your best ${TARGET_CREDITS} credits.`}
      </p>
      {result.expectedCount > 0 && (
        <p className="mt-1.5 text-[12px] leading-snug font-medium text-brand">
          Includes {result.expectedCount} expected {result.expectedCount === 1 ? "grade" : "grades"}. Use your real results on the form.
        </p>
      )}

      <div className="mt-4 grid gap-2">
        <label className="grid gap-1 text-[12px] font-medium text-muted">
          Name on the results sheet
          <input
            value={details.name}
            onChange={(e) => onDetails({ ...details, name: e.target.value })}
            onBlur={saveDetails}
            className="h-10 rounded-xl border border-line-strong bg-paper px-3 text-[14px] text-ink outline-none placeholder:text-muted/70 focus:border-brand focus:ring-3 focus:ring-brand/15"
            autoComplete="name"
          />
        </label>
        <label className="grid gap-1 text-[12px] font-medium text-muted">
          Registration number
          <input
            value={details.regNo}
            onChange={(e) => onDetails({ ...details, regNo: e.target.value })}
            onBlur={saveDetails}
            placeholder={`${prefixesFor(deptId)[0]}/2022/074`}
            aria-invalid={Boolean(regProblem)}
            className="h-10 rounded-xl border border-line-strong bg-paper px-3 text-[14px] text-ink outline-none placeholder:text-muted/70 focus:border-brand focus:ring-3 focus:ring-brand/15"
          />
          {regProblem && (
            <span role="alert" className="text-[12px] font-medium text-brand">
              {regProblem}
            </span>
          )}
        </label>
      </div>

      <div className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <button
          type="button"
          onClick={copyRows}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-mist"
        >
          {copy === "ok" ? <Check className="size-4 text-good" aria-hidden /> : <ClipboardCopy className="size-4" aria-hidden />}
          {copy === "ok" ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-semibold text-paper transition-colors hover:bg-brand hover:text-white"
        >
          <Printer className="size-4" aria-hidden /> Print results sheet
        </button>
      </div>
      {copy === "failed" && (
        <p role="alert" className="mt-2 text-[12px] font-medium text-brand">
          Couldn&rsquo;t copy here. Select the figures above and copy them by hand.
        </p>
      )}
    </section>
  );
}
