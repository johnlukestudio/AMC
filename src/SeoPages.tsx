import { LoopVideo } from "./LoopVideo"
import { useState } from "react"
import { Eyebrow } from "./App"
import { ClosingCta, TAGLINE_LINES } from "./ClosingCta"
import { PortfolioImage } from "./PortfolioImage"
import { CARD_SIZES } from "./photos"
import { SERVICE_DATA, STEPS_IMG_SIZES } from "./ServicesPage"

const asset = "/media"

type FaqItem = { q: string; a: string }

function PageFaq({ items, n = "04" }: { items: FaqItem[]; n?: string }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
      <div className="grid gap-10 md:grid-cols-[35%_1fr]">
        <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
          FAQ<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[{n}]</sup>
        </h2>
        <ul className="border-t border-black/15">
          {items.map((f, i) => (
            <li key={f.q} className="border-b border-black/15">
              <button
                type="button"
                onClick={() => setOpen(open === i ? -1 : i)}
                className="flex w-full items-center gap-8 py-6 text-left"
                aria-expanded={open === i}
              >
                <span className="kicker text-black/50">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 text-h4-m leading-snug ">{f.q}</span>
                <span className={`text-h4-m transition-transform duration-300 ${open === i ? "rotate-45" : ""}`}>+</span>
              </button>
              <div
                className={`grid transition-[grid-template-rows] duration-500 ${open === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <p className="overflow-hidden pl-[52px] pr-10 text-body2-m leading-[1.6] text-black/60">
                  <span className="block pb-6">{f.a}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function PageCta({ line1 = "Ready to talk", line2 = "about your", line3 = "project?" }: { line1?: string; line2?: string; line3?: string }) {
  return <ClosingCta line1={line1} line2={line2} line3={line3} label="Contact us" />
}

function RelatedLinks({ links }: { links: { href: string; label: string; note: string }[] }) {
  return (
    <section className="mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32">
      <div className="border-t border-black/15 pt-16 md:pt-20">
        <Eyebrow>keep reading</Eyebrow>
        <ul className="mt-10 grid gap-0 border-t border-black/15 sm:grid-cols-3">
          {links.map((l) => (
            <li key={l.href} className="border-b border-black/15 sm:border-b-0 sm:border-r sm:last:border-r-0">
              <a href={l.href} className="group flex h-full flex-col justify-between gap-8 px-6 py-10 sm:px-8">
                <div>
                  <span className="kicker text-black/50">{l.note}</span>
                  <span className="mt-2 block text-h4-m leading-snug ">{l.label}</span>
                </div>
                <span className="text-h4-s transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------- /insights/casework-vs-millwork ---------- */
const VS_FAQ: FaqItem[] = [
  {
    q: "Is casework the same as cabinets?",
    a: "Close. Casework usually means built-in cabinets and storage for commercial or institutional spaces. Residential kitchen cabinets are related, but commercial casework is built to different specs and duty cycles.",
  },
  {
    q: "When do I need millwork instead of casework?",
    a: "When the design calls for feature walls, reception desks, expertly crafted trim, or anything that is not a standard cabinet box. Millwork covers the expertly crafted architectural pieces that define a space.",
  },
  {
    q: "Can one shop supply both?",
    a: "Yes. At AMC, AmeriCase handles commercial casework while American Millwork builds the expertly crafted architectural package. One plant in the Lehigh Valley, PA. One install team.",
  },
  {
    q: "Which should go on the bid?",
    a: "Often both. Specs may split casework and millwork into separate sections. We bid plastic laminate, veneer, solid wood and modular casework alongside expertly crafted millwork so the package stays coordinated.",
  },
]

export function CaseworkVsMillworkPage() {
  return (
    <>
      <section className="mx-auto max-w-[1750px] px-6 pt-32 md:px-10 md:pt-[160px]">
        <Eyebrow>insights</Eyebrow>
        <div className="mt-6 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h1 className="max-w-[900px] text-h1-s md:text-h1-m xl:text-h1-l leading-[0.95] tracking-[-0.04em] ">
            Casework vs Millwork
          </h1>
          <p className="max-w-[420px] text-body1-s leading-[1.6] text-black/70 md:text-right">
            A plain-language guide for architects, GCs and owners who need both on the same job.
          </p>
        </div>
        <div className="mt-14 aspect-[16/10] overflow-hidden md:aspect-auto md:h-[520px]">
          <LoopVideo name="loop08" label="Commercial casework and expertly crafted millwork fabricated by American Millwork & Cabinetry" className="size-full" />
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[35%_1fr]">
          <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            The short answer<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[01]</sup>
          </h2>
          <div className="max-w-[720px] space-y-6 text-body1-s leading-[1.7] text-black/80">
            <p>
              <strong className="font-medium text-black">Casework</strong> is the cabinets and storage. Boxes, drawers, shelves, nurse stations, classroom units, break-room banks. Often plastic laminate or veneer. Built to repeat cleanly across many rooms.
            </p>
            <p>
              <strong className="font-medium text-black">Millwork</strong> is the expertly crafted architectural woodwork. Wall paneling, reception desks, trim, feature walls, fixtures that do not come from a catalog. Premium grade when the space needs it.
            </p>
            <p>
              Most commercial projects need both. The casework keeps the building working. The millwork sets the look.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 md:px-10">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="border border-black/15 p-8 md:p-10">
            <Eyebrow>casework</Eyebrow>
            <h3 className="mt-4 text-h3-s md:text-h3-m leading-[1.15] tracking-[-0.02em] ">Built to repeat</h3>
            <ul className="mt-6 space-y-3 text-body2-s leading-[1.6] text-black/70">
              <li>Plastic laminate, veneer or solid wood</li>
              <li>Standard and modular runs</li>
              <li>Healthcare, education, industrial, office</li>
              <li>Bid-day pricing and iMOS detailing</li>
              <li>At AMC: AmeriCase™ division</li>
            </ul>
            <a href="/americase/" className="mt-8 inline-flex text-body2-s underline underline-offset-4 transition-colors hover:text-black/60">
              Commercial Casework / AmeriCase →
            </a>
          </div>
          <div className="border border-black/15 bg-dark-950 p-8 text-white md:p-10">
            <Eyebrow>millwork</Eyebrow>
            <h3 className="mt-4 text-h3-s md:text-h3-m leading-[1.15] tracking-[-0.02em] ">Built to the space</h3>
            <ul className="mt-6 space-y-3 text-body2-s leading-[1.6] text-white/70">
              <li>Expertly crafted panels, desks, trim and fixtures</li>
              <li>AWI Premium and Custom grades</li>
              <li>Lobbies, hospitality, institutional interiors</li>
              <li>Shop drawings, samples, field measure</li>
              <li>At AMC: American Millwork division</li>
            </ul>
            <a href="/services/architectural-millwork/" className="mt-8 inline-flex text-body2-s text-white underline underline-offset-4 transition-colors hover:text-white/70">
              Architectural Millwork →
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[35%_1fr]">
          <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            Why the split matters<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[02]</sup>
          </h2>
          <div className="max-w-[720px] space-y-6 text-body1-s leading-[1.7] text-black/80">
            <p>
              Specs often put casework and millwork in different sections. Estimators need clear scope. Fabrication runs on different machines and schedules. Install still has to land as one package.
            </p>
            <p>
              We keep both under one roof in the Lehigh Valley, PA. About 80,000 sq ft. AWI members with QCP certification for AMC, AMC Installers and AmeriCase. That keeps the grain, the finish and the punch list aligned.
            </p>
            <p>
              See real work in the{" "}
              <a href="/portfolio/casework/" className="underline underline-offset-4">
                casework portfolio
              </a>{" "}
              and{" "}
              <a href="/portfolio/millwork/" className="underline underline-offset-4">
                millwork portfolio
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <PageFaq items={VS_FAQ} n="03" />
      <RelatedLinks
        links={[
          { href: "/americase/", label: "Commercial Casework / AmeriCase", note: "Hub" },
          { href: "/services/architectural-millwork/", label: "Architectural Millwork", note: "PA & Mid-Atlantic" },
          { href: "/contact/", label: "Request a bid", note: "Contact" },
        ]}
      />
      <PageCta />
    </>
  )
}

/* ---------- /americase  (commercial casework hub) ---------- */
const CASE_FAQ: FaqItem[] = [
  {
    q: "What materials does AmeriCase offer?",
    a: "Plastic laminate, veneer and solid wood. Standard and modular casework for industrial, medical, education and commercial spaces.",
  },
  {
    q: "Can you help on bid day?",
    a: "Yes. Our estimators assist with bids on plastic laminate, veneer, solid wood and modular casework for any market we serve.",
  },
  {
    q: "How do you detail casework?",
    a: "From prototypes to submittals we use iMOS with current AutoCAD. Shop drawings and samples go out before production.",
  },
  {
    q: "Who installs the casework?",
    a: "AMC Installers LLC. Open, prevailing or union craftsmen as the project requires. Same team that builds it.",
  },
]

export function CommercialCaseworkPage() {
  return (
    <>
      <section className="mx-auto max-w-[1750px] px-6 pt-32 md:px-10 md:pt-[160px]">
        <a href="/services/" className="text-caption-m text-black/60 transition-colors hover:text-black">
          ← AmeriCase™ division
        </a>
        <div className="mt-6 md:flex md:items-start md:justify-between md:gap-12">
          <h1 className="max-w-[900px] text-h1-s md:max-w-[calc(100%-320px)] md:text-h1-m xl:text-h1-l leading-[0.95] tracking-[-0.04em] ">
            Commercial Casework
          </h1>
          <div className="mt-8 md:mt-0 md:w-[260px] md:shrink-0">
            <picture className="block">
              <source srcSet="/media/americase/logo.svg" type="image/svg+xml" />
              <img
                src="/media/americase/logo-600.png"
                srcSet="/media/americase/logo-600.png 600w, /media/americase/logo-1200.png 1200w"
                sizes="(min-width: 768px) 260px, 180px"
                width={1200}
                height={323}
                alt="AmeriCase"
                className="h-auto w-[180px] md:w-full"
              />
            </picture>
            <p className="mt-6 text-body1-s leading-[1.6] text-black/70">
              AmeriCase builds laminate, veneer and modular casework for bid-day buyers across healthcare, education and commercial work.
            </p>
          </div>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-black/15 pt-5 md:grid-cols-4">
          {[
            { label: "Division", value: "AmeriCase™" },
            { label: "Materials", value: "Laminate · Veneer · Solid wood" },
            { label: "Markets", value: "Medical · Education · Industrial" },
            { label: "Plant", value: "Lehigh Valley, PA · ~80k sq ft" },
          ].map((m) => (
            <div key={m.label}>
              <dt className="kicker text-black/50">{m.label}</dt>
              <dd className="mt-1 text-body2-m">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 aspect-[16/10] overflow-hidden md:aspect-auto md:h-[560px]">
          <LoopVideo name="loop08" label="Schelling panel saw and sheet retrieval system at AMC in the Lehigh Valley, PA" className="size-full" />
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[35%_1fr]">
          <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            Built for bid day<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[01]</sup>
          </h2>
          <div className="max-w-[720px] space-y-6 text-body1-s leading-[1.7] text-black/80">
            <p>
              AmeriCase is the commercial casework division of American Millwork &amp; Cabinetry. We work with architects, design teams and contractors to produce casegoods that hold up in real use.
            </p>
            <p>
              Our Lehigh Valley plant was the first architectural casework manufacturer to install a Schelling panel saw and retrieval system. That precision shows up in laminate runs, veneer packages and modular units alike.
            </p>
            <p>
              Need the difference between casework and millwork spelled out? Read the{" "}
              <a href="/insights/casework-vs-millwork/" className="underline underline-offset-4">
                casework vs millwork
              </a>{" "}
              guide.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 md:px-10">
        <Eyebrow>what we build</Eyebrow>
        <h2 className="mt-4 text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">Casework that ships on schedule</h2>
        <div className="mt-14 grid gap-x-3 gap-y-10 grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Plastic laminate", body: "Durable, cleanable finishes for high-traffic rooms.", photo: "phoenixville-photos-02" as const },
            { title: "Veneer casework", body: "Wood face when the spec calls for a warmer look.", img: `${asset}/40490.png` },
            { title: "Medical & education", body: "Nurse stations, labs, classrooms and support rooms.", photo: "lvhn-childrens-hospital-08" as const },
            { title: "Industrial & modular", body: "Heavy-duty storage and modular layouts.", photo: "washington-reception" as const },
          ].map((it) => (
            <div key={it.title}>
              <div className="aspect-[4/5] overflow-hidden">
                {"photo" in it && it.photo ? (
                  <PortfolioImage
                    id={it.photo}
                    alt={it.title}
                    sizes={CARD_SIZES}
                    pictureClassName="block size-full"
                    className="size-full object-cover"
                  />
                ) : (
                  <img src={it.img} alt={it.title} className="size-full object-cover" />
                )}
              </div>
              <h3 className="mt-4 text-h4-m leading-tight">{it.title}</h3>
              <p className="mt-2 text-body2-s leading-[1.6] text-black/60">{it.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[35%_1fr]">
          <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            How a package moves<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[02]</sup>
          </h2>
          <ol className="border-t border-black/15">
            {[
              { t: "Estimating", b: "Competitive numbers for plastic laminate, veneer, solid wood and modular casework. Value engineering: if you need help staying in budget, our estimators can suggest ways to keep the same look for less." },
              { t: "Engineering", b: "iMOS and AutoCAD from prototype through submittal package." },
              { t: "Fabrication", b: "Schelling sorting and cutting. UV-inhibiting topcoats. Bar-code labeled parts. Job splits: millwork, casework, and countertops can be built at the same time in separate, fully equipped departments, so larger jobs ship faster." },
              { t: "Install", b: "AMC Installers puts it in place and closes the punch list." },
            ].map((s, i) => (
              <li key={s.t} className="grid grid-cols-[80px_1fr] gap-6 border-b border-black/15 py-8 lg:grid-cols-[140px_200px_1fr]">
                <span className="kicker text-black/50">Step {i + 1}</span>
                <span className="kicker text-black/50 max-lg:hidden">{s.t}</span>
                <div>
                  <h3 className="text-h4-s lg:hidden">{s.t}</h3>
                  <p className="text-body1-s leading-[1.6] max-lg:mt-2 max-lg:text-black/70">{s.b}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-10 max-w-[720px] text-body2-s leading-[1.6] text-black/60">
          AWI and QCP certified. Family business founded in 2002 in the Lehigh Valley. Browse the{" "}
          <a href="/portfolio/casework/" className="underline underline-offset-4 text-black">
            casework portfolio
          </a>
          .
        </p>
      </section>

      <PageFaq items={CASE_FAQ} n="03" />
      <RelatedLinks
        links={[
          { href: "/insights/casework-vs-millwork/", label: "Casework vs Millwork", note: "Explainer" },
          { href: "/services/architectural-millwork/", label: "Architectural Millwork", note: "Expertly crafted woodwork" },
          { href: "/about/", label: "About AMC", note: "Lehigh Valley plant" },
        ]}
      />
      <PageCta line1="Need casework" line2="numbers for" line3="bid day?" />
    </>
  )
}

/* ---------- /services/architectural-millwork ---------- */
const MILL_FAQ: FaqItem[] = [
  {
    q: "Where is AMC based?",
    a: "Office and manufacturing in the Lehigh Valley, PA. We deliver across the Northeast corridor.",
  },
  {
    q: "Which markets do you cover?",
    a: "Pennsylvania, New Jersey, New York, Delaware and Maryland.",
  },
  {
    q: "What grades do you build to?",
    a: "AWI Premium and Custom. AMC, AMC Installers and AmeriCase are QCP-certified. Long-term AWI members in good standing.",
  },
  {
    q: "Do you install?",
    a: "Yes. AMC Installers LLC handles millwork, casework and fixtures with open, prevailing or union craftsmen.",
  },
]

function MillworkHowItWorks() {
  const s = SERVICE_DATA.find((item) => item.slug === "millwork")
  if (!s) return null
  const alt = s.stepsAlt ?? `${s.title} fabrication process`
  return (
    <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
          How it works
        </h2>
        <p className="max-w-[360px] text-body2-s leading-[1.6] text-black/60 md:text-right">
          One team from bid day to final punch list.
        </p>
      </div>
      <div className="mt-14 grid gap-10 lg:grid-cols-[1fr_40%]">
        <ol className="border-t border-black/15">
          {s.steps.map((st, i) => (
            <li key={st.title} className="grid grid-cols-[80px_1fr] gap-6 border-b border-black/15 py-8 lg:grid-cols-[140px_200px_1fr]">
              <span className="kicker text-black/50">Step {i + 1}</span>
              <span className="kicker text-black/50 max-lg:hidden">{st.title}</span>
              <div>
                <h3 className="text-h4-s lg:hidden">{st.title}</h3>
                <p className="text-body1-s leading-[1.6] max-lg:mt-2 max-lg:text-black/70">{st.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="aspect-[4/5] overflow-hidden max-lg:max-h-[520px] max-lg:w-full lg:aspect-auto">
          <picture className="block size-full">
            <source type="image/webp" srcSet={s.stepsWebpSrcSet} sizes={STEPS_IMG_SIZES} />
            <img
              src={s.stepsImg}
              srcSet={s.stepsSrcSet}
              sizes={STEPS_IMG_SIZES}
              alt={alt}
              className="size-full object-cover"
            />
          </picture>
        </div>
      </div>
    </section>
  )
}

export function ArchitecturalMillworkPage() {
  return (
    <>
      <section className="mx-auto max-w-[1750px] px-6 pt-32 md:px-10 md:pt-[160px]">
        <a href="/services/" className="text-caption-m text-black/60 transition-colors hover:text-black">
          ← Architectural woodwork
        </a>
        <div className="mt-6 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h1 className="max-w-[980px] text-h1-s md:text-h1-m xl:text-h1-l leading-[0.95] tracking-[-0.04em] ">
            Architectural Millwork
          </h1>
          <p className="max-w-[420px] text-body1-s leading-[1.6] text-black/70 md:text-right">
            Expertly crafted millwork engineered, built and installed from our Lehigh Valley, PA plant for projects across Pennsylvania and the Mid-Atlantic.
          </p>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-black/15 pt-5 md:grid-cols-4">
          {[
            { label: "Plant", value: "Lehigh Valley, PA" },
            { label: "Office", value: "Emmaus, PA" },
            { label: "Facility", value: "~80,000 sq ft" },
            { label: "Quality", value: "AWI · QCP certified" },
          ].map((m) => (
            <div key={m.label}>
              <dt className="kicker text-black/50">{m.label}</dt>
              <dd className="mt-1 text-body2-m">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 aspect-[16/10] overflow-hidden md:aspect-auto md:h-[560px]">
          <LoopVideo name="loop19" label="Architectural millwork fabricated at American Millwork & Cabinetry in the Lehigh Valley, PA" className="size-full" />
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid items-start gap-y-10 gap-x-8 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)] md:gap-x-14 lg:gap-x-20 xl:gap-x-24">
          <h2 className="min-w-0 text-balance text-h2-s leading-[1] tracking-[-0.03em] md:text-h2-m xl:text-h2-l">
            Built in Pennsylvania<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[01]</sup>
          </h2>
          <div className="max-w-[720px] space-y-6 text-body1-s leading-[1.7] text-black/80">
            <p>
              American Millwork &amp; Cabinetry is a family business shipping expertly crafted architectural millwork since 2003. The shop sits in the Lehigh Valley, five miles south of Allentown.
            </p>
            <p>
              Cabinets, tops, trim and panels move through dedicated zones at the same time. Complex packages stay coordinated. We take the details other shops pass on.
            </p>
            <p>
              Not sure if your scope is millwork or casework? Start with{" "}
              <a href="/insights/casework-vs-millwork/" className="underline underline-offset-4">
                casework vs millwork
              </a>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="bg-dark-950 text-white">
        <div className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
          <Eyebrow>service area</Eyebrow>
          <h2 className="mt-4 max-w-[800px] text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            Mid-Atlantic delivery from the Lehigh Valley
          </h2>
          <p className="mt-6 max-w-[560px] text-body1-s leading-[1.6] text-white/70">
            HQ and manufacturing in the Lehigh Valley, PA. Installed across the Northeast corridor.
          </p>
          <ul className="mt-14 grid grid-cols-2 gap-4 border-t border-white/20 pt-8 sm:grid-cols-3 lg:grid-cols-5">
            {["Pennsylvania", "New Jersey", "New York", "Delaware", "Maryland"].map((c) => (
              <li key={c} className="text-h4-m leading-tight">
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-10 text-body2-s text-white/60">
            See{" "}
            <a href="/" className="underline underline-offset-4 text-white">
              Our Locations
            </a>{" "}
            on the home page, or{" "}
            <a href="/about/" className="underline underline-offset-4 text-white">
              About
            </a>{" "}
            for the plant story.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <Eyebrow>what we build</Eyebrow>
        <h2 className="mt-4 text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">From lobby walls to reception desks</h2>
        <div className="mt-14 grid gap-x-3 gap-y-10 grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Wall paneling", photo: "washington-interior" as const, body: "Feature walls with continuous grain matching." },
            { title: "Reception desks", photo: "lvhn-childrens-hospital-03" as const, body: "First-impression pieces built to the drawings." },
            { title: "Trim & moldings", img: `${asset}/fireplace-trim.jpg`, body: "Finish details that close the room." },
            { title: "Architectural fixtures", img: `${asset}/6f79e.png`, body: "Shared-space millwork for hospitality and institutions." },
          ].map((it) => (
            <div key={it.title}>
              <div className="aspect-[4/5] overflow-hidden">
                {"photo" in it && it.photo ? (
                  <PortfolioImage
                    id={it.photo}
                    alt={it.title}
                    sizes={CARD_SIZES}
                    pictureClassName="block size-full"
                    className="size-full object-cover"
                  />
                ) : (
                  <img src={it.img} alt={it.title} className="size-full object-cover" />
                )}
              </div>
              <h3 className="mt-4 text-h4-m leading-tight">{it.title}</h3>
              <p className="mt-2 text-body2-s leading-[1.6] text-black/60">{it.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-12 max-w-[720px] text-body2-s leading-[1.6] text-black/60">
          Explore the{" "}
          <a href="/portfolio/millwork/" className="underline underline-offset-4 text-black">
            millwork portfolio
          </a>
          . For commercial cabinets and storage, see{" "}
          <a href="/americase/" className="underline underline-offset-4 text-black">
            AmeriCase commercial casework
          </a>
          .
        </p>
      </section>

      <MillworkHowItWorks />
      <PageFaq items={MILL_FAQ} n="03" />
      <RelatedLinks
        links={[
          { href: "/insights/casework-vs-millwork/", label: "Casework vs Millwork", note: "Explainer" },
          { href: "/americase/", label: "Commercial Casework", note: "AmeriCase" },
          { href: "/contact/", label: "Visit the shop", note: "840 Broad St, Emmaus" },
        ]}
      />
      <ClosingCta lines={TAGLINE_LINES.C} />
    </>
  )
}
