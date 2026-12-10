"use client";

import { createPortal } from "react-dom";
import { displayCode, ROMAN } from "@/lib/gpa";
import { formRows } from "./HonoursResult";

// The self-prepared results sheet the application asks for. Rendered straight into <body> and hidden on screen;
// when printing, globals.css hides every other child of <body>. Plain black on white, whatever the site theme.
// It is not an official document, so every printed page carries a DRAFT watermark: a fixed element repeats on
// each page when printed.
export default function ResultsSheet({ result, details, programme }) {
  const counted = new Set(result.selected.map((c) => c.id));
  const all = [...result.selected, ...result.leftOut].sort(
    (a, b) => a.year - b.year || a.semester - b.semester || a.code.localeCompare(b.code),
  );
  return createPortal(
    <div data-print-sheet className="hidden bg-white p-8 text-[11pt] text-black print:block">
      <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center" aria-hidden>
        <span className="-rotate-[35deg] text-[120pt] leading-none font-black tracking-[0.15em] text-black/[0.07] select-none">DRAFT</span>
      </div>
      <p className="mb-3 border border-black px-2 py-1 text-[9pt] font-bold tracking-wide uppercase">
        Draft · Not an official document · Prepared by the student from their own grades
      </p>
      <h1 className="text-[16pt] font-bold">Results sheet: Year 1 Semester I to Year 3 Semester I</h1>
      <p className="mt-1">Application for {programme.label}</p>
      <table className="mt-4 w-full border-collapse">
        <tbody>
          <tr>
            <th className="w-48 border border-black px-2 py-1 text-left">Name</th>
            <td className="border border-black px-2 py-1">{details.name}</td>
          </tr>
          <tr>
            <th className="border border-black px-2 py-1 text-left">Reg. Number</th>
            <td className="border border-black px-2 py-1">{details.regNo}</td>
          </tr>
        </tbody>
      </table>

      <table className="mt-4 w-full border-collapse">
        <thead>
          <tr>
            {["Semester", "Course code", "Course title", "Credits", "Grade", `In best ${result.credits}`].map((h) => (
              <th key={h} className="border border-black px-2 py-1 text-left">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {all.map((c) => (
            <tr key={c.id}>
              <td className="border border-black px-2 py-1">
                Y{c.year} S{ROMAN[c.semester]}
              </td>
              <td className="border border-black px-2 py-1">{displayCode(c.code)}</td>
              <td className="border border-black px-2 py-1">{c.title}</td>
              <td className="border border-black px-2 py-1">{c.credits}</td>
              <td className="border border-black px-2 py-1">{c.expected ? `${c.grade} (expected)` : c.grade}</td>
              <td className="border border-black px-2 py-1">{counted.has(c.id) ? "Yes" : ""}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="mt-4 w-full border-collapse">
        <tbody>
          {formRows(result).map(([k, v]) => (
            <tr key={k}>
              <th className="border border-black px-2 py-1 text-left font-normal">{k} (best {result.credits} credits)</th>
              <td className="w-24 border border-black px-2 py-1 font-bold">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-[9pt]">
        Draft prepared with gpa.arict.lk from the student&rsquo;s own grades. Not an official document: official results are on the EIS.
      </p>
    </div>,
    document.body,
  );
}
