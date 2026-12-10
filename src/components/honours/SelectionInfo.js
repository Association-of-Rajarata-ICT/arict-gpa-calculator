import { Mail } from "lucide-react";

// The interview marking scheme from the 2026 application form (Department of Computing).
const SCHEME = [
  { area: "GPA for the best 65 credits", weight: "70%", items: [] },
  {
    area: "Academic enrichment activities",
    weight: "15%",
    items: [
      "Hackathons and similar events (8%): winner 4, 2nd place 3, 3rd place 2, participation 1",
      "Voluntary work and societies (2%): office bearer 2, member 1",
      "Community or industry engagements (5%): organizer 3, helper 2, participation 1",
    ],
  },
  {
    area: "Sports",
    weight: "5%",
    items: [
      "University level (3%): winner 3, runner up 2, participation 1",
      "National level (5%): winner 5, 1st runner up 4, 2nd runner up 3, participation 2",
      "Other, school or club level (2%): national level or winner 2, provincial level or inter-school participation 1",
    ],
  },
  {
    area: "Creativity and exceptional abilities",
    weight: "5%",
    items: [
      "Projects and inventions (5%): your individual performance in ICT 3411 or COM 3405",
      "Other projects (2%): with industry 2, in university 1",
      "Exceptional or aesthetic abilities (singing, dancing, drama, writing): 2",
    ],
  },
  { area: "Performance at the interview", weight: "5%", items: ["Teaching or future perspective: 2", "Confidence, language and attitude: 3"] },
];

export default function SelectionInfo() {
  return (
    <section id="selection" aria-labelledby="selection-title" className="mt-14 scroll-mt-24 overflow-hidden rounded-[28px] border border-line bg-surface">
      <div className="grid gap-6 border-b border-line px-5 py-6 sm:px-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <p className="font-mono text-xs font-medium tracking-wide text-brand uppercase">How selection works</p>
          <h2 id="selection-title" className="mt-1 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Eligible applicants are called for an interview
          </h2>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted">
            Places are given by the total interview mark. Minimum 06 positions. Attach your CV, a self-prepared results sheet and copies of
            certificates for every activity you list.
          </p>
        </div>
        <a
          href="mailto:comp@as.rjt.ac.lk"
          className="inline-flex h-10 items-center gap-2 self-start rounded-full border border-line-strong bg-surface px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink/40 hover:bg-mist"
        >
          <Mail className="size-4 text-brand" aria-hidden /> Apply by 20.12.2026 · comp@as.rjt.ac.lk
        </a>
      </div>
      <ul className="divide-y divide-line">
        {SCHEME.map((s) => (
          <li key={s.area} className="grid gap-2 px-5 py-4 sm:grid-cols-[5rem_minmax(0,1fr)] sm:px-7">
            <span className="font-display text-2xl font-extrabold tracking-tight text-ink tabular-nums">{s.weight}</span>
            <div>
              <h3 className="font-display text-[15px] font-bold text-ink">{s.area}</h3>
              {s.items.length > 0 && (
                <ul className="mt-1 grid gap-0.5 text-[13.5px] leading-relaxed text-muted">
                  {s.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="border-t border-line bg-mist px-5 py-4 text-[12.5px] leading-relaxed text-muted sm:px-7">
        Unofficial. Your official results are on the EIS. The Department of Computing makes the selection. Requirements follow the 2026
        application form and the call for the 2021/22 batch.
      </p>
    </section>
  );
}
