import { ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";
import HonoursChecker from "@/components/honours/HonoursChecker";
import { SHARE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

const TITLE = "Honours Eligibility: Best 65 Credits GPA";
const DESCRIPTION =
  "For Department of Computing Honours applicants (2021/22 batch): your GPA for the best 65 credits from semesters 1 to 5, every minimum requirement checked, and the numbers for your application form.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/honours" },
  // A page that sets its own openGraph replaces the layout's, so the image is named here again.
  openGraph: {
    title: `${SITE_NAME}: ${TITLE}`,
    description: SHARE_DESCRIPTION,
    url: `${SITE_URL}/honours`,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_LK",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: `${SITE_NAME}: ${TITLE}`, description: SHARE_DESCRIPTION, images: ["/opengraph-image.png"] },
};

export default function HonoursPage() {
  return (
    <>
      <main id="main">
        <HonoursChecker intro={<HonoursIntro />} />
      </main>
      <Footer />
    </>
  );
}

// The hero intro, in the calculator's style; the EIS import sits under it.
function HonoursIntro() {
  const words = ["Your", "best", "65", "credits"];
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      <p
        data-hero="1"
        className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[12.5px] font-medium text-body backdrop-blur"
      >
        <span className="size-1.5 rounded-full bg-brand" aria-hidden />
        Honours eligibility · Department of Computing · 2021/22
      </p>
      <h1
        data-hero="2"
        aria-label="Your best 65 credits"
        className="mt-6 font-display text-[2.6rem] leading-[1.02] font-bold tracking-[-0.045em] text-ink sm:text-6xl lg:text-[4.4rem]"
      >
        {words.map((w, i) => (
          <span key={w} aria-hidden>
            <span className="split-word">
              <span className={`split-inner ${i === words.length - 1 ? "font-serif font-normal tracking-[-0.02em] text-brand italic" : ""}`}>{w}</span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </h1>
      <p data-hero="3" className="mt-5 max-w-xl text-[15.5px] leading-relaxed text-pretty text-muted sm:text-[17px]">
        Applying for BSc Honours in IT, or Applied Sciences with Computer Science as the main subject? See your GPA for the best 65 credits from
        semesters 1 to 5, check every requirement, and get the numbers for your application form.
      </p>
      <p data-hero="4" className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted">
        <ShieldCheck className="size-4 text-good" aria-hidden />
        No sign-in. Your grades never leave this browser.
      </p>
    </div>
  );
}
