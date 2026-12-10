// Honours eligibility for the Department of Computing (2021/22 call): the GPA of the best 65 credits
// from semesters 1–5, and the minimum requirements in the 2026 application form.
import { GRADE_POINTS } from "@/lib/gpa";

export const TARGET_CREDITS = 65;
export const D_GRADES = ["D+", "D"];

/**
 * The subset of graded courses with the most grade points at exactly `target` credits, or at the smallest
 * reachable total above it; with fewer credits than the target, every course. Equal points go to the
 * subset with fewer D credits, then fewer E credits.
 */
export function pickBest(candidates, target = TARGET_CREDITS) {
  const items = [...candidates].sort((a, b) => a.code.localeCompare(b.code));
  const total = items.reduce((s, c) => s + c.credits, 0);
  const best = new Array(total + 1).fill(null);
  best[0] = { points: 0, d: 0, e: 0, items: [] };

  const better = (a, b) => !b || a.points > b.points + 1e-9 || (Math.abs(a.points - b.points) < 1e-9 && (a.d < b.d || (a.d === b.d && a.e < b.e)));

  for (const c of items) {
    const pts = GRADE_POINTS[c.grade] * c.credits;
    const d = D_GRADES.includes(c.grade) ? c.credits : 0;
    const e = c.grade === "E" ? c.credits : 0;
    for (let t = total; t >= c.credits; t--) {
      const from = best[t - c.credits];
      if (!from) continue;
      const next = { points: from.points + pts, d: from.d + d, e: from.e + e, items: [...from.items, c] };
      if (better(next, best[t])) best[t] = next;
    }
  }

  let pick = -1;
  for (let t = target; t <= total; t++) {
    if (best[t]) {
      pick = t;
      break;
    }
  }
  if (pick < 0) pick = total;
  const chosen = best[pick];
  return { selected: chosen.items, credits: pick, points: chosen.points };
}
