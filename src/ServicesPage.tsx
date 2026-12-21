import { LoopVideo } from "./LoopVideo"
import { useEffect, useRef, useState } from "react"
import { Eyebrow } from "./App"
import { ClosingCta, TAGLINE_LINES } from "./ClosingCta"
import { PortfolioImage } from "./PortfolioImage"
import type { PortfolioPhotoId } from "./portfolio-photos"
import { acousticalPhoto, CARD_SIZES_3, HERO_SIZES, serviceHero } from "./photos"
import { getPathname, resolveRoute } from "./routes"

const asset = "/media"

type Item = {
  label?: string
  title: string
  img: string
  photo?: PortfolioPhotoId
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  body?: string
}
type Step = { title: string; body: string }
export type Service = {
  slug: string
  /** When set, overview links here and no /services/<slug> detail page is served. */
  hubHref?: string
  title: string
  kicker: string
  intro: string
  hero: string
  heroSrcSet?: string
  heroWidth?: number
  heroHeight?: number
  heroVideo?: string
  heroVideoLabel?: string
  overview: string
  overviewImg: string
  overviewPhoto?: PortfolioPhotoId
  overviewVideo?: string
  overviewVideoLabel?: string
  meta: { label: string; value: string }[]
  tags: string[]
  items: Item[]
  steps: Step[]
  stepsTitle?: string
  stepsAside?: string
  stepsImg: string
  stepsPhoto?: PortfolioPhotoId
  stepsSrcSet?: string
  stepsWebpSrcSet?: string
  stepsAlt?: string
  deliverables: { title: string; body: string }[]
  deliverablesImg: string
  deliverablesPhoto?: PortfolioPhotoId
}

const acousticalHero = serviceHero("acoustical")
const acoustic = (name: string) => {
  const photo = acousticalPhoto(name)
  return { img: photo.src, srcSet: photo.srcSet, sizes: CARD_SIZES_3, width: photo.width, height: photo.height }
}

const STEPS_DEFAULT: Step[] = [
  {
    title: "Estimating",
    body: "We detail the scope of work and work closely with you to finalize comprehensive, competitive pricing for bid day. Value engineering: if you need help staying in budget, our estimators can suggest ways to keep the same look for less.",
  },
  {
    title: "Engineering & submittals",
    body: "Our process and submittal engineers produce shop drawings and samples for approval using the latest software.",
  },
  {
    title: "Fabrication",
    body: "Built in-house in the Lehigh Valley, PA with CNC machining, bar-code labeling and Lean Manufacturing practices. Job splits: millwork, casework, and countertops can be built at the same time in separate, fully equipped departments, so larger jobs ship faster.",
  },
  {
    title: "Installation",
    body: "AMC Installers LLC installs with highly skilled craftsmen: open, prevailing or union, as the project requires.",
  },
]

export const SERVICE_DATA: Service[] = [
  {
    slug: "millwork",
    hubHref: "/services/architectural-millwork/",
    title: "Architectural Millwork",
    kicker: "Architectural woodwork",
    intro: "Expertly crafted architectural millwork engineered, built and installed by one team, from lobby walls to reception desks.",
    hero: `${asset}/02cb0.png`,
    overview:
      "Expertly crafted architectural millwork for lobbies, reception desks, wall paneling, trim and fixtures. Cabinets, tops, trim and panels move through dedicated parts of the shop at the same time, so complex packages stay coordinated. We take on the work other shops pass on: the off-the-wall details architects sketch when the standard box will not do.",
    overviewImg: `${asset}/cat-millwork.png`,
    meta: [
      { label: "Markets", value: "Commercial · Institutional" },
      { label: "Grade", value: "AWI Premium · Custom" },
      { label: "Lead time", value: "Just-in-time after field measure" },
      { label: "Region", value: "PA · NY · NJ" },
    ],
    tags: ["Commercial · Hospitality", "Premium grade"],
    items: [
      { label: "Feature walls", title: "Wall Paneling", img: `${asset}/portfolio/washington-interior-3840.jpg`, photo: "washington-interior", sizes: CARD_SIZES_3 },
      { label: "First impressions", title: "Reception Desks", img: `${asset}/portfolio/lvhn-childrens-hospital-03-1920.jpg`, photo: "lvhn-childrens-hospital-03", sizes: CARD_SIZES_3 },
      { label: "Finish details", title: "Trim & Moldings", img: `${asset}/fireplace-trim.jpg`, width: 1152, height: 864 },
      { label: "Shared spaces", title: "Architectural Fixtures", img: `${asset}/6f79e.png` },
    ],
    steps: STEPS_DEFAULT,
    stepsImg: `${asset}/factory/operator-at-the-machine-2560.jpg`,
    stepsSrcSet: `${asset}/factory/operator-at-the-machine-640.jpg 640w, ${asset}/factory/operator-at-the-machine-1280.jpg 1280w, ${asset}/factory/operator-at-the-machine-1920.jpg 1920w, ${asset}/factory/operator-at-the-machine-2560.jpg 2560w`,
    stepsWebpSrcSet: `${asset}/factory/operator-at-the-machine-640.webp 640w, ${asset}/factory/operator-at-the-machine-1280.webp 1280w, ${asset}/factory/operator-at-the-machine-1920.webp 1920w, ${asset}/factory/operator-at-the-machine-2560.webp 2560w`,
    stepsAlt: "An AMC operator feeding a wood rail through a machine",
    deliverables: [
      { title: "Shop drawings", body: "Detailed submittals in packets so architects can review details early, not after 150 pages land at once." },
      { title: "Finish samples", body: "Laminate, veneer, stain and sheen samples matched to the spec before production starts." },
      { title: "Fabricated millwork", body: "Cabinets, tops, trim and panels built in dedicated shop zones, labeled and ready for install." },
      { title: "Installed & punched", body: "AMC Installers puts it in place and closes the punch list with the same team that built it." },
    ],
    deliverablesImg: `${asset}/portfolio/ave-blue-bell-3840.jpg`,
    deliverablesPhoto: "ave-blue-bell",
  },
  {
    slug: "casework",
    hubHref: "/americase/",
    title: "Commercial Casework",
    kicker: "AmeriCase™ division",
    intro: "Standard and modular casework for virtually any application, in plastic laminate, veneer or solid wood.",
    hero: `${asset}/6dc05.png`,
    overview:
      "AmeriCase, a division of American Millwork & Cabinetry, works in unison with architects, design professionals and contractors to produce quality casegoods. Our plant has a full complement of state-of-the-art woodworking machines, and was the first architectural casework manufacturer to install a Schelling panel saw and retrieval system.",
    overviewImg: `${asset}/cat-casework.png`,
    meta: [
      { label: "Markets", value: "Industrial · Medical · Education" },
      { label: "Materials", value: "Laminate · Veneer · Solid wood" },
      { label: "Lead time", value: "Coordinated to project schedule" },
      { label: "Region", value: "PA · NY · NJ" },
    ],
    tags: ["Industrial · Medical", "Standard · Modular"],
    items: [
      { label: "Heavy duty", title: "Industrial", img: `${asset}/portfolio/washington-reception-3840.jpg`, photo: "washington-reception", sizes: CARD_SIZES_3 },
      { label: "Healthcare", title: "Medical", img: `${asset}/portfolio/lvhn-childrens-hospital-08-1920.jpg`, photo: "lvhn-childrens-hospital-08", sizes: CARD_SIZES_3 },
      { label: "Durable finish", title: "Plastic Laminate", img: `${asset}/portfolio/phoenixville-photos-02-1024.jpg`, photo: "phoenixville-photos-02", sizes: CARD_SIZES_3 },
      { label: "Made to fit", title: "Made-to-Fit", img: `${asset}/40490.png` },
    ],
    steps: [
      {
        title: "Experienced estimators",
        body: "We assist you in submitting bids on plastic laminate, veneer, solid wood and modular casework for any market. Value engineering: if you need help staying in budget, our estimators can suggest ways to keep the same look for less.",
      },
      {
        title: "Qualified engineers",
        body: "From prototypes to submittals, we use iMOS with the latest versions of AutoCAD to detail your casework.",
      },
      {
        title: "Cutting-edge fabrication",
        body: "Schelling sorting and cutting technology brings precision and efficiency, on time and on budget.",
      },
      {
        title: "Finishing & install",
        body: "Any color, finish or stain with UV-inhibiting topcoats, installed by the same team that built it.",
      },
    ],
    stepsImg: `${asset}/factory/2777aef6_image.png`,
    deliverables: [
      { title: "Bid-day pricing", body: "Comprehensive, competitive numbers for presentation on bid day." },
      { title: "Submittal package", body: "Shop drawings and samples prepared by our engineering team." },
      { title: "Specialty finishes", body: "Color-matched stains and top coats formulated with UV inhibitors." },
      { title: "Complete install", body: "Installed with the same attention to detail as our fabrication." },
    ],
    deliverablesImg: `${asset}/factory/bc70d6ea_image.png`,
  },
  {
    slug: "acoustical",
    title: "Acoustical",
    kicker: "AMC Acoustical",
    intro: "Let's keep things quiet. High-performance sound absorption panels that capture and reduce reverberation in any space.",
    hero: acousticalHero.src,
    heroSrcSet: acousticalHero.srcSet,
    heroWidth: acousticalHero.width,
    heroHeight: acousticalHero.height,
    overview:
      "Let's face it: we can all use less noise and distraction in our lives. AMC Acoustical's High Performance Sound Absorption Panels capture and reduce sound reverberation, creating quieter, less distracting work and office spaces, common areas, restaurants, libraries, lecture halls, auditoriums, theaters, studios and concert halls, while meeting or exceeding all NRC or SAA requirements for your project.",
    overviewImg: `${asset}/2c527.png`,
    meta: [
      { label: "Spaces", value: "Office · Education · Hospitality" },
      { label: "Systems", value: "Ceiling · Wall · Baffles" },
      { label: "Performance", value: "Meets or exceeds NRC / SAA" },
      { label: "Region", value: "PA · NY · NJ" },
    ],
    tags: ["Ceiling · Wall systems", "NRC · SAA compliant"],
    items: [
      {
        title: "Wood Veneer & P-Lam",
        ...acoustic("wood-veneer"),
        body: "High performance acoustic ceiling and wall panel systems using MDF or FRP cores, in a wide range of wood species and finishes.",
      },
      {
        title: "Fabric Ceiling & Wall",
        ...acoustic("fabric"),
        body: "Fabric panels matched to any specified fabric, offering high performance sound absorption and a softer look.",
      },
      {
        title: "Linear Wood Ceiling & Wall Systems",
        ...acoustic("linear"),
        body: "Expertly crafted linear systems that add design and texture to ceilings and walls with superior sound absorption.",
      },
      {
        title: "Panelized Acoustical Panels",
        ...acoustic("panelized"),
        body: "Standard-size panels that fit your existing ceiling grid for easier installation and less down time.",
      },
      {
        title: "Coffered Acoustic Panels",
        ...acoustic("coffered"),
        body: "Texture and detail that reduce reverberation; retrofit existing coffers or design an architectural ceiling.",
      },
      { title: "Reflective Ceiling Panels", ...acoustic("reflective"), body: "Reflective panels that direct sound to your audience." },
      { title: "Ceiling Sound Baffles", ...acoustic("baffles"), body: "Ceiling baffles and blades that absorb reverberation." },
      { title: "Diffusers & Ceiling Clouds", ...acoustic("clouds"), body: "Diffusers and clouds that manage background noise." },
      { title: "Design Solutions", ...acoustic("custom"), body: "Bring us your design and we'll engineer, fabricate and install it." },
    ],
    steps: [
      { title: "Acoustical consulting", body: "Our experts provide personalized consultations to assess your space and recommend the best acoustical solutions." },
      { title: "Design & engineering", body: "We design acoustical solutions that blend seamlessly with your interior while optimizing auditory comfort." },
      { title: "Installation", body: "Our skilled team ensures precise and efficient installation of acoustical panels, ceilings and other elements." },
      { title: "Maintenance & repair", body: "Ongoing maintenance and repair services keep your acoustical systems in top condition." },
      { title: "Design solutions", body: "From tailored acoustical panels to unique soundproofing projects, we cater to your specific requirements." },
    ],
    stepsTitle: "Our services",
    stepsAside: "From the first consultation to long-term care.",
    stepsImg: `${asset}/portfolio/pa-archives-06-2400.jpg`,
    stepsPhoto: "pa-archives-06",
    stepsAlt: "Perforated wood acoustic ceiling at the Pennsylvania State Archives",
    deliverables: [
      { title: "NRC / SAA compliance", body: "Products that meet or exceed the acoustic requirements of your project." },
      { title: "Wood & fabric finishes", body: "A wide range of wood species, fabrics and finishes to create your own unique space." },
      { title: "LEED guidance", body: "In-house LEED accredited experts guide your project to completion with a Green Advantage." },
      { title: "FSC® certified", body: "Ask us about the availability of FSC® certified products." },
    ],
    deliverablesImg: `${asset}/portfolio/ave-blue-bell-3840.jpg`,
    deliverablesPhoto: "ave-blue-bell",
  },
  {
    slug: "surfaces",
    title: "Countertops",
    kicker: "American Surfaces",
    intro: "Solid surface countertops, including Corian, for kitchens, baths, offices and healthcare spaces.",
    hero: `${asset}/surfaces/kitchen-counter-944.jpg`,
    heroSrcSet: `${asset}/surfaces/kitchen-counter-640.jpg 640w, ${asset}/surfaces/kitchen-counter-944.jpg 944w`,
    heroVideo: "loop24",
    heroVideoLabel: "CNC router in the American Surfaces shop at AMC in the Lehigh Valley, PA",
    heroWidth: 944,
    heroHeight: 910,
    overview:
      "American Surfaces fabricates and installs solid surface countertops. Corian is a common choice for kitchen and bath counters because it is non-porous, easy to clean, and available in a wide range of colors and patterns.",
    overviewImg: `${asset}/surfaces/kitchen-bar-816.jpg`,
    overviewVideo: "loop02",
    overviewVideoLabel: "An AMC installer wiping a solid surface countertop",
    meta: [
      { label: "Work", value: "Countertops" },
      { label: "Material", value: "Solid surface · Corian" },
      { label: "Lead time", value: "Coordinated to project schedule" },
      { label: "Region", value: "PA · NJ · NY · DE · MD" },
    ],
    tags: ["Countertops", "Solid surface · Corian"],
    items: [
      {
        title: "Kitchen countertops",
        img: `${asset}/surfaces/kitchen-counter-944.jpg`,
        srcSet: `${asset}/surfaces/kitchen-counter-640.jpg 640w, ${asset}/surfaces/kitchen-counter-944.jpg 944w`,
        sizes: CARD_SIZES_3,
        width: 944,
        height: 910,
        body: "Kitchen counters, islands and two-level bars in solid surface, including Corian.",
      },
      {
        title: "Bath counters",
        img: `${asset}/surfaces/bath-counters-1122.jpg`,
        srcSet: `${asset}/surfaces/bath-counters-640.jpg 640w, ${asset}/surfaces/bath-counters-1122.jpg 1122w`,
        sizes: CARD_SIZES_3,
        width: 1122,
        height: 1122,
        body: "Bath and commercial restroom counters, including integrated sinks.",
      },
      {
        title: "Office counters",
        img: `${asset}/surfaces/office-counter-1000.jpg`,
        srcSet: `${asset}/surfaces/office-counter-640.jpg 640w, ${asset}/surfaces/office-counter-1000.jpg 1000w`,
        sizes: CARD_SIZES_3,
        width: 1000,
        height: 670,
        body: "Snack bars, lunch counters and work surfaces for offices and commercial buildings.",
      },
      {
        title: "Healthcare counters",
        img: `${asset}/surfaces/medical-counter-880.jpg`,
        srcSet: `${asset}/surfaces/medical-counter-640.jpg 640w, ${asset}/surfaces/medical-counter-880.jpg 880w`,
        sizes: CARD_SIZES_3,
        width: 880,
        height: 580,
        body: "Solid surface counters for medical and healthcare spaces, where a non-porous surface is easy to sanitize.",
      },
    ],
    steps: [
      { title: "Clean up spills", body: "Solid surface countertops are non-porous and resist stains, but cleaning spills promptly prevents damage or discoloration." },
      { title: "Use a gentle cleaner", body: "Avoid abrasive or acidic cleaners. Use mild dish soap and water or a cleaner designed for solid surface countertops." },
      { title: "Cutting boards & trivets", body: "Protect the counter from sharp objects and hot pots and pans with cutting boards and trivets." },
      { title: "Avoid heavy impacts", body: "Solid surface countertops can crack or chip under heavy objects, so take care when placing or moving heavy items." },
      { title: "Professional maintenance", body: "A periodic professional cleaning can repair damage, remove stains and restore the original finish." },
    ],
    stepsTitle: "Care & maintenance",
    stepsAside: "Care notes from American Surfaces for solid surface countertops.",
    stepsImg: `${asset}/surfaces/office-counter-1000.jpg`,
    deliverables: [
      { title: "Non-porous", body: "Hygienic countertops that resist stains and are easy to sanitize." },
      { title: "Seamless", body: "Joints disappear for continuous countertops and integrated sinks." },
      { title: "Repairable", body: "Damage and stains can be professionally restored." },
      { title: "Corian and solid surface", body: "Fabricated in the colors and patterns the project specifies." },
    ],
    deliverablesImg: `${asset}/surfaces/bath-counters-1122.jpg`,
  },
]

const HOW_A_JOB_MOVES = [
  {
    title: "Shop split",
    body: "Cabinets, tops, trim and wall panels each run in their own part of the shop at the same time. Your package is built in parallel, not in a single line.",
  },
  {
    title: "Just-in-time field dimensions",
    body: "We catch field measures three to four weeks before manufacturing. Millwork needs accurate dimensions. We do not build to a guess.",
  },
  {
    title: "Scoped handoff",
    body: "When a job goes active, the estimator hands it off with GM, VP of Operations, the lead engineer and the submittal engineer in the room. Scope is detailed room by room.",
  },
  {
    title: "Submittals in packets",
    body: "We feed drawings and samples in phases so architects and designers can confirm details early, then clean up changes before the whole set is drawn.",
  },
]

const SERVICE_QUOTES = [
  {
    quote: "I want what nobody else wants to do. I want the crazy off the wall, and everybody looks at and goes, it can't be done.",
    name: "Kyle Morgan",
    role: "Architectural Millwork Engineer",
  },
  {
    quote: "To price something that's never been built before is a lot of team effort.",
    name: "Chad Everett",
    role: "Estimator",
  },
  {
    quote: "Everything we build is expertly crafted. We get to build things that have never been built before.",
    name: "Meredith Pigeon",
    role: "VP of Operations",
  },
  {
    quote: "We're like brothers here. Everybody gets along.",
    name: "Angel",
    role: "Machine Operator",
  },
]

const CAPABILITIES = [
  {
    title: "Experienced estimators",
    body: "We assist you in submitting bids on complex architectural millwork, plastic laminate casework or store fixtures for any market.",
  },
  {
    title: "Engineering department",
    body: "Process and submittal engineers supported by the latest software, with labeling and bar-code scanning for quality and reliability.",
  },
  {
    title: "Lean manufacturing",
    body: "American Millwork and AmeriCase™ use Lean Manufacturing practices to meet our continuous improvement goals.",
  },
  {
    title: "AMC Installers LLC",
    body: "Our installation company installs millwork, casework and fixtures using open, prevailing or union craftsmen.",
  },
  {
    title: "LEED accredited",
    body: "In-house experts can guide your project to successful completion with a Green Advantage.",
  },
]

const FAQ = [
  { q: "Which regions do you serve?", a: "Our customer base covers Pennsylvania, New Jersey, New York, Delaware and Maryland." },
  { q: "Do you handle installation?", a: "Yes. AMC Installers LLC installs everything we manufacture, with open, prevailing or union crews." },
  {
    q: "Can you work from our architect's drawings?",
    a: "Yes. We read plans and specs for what the drawings show and for what experience says the space needs. Our job is to translate incomplete details into product that matches the architect's intent.",
  },
  {
    q: "What is a typical lead time?",
    a: "We work just in time. Field dimensions usually come in three to four weeks before manufacturing. Millwork needs accurate field measure before we build.",
  },
  {
    q: "Do you offer specialty finishes?",
    a: "Yes. Stains, sheens, laminates and veneers are sampled in submittals. Solid surface countertops, including Corian, are fabricated by American Surfaces when the project calls for them.",
  },
]

const ACOUSTIC_FAQ = FAQ.map((item) =>
  item.q === "Do you offer specialty finishes?"
    ? {
        q: item.q,
        a: "Yes. Wood veneer and plastic laminate panels are available in a range of wood species and finishes. Fabric ceiling and wall panels can be matched to a specified fabric. Linear wood, coffered ceilings, and other tailored designs are engineered and fabricated for the space.",
      }
    : item,
)

/* Staggered clip-reveal shared with the homepage services list. */
export function useRowReveal(count: number) {
  const rows = useRef<(HTMLElement | null)[]>([])
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const current: number[] = Array.from({ length: count }, () => (reduce ? 1 : 0))
    let raf = 0
    const ease = (t: number) => 1 - Math.pow(1 - t, 3)
    const tick = () => {
      const vh = window.innerHeight
      let moving = false
      rows.current.forEach((row, i) => {
        if (!row) return
        const top = row.getBoundingClientRect().top
        const target = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.98 - top) / (vh * 0.58)))
        const next = current[i] + (target - current[i]) * 0.09
        current[i] = Math.abs(target - next) < 0.001 ? target : next
        if (current[i] !== target) moving = true
        const p = ease(current[i])
        row.style.setProperty("--clip", `${(1 - p) * 82}%`)
        row.style.setProperty("--scale", `${1.12 - p * 0.12}`)
        row.style.setProperty("--fade", `${0.15 + p * 0.85}`)
        row.style.setProperty("--shift", `${(1 - p) * 24}px`)
      })
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    tick()
    window.addEventListener("scroll", kick, { passive: true })
    window.addEventListener("resize", kick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", kick)
      window.removeEventListener("resize", kick)
    }
  }, [count])
  return (i: number) => (el: HTMLElement | null) => {
    rows.current[i] = el
  }
}

const reveal = {
  text: { opacity: "var(--fade, 1)", transform: "translateY(var(--shift, 0px))" },
  clip: { clipPath: "inset(0 var(--clip, 0%) 0 0)" },
  img: { transform: "scale(var(--scale, 1))", transformOrigin: "left center" },
} as const

function SectionHead({ title, n, aside }: { title: string; n: string; aside?: string }) {
  return (
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
        {title}
        <sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[{n}]</sup>
      </h2>
      {aside && <p className="max-w-[360px] text-body2-s leading-[1.6] text-black/60 md:text-right">{aside}</p>}
    </div>
  )
}

function ItemCard({ item, compact = false }: { item: Item; compact?: boolean }) {
  if (compact) item = { title: item.title, img: item.img, photo: item.photo, sizes: item.sizes }
  return (
    <figure className="group">
      <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
        {item.photo ? (
          <PortfolioImage
            id={item.photo}
            alt={item.title}
            sizes={item.sizes ?? CARD_SIZES_3}
            pictureClassName="block size-full"
            className="size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
          />
        ) : (
          <img
            src={item.img}
            srcSet={item.srcSet}
            sizes={item.sizes}
            width={item.width}
            height={item.height}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
          />
        )}
      </div>
      <figcaption className="mt-3">
        {item.label && <span className="kicker block text-black/50">{item.label}</span>}
        <span className="mt-1 block text-h4-s leading-tight">{item.title}</span>
        {item.body && <span className="mt-2 block max-w-[420px] text-body2-s text-black/60">{item.body}</span>}
      </figcaption>
    </figure>
  )
}

function Faq({ n = "04", items = FAQ }: { n?: string; items?: { q: string; a: string }[] }) {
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

/* ---------- Overview: #/services ---------- */
export function ServicesOverview() {
  const ref = useRowReveal(SERVICE_DATA.length)
  return (
    <>
      <section className="mx-auto max-w-[1750px] px-6 pt-32 md:px-10 md:pt-[160px]">
        <Eyebrow>What we do</Eyebrow>
        <div className="mt-6 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h1 className="text-h1-s md:text-h1-m xl:text-h1-l leading-[0.95] tracking-[-0.04em] ">
            One Source.
            <br />
            Every Detail.
          </h1>
          <p className="max-w-[420px] text-body1-s leading-[1.6] text-black/70 md:text-right">
            Millwork, casework, acoustical and surfaces, estimated, engineered, built and installed by one team in
            the Lehigh Valley, PA. Founded in 2002.
          </p>
        </div>
        <div className="mt-14 grid gap-3 md:grid-cols-[1.6fr_1fr]">
          <div className="aspect-[16/10] overflow-hidden md:aspect-auto md:h-[560px]">
            <LoopVideo name="loop14" label="AMC shop floor" className="size-full" />
          </div>
          <div className="aspect-[4/3] overflow-hidden md:aspect-auto md:h-[560px]">
            <LoopVideo name="loop16" label="AMC craftsman" className="size-full" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <SectionHead
          title="Our services"
          n="01"
          aside="From estimating to final installation, every service is delivered in-house so quality never changes hands."
        />
        <div className="mt-16 space-y-24 md:space-y-32">
          {SERVICE_DATA.map((s, i) => (
            <article key={s.slug} ref={ref(i)}>
              <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end" style={reveal.text}>
                <div>
                  <span className="kicker text-black/50">
                    [{String(i + 1).padStart(2, "0")}]
                  </span>
                  <h3 className="mt-2 text-h2-s xl:text-h2-m leading-[1.05] tracking-[-0.02em] ">{s.title}</h3>
                  <p className="mt-4 max-w-[480px] text-body2-m leading-[1.6] text-black/60">{s.intro}</p>
                </div>
                <div className="flex flex-col gap-4 sm:max-w-[400px] lg:w-[340px]">
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[12px] font-normal normal-case leading-snug tracking-normal text-black/70">
                    {s.tags.map((t) => (
                      <li key={t} className="flex items-center gap-2">
                        <span className="size-1 rounded-full bg-black" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={s.hubHref ?? `/services/${s.slug}/`}
                    className="flex items-center justify-center gap-2 bg-black py-3 text-caption-s uppercase tracking-wide text-white transition-colors hover:bg-black/80"
                  >
                    View {s.title} <span aria-hidden>↗</span>
                  </a>
                </div>
              </div>
              <div className="mt-8 overflow-hidden" style={reveal.clip}>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4" style={reveal.img}>
                  {s.items.slice(0, 4).map((it) => (
                    <ItemCard key={it.title} item={it} compact />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32">
        <SectionHead
          title="How a job moves"
          n="02"
          aside="A short look at how work flows from award to submittal, for GCs and architects who need the handoffs clear."
        />
        <ol className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_A_JOB_MOVES.map((step, i) => (
            <li key={step.title} className="border-t border-black/20 pt-6">
              <span className="kicker text-black/50">Step {String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-4 text-h4-m leading-[1.25]">{step.title}</h3>
              <p className="mt-3 text-body2-s leading-[1.6] text-black/60">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-black text-white">
        <div className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
              Our process<sup className="ml-2 align-super text-caption-s tracking-normal text-white/50">[03]</sup>
            </h2>
            <p className="max-w-[360px] text-body2-s leading-[1.6] text-white/60 md:text-right">
              The capabilities behind every AMC project.
            </p>
          </div>
          <div className="mt-16 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
            {CAPABILITIES.map((c, i) => (
              <div key={c.title} className="border-l border-white/25 pl-5">
                <span className="kicker text-white/50">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-h4-m leading-[1.25]">{c.title}</h3>
                <p className="mt-4 text-body2-s leading-[1.6] text-white/65">{c.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-20 grid gap-x-8 gap-y-10 border-t border-white/15 pt-16 md:grid-cols-2 lg:grid-cols-4">
            {SERVICE_QUOTES.map((q) => (
              <blockquote key={q.name}>
                <p className="text-body2-s leading-[1.6] text-white/80">&ldquo;{q.quote}&rdquo;</p>
                <footer className="kicker mt-4 text-white/45">
                  {q.name} · {q.role}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <Faq />
      <ClosingCta lines={TAGLINE_LINES.B} />
    </>
  )
}

/* ---------- Detail: #/services/<slug> ---------- */
/** Steps photo. About 40% of the content column on large screens, capped near 680px. */
export const STEPS_IMG_SIZES = "(min-width: 1800px) 680px, (min-width: 1024px) 40vw, calc(100vw - 3rem)"

export function ServiceDetail() {
  const slug = resolveRoute(getPathname()).slug
  const detailServices = SERVICE_DATA.filter((x) => !x.hubHref)
  const s = detailServices.find((x) => x.slug === slug) ?? detailServices[0]
  const idx = detailServices.indexOf(s)
  const next = detailServices[(idx + 1) % detailServices.length]
  const ref = useRowReveal(1)
  return (
    <>
      <section className="mx-auto max-w-[1750px] px-6 pt-32 md:px-10 md:pt-[160px]">
        <a
          href={s.slug === "acoustical" ? "/divisions/amc-acoustical/" : "/services/"}
          className="text-caption-m text-black/60 transition-colors hover:text-black"
        >
          ← {s.slug === "acoustical" ? "AMC Acoustical" : "Services"}
        </a>
        <div className="mt-6 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <h1 className="text-h1-s md:text-h1-m xl:text-h1-l leading-[0.95] tracking-[-0.04em] ">{s.title}</h1>
          <p className="max-w-[420px] text-body1-s leading-[1.6] text-black/70 md:text-right">{s.intro}</p>
        </div>
        <dl className="mt-14 grid grid-cols-2 gap-6 border-t border-black/15 pt-5 md:grid-cols-4">
          {s.meta.map((m) => (
            <div key={m.label}>
              <dt className="kicker text-black/50">{m.label}</dt>
              <dd className="mt-1 text-body2-m">{m.value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 aspect-[16/10] overflow-hidden md:aspect-auto md:h-[620px]">
          {s.heroVideo ? (
            <LoopVideo name={s.heroVideo} label={s.heroVideoLabel ?? s.title} className="size-full" />
          ) : (
            <img
              src={s.hero}
              srcSet={s.heroSrcSet}
              sizes={HERO_SIZES}
              width={s.heroWidth}
              height={s.heroHeight}
              alt={s.title}
              className="size-full object-cover"
            />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-10 md:grid-cols-[35%_1fr]">
          <h2 className="text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">
            Overview<sup className="ml-2 align-super text-caption-s tracking-normal text-black/50">[01]</sup>
          </h2>
          <p className="max-w-[720px] text-h3-s xl:text-h3-m leading-[1.45] tracking-[-0.01em] ">{s.overview}</p>
        </div>
        <div ref={ref(0)} className="mt-16 aspect-[16/9] overflow-hidden md:aspect-auto md:h-[680px]" style={reveal.clip}>
          {s.overviewVideo ? (
            <LoopVideo name={s.overviewVideo} label={s.overviewVideoLabel ?? `${s.title} overview`} className="size-full" />
          ) : s.overviewPhoto ? (
            <PortfolioImage
              id={s.overviewPhoto}
              alt={`${s.title} overview`}
              sizes={HERO_SIZES}
              pictureClassName="block size-full"
              className="size-full object-cover"
              style={reveal.img}
            />
          ) : (
            <img src={s.overviewImg} alt={`${s.title} overview`} className="size-full object-cover" style={reveal.img} />
          )}
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 md:px-10">
        <SectionHead title="What we build" n="02" aside={`The core ${s.title.toLowerCase()} products we engineer and fabricate in-house.`} />
        <div
          className={`mt-14 grid gap-x-3 gap-y-10 ${
            s.items.length % 3 === 0 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 lg:grid-cols-4"
          }`}
        >
          {s.items.map((it) => (
            <ItemCard key={it.title} item={it} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <SectionHead title={s.stepsTitle ?? "How it works"} n="03" aside={s.stepsAside ?? "One team from bid day to final punch list."} />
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
            {s.stepsPhoto ? (
              <PortfolioImage
                id={s.stepsPhoto}
                alt={s.stepsAlt ?? `${s.title} fabrication process`}
                sizes={STEPS_IMG_SIZES}
                pictureClassName="block size-full"
                className="size-full object-cover"
              />
            ) : s.stepsWebpSrcSet ? (
              <picture className="block size-full">
                <source type="image/webp" srcSet={s.stepsWebpSrcSet} sizes={STEPS_IMG_SIZES} />
                <img
                  src={s.stepsImg}
                  srcSet={s.stepsSrcSet}
                  sizes={STEPS_IMG_SIZES}
                  alt={s.stepsAlt ?? `${s.title} fabrication process`}
                  className="size-full object-cover"
                />
              </picture>
            ) : (
              <img src={s.stepsImg} alt={s.stepsAlt ?? `${s.title} fabrication process`} className="size-full object-cover" />
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 md:px-10">
        <SectionHead title="What you get" n="04" aside="Drawings, samples, fabricated product and install, handled by one team." />
        <div className="mt-14 aspect-[16/9] overflow-hidden md:aspect-auto md:h-[560px]">
          {s.deliverablesPhoto ? (
            <PortfolioImage
              id={s.deliverablesPhoto}
              alt={`${s.title} deliverables`}
              sizes={HERO_SIZES}
              pictureClassName="block size-full"
              className="size-full object-cover"
            />
          ) : (
            <img src={s.deliverablesImg} alt={`${s.title} deliverables`} className="size-full object-cover" />
          )}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {s.deliverables.map((d, i) => (
            <div key={d.title}>
              <span className="kicker text-black/50">[{String(i + 1).padStart(2, "0")}]</span>
              <h3 className="mt-3 text-h4-m leading-tight">{d.title}</h3>
              <p className="mt-2 text-body2-s leading-[1.6] text-black/60">{d.body}</p>
            </div>
          ))}
        </div>
      </section>

      <Faq n="05" items={s.slug === "acoustical" ? ACOUSTIC_FAQ : FAQ} />

      <section className="mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32">
        <a href={`/services/${next.slug}/`} className="group flex items-end justify-between gap-6 border-y border-black/15 py-12">
          <div>
            <span className="kicker text-black/50">Next service</span>
            <span className="mt-2 block text-h2-s md:text-h2-m xl:text-h2-l leading-[1] tracking-[-0.03em] ">{next.title}</span>
          </div>
          <span className="mb-4 text-h3-s xl:text-h3-m transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
        </a>
      </section>

      {/* Acoustical is not next to About, so it uses that line. Countertops is the next service, so it does not. */}
      <ClosingCta lines={s.slug === "acoustical" ? TAGLINE_LINES.A : TAGLINE_LINES.B} />
    </>
  )
}
