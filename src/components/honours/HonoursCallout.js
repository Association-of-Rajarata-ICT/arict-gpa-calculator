import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";

// A link to the honours page, for Computing and Physical Sciences students who already have a Year 3 grade.
export default function HonoursCallout({ dept, courses, grades }) {
  const show = (dept.id === "it" || dept.id === "phy") && courses.some((c) => c.year === 3 && grades[c.id]);
  if (!show) return null;
  return (
    <Link
      href="/honours"
      className="group mt-14 flex items-center gap-4 rounded-3xl border border-brand/40 bg-brand/[0.06] p-5 transition-colors hover:border-brand/60"
    >
      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
        <GraduationCap className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15.5px] font-bold text-ink">Applying for Honours? See your best 65 credits GPA</span>
        <span className="block text-[13.5px] text-muted">Every Department of Computing requirement checked, with the numbers for your application form.</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}
