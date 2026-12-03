import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { MillworkPortfolio } from "./MillworkPortfolio"
import { ProjectPage } from "./ProjectPage"
import { AboutPage } from "./AboutPage"
import { CareersPage } from "./CareersPage"
import {
  ArchitecturalMillworkPage,
  CaseworkVsMillworkPage,
  CommercialCaseworkPage,
} from "./SeoPages"
import { ArticlePage, NewsPage } from "./NewsPage"
import { ServiceDetail, ServicesOverview, useRowReveal } from "./ServicesPage"
import { applySeo } from "./seo"
import { AMC_FILM_ID, YouTubeFacade } from "./YouTubeFacade"
import { DivisionPage } from "./DivisionsPage"
import { getPathname, NAVIGATE_EVENT, resolveRoute } from "./routes"
import { PortfolioImage } from "./PortfolioImage"
import { PORTFOLIO_CARD_SIZES } from "./photos"
import { CinemaHome } from "./CinemaHome"

const asset = "/media"

/* Real American Millwork & Cabinetry project photography, curated per section */
const processImgs = [
  `${asset}/62abe.png`, // Consultation
  `${asset}/08f78.png`, // Engineering & Shop Drawings
  `${asset}/cf31d.png`, // Fabrication
  `${asset}/f4bae.png`, // Delivery & Installation
]
const serviceImgs = [
  `${asset}/02cb0.png`, // Architectural Millwork
  `${asset}/6dc05.png`, // Casework & Cabinetry
  `${asset}/surfaces/kitchen-counter-944.jpg`, // American Surfaces countertops
  `${asset}/portfolio/washington-reception-3840.jpg`, // Plastic Laminate Fabrication
]
const projectImgs = [
  `${asset}/portfolio/washington-interior-3840.jpg`,
  `${asset}/8b3b0.png`,
  `${asset}/6f79e.png`,
  `${asset}/185d7.png`,
  `${asset}/40490.png`,
  `${asset}/b1ab7.png`,
  `${asset}/197f8.png`,
]
const testimonialBg = `${asset}/681ca.png`
const logo = `${asset}/73d6c.svg`

/* Hero category images (AMC divisions) */
const HERO_CATEGORIES = [
  { name: "Acoustical", img: `${asset}/cat-acoustics.png` },
  { name: "Casework", img: `${asset}/cat-casework.png` },
  { name: "Millwork", img: `${asset}/cat-millwork.png` },
  { name: "Countertops", img: serviceImgs[2] },
]
const arrowPrev = `${asset}/50a22.svg`
const arrowNext = `${asset}/fa423.svg`
const emailArrow = `${asset}/fa403.svg`

const logoWhite = `${asset}/logo-white.svg`

export const SERVICES = [
  { title: "Millwork", href: "/services/architectural-millwork/", img: serviceImgs[0] },
  { title: "Casework", href: "/americase/", img: serviceImgs[1] },
  { title: "Acoustical", href: "/services/acoustical/", img: `${asset}/cat-acoustics.png` },
  { title: "Countertops", href: "/services/surfaces/", img: serviceImgs[2] },
]

type NavLink = { label: string; href: string; children?: NavLink[] }
type NavItem = { label: string; href?: string; items?: NavLink[] }

const DIVISIONS: NavLink[] = [
  { label: "AMC Installers", href: "/divisions/amc-installers/" },
  { label: "AMC Acoustical", href: "/divisions/amc-acoustical/" },
  { label: "American Surfaces", href: "/divisions/american-surfaces/" },
  { label: "AmeriCase", href: "/americase/" },
]

const NAV: NavItem[] = [
  {
    label: "Company",
    items: [
      { label: "About Us", href: "/about/" },
      { label: "Careers", href: "/careers/" },
      { label: "Casework vs Millwork", href: "/insights/casework-vs-millwork/" },
    ],
  },
  {
    label: "Services",
    href: "/services/",
    items: [
      { label: "Architectural Millwork", href: "/services/architectural-millwork/" },
      { label: "Commercial Casework", href: "/americase/" },
      { label: "Acoustical", href: "/services/acoustical/" },
      { label: "Countertops", href: "/services/surfaces/" },
    ],
  },
  {
    label: "Portfolio",
    items: [
      { label: "Millwork", href: "/portfolio/millwork/" },
      { label: "Casework", href: "/portfolio/casework/" },
      { label: "All Projects", href: "/portfolio/all/" },
    ],
  },
  { label: "Divisions", items: DIVISIONS },
  { label: "News", href: "/news/" },
]

export function Eyebrow({ children }: { children: string }) {
  return (
    <span className="kicker leading-none text-current">
      {children}
    </span>
  )
}

export function OutlineButton({
  children,
  dark = false,
}: {
  children: string
  dark?: boolean
}) {
  return (
    <button
      className={`group inline-flex items-center justify-center rounded-full border px-6 py-[10px] text-caption-s uppercase tracking-wide transition-colors duration-300 ${
        dark
          ? "border-white text-white hover:bg-white hover:text-black"
          : "border-black text-black hover:bg-black hover:text-white"
      }`}
    >
      {children}
    </button>
  )
}

/* ---------- Header ---------- */
function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg width="10" height="6" viewBox="0 0 8 5" fill="none" className={className} aria-hidden>
      <path d="M1 1l3 3 3-3" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

/* Fixed-width tabular index so every label in a list starts on the same line. */
function Idx({ n, className = "" }: { n: number; className?: string }) {
  return <span className={`w-6 shrink-0 tabular-nums text-caption-s opacity-50 ${className}`}>{String(n).padStart(2, "0")}</span>
}

/* Tablet / mobile drawer: slides in from the left, groups expand as accordions. */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [sub, setSub] = useState<string | null>(null)
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : ""
    if (!open) {
      setExpanded(null)
      setSub(null)
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])
  const rowCls = "flex items-center gap-4 bg-neutral-100 px-4 py-4 text-body2-m transition-colors hover:bg-black hover:text-white"
  return (
    <div
      className={`fixed inset-0 z-[60] flex flex-col bg-white transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="flex items-center justify-between border-b border-black/10 px-6 pt-[calc(env(safe-area-inset-top,0px)+1.5rem)] pb-6 md:px-10 md:py-5">
        <a href="/" aria-label="American Millwork & Cabinetry">
          <img src={logo} alt="American Millwork & Cabinetry" className="h-[26px] w-auto md:h-[31px]" />
        </a>
        <button
          onClick={onClose}
          aria-label="Close menu"
          className="flex size-10 items-center justify-center rounded-full border border-black/15 transition-colors hover:bg-black hover:text-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.3" />
          </svg>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-6 md:px-10">
        <ul>
          {NAV.map((item, n) => {
            const isOpen = expanded === item.label
            return (
              <li
                key={item.label}
                className={`border-b border-black/10 transition duration-500 ${open ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"}`}
                style={{ transitionDelay: open ? `${120 + n * 50}ms` : "0ms" }}
              >
                {item.items ? (
                  <>
                    <button
                      onClick={() => setExpanded(isOpen ? null : item.label)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-5 text-left"
                    >
                      <span className="flex items-baseline gap-4">
                        <Idx n={n + 1} className="opacity-100 text-black/40" />
                        <span className="text-h4-m md:text-h3-s">{item.label}</span>
                      </span>
                      <span
                        className={`flex size-8 items-center justify-center rounded-full border border-black/15 transition-transform duration-300 ${isOpen ? "rotate-180 bg-black text-white" : ""}`}
                      >
                        <Chevron />
                      </span>
                    </button>
                    <div
                      className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                    >
                      <ul className="overflow-hidden">
                        {item.href && (
                          <li>
                            <a href={item.href} className={`${rowCls} justify-between`}>
                              All {item.label} <span aria-hidden>↗</span>
                            </a>
                          </li>
                        )}
                        {item.items.map((link, i) => (
                          <li key={link.label} className="mt-2 last:mb-5">
                            {link.children ? (
                              <>
                                <button
                                  onClick={() => setSub(sub === link.label ? null : link.label)}
                                  aria-expanded={sub === link.label}
                                  className={`${rowCls} w-full text-left`}
                                >
                                  <Idx n={i + 1} />
                                  <span className="flex-1">{link.label}</span>
                                  <Chevron className={`transition-transform duration-300 ${sub === link.label ? "rotate-180" : ""}`} />
                                </button>
                                <div
                                  className={`grid transition-[grid-template-rows] duration-500 ${sub === link.label ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                                >
                                  <ul className="overflow-hidden border-l border-black/15 pl-4">
                                    {link.children.map((c, j) => (
                                      <li key={c.label} className="mt-2">
                                        <a href={c.href} className={rowCls}>
                                          <Idx n={j + 1} />
                                          <span className="flex-1">{c.label}</span>
                                          <span aria-hidden>↗</span>
                                        </a>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </>
                            ) : (
                              <a href={link.href} className={rowCls}>
                                <Idx n={i + 1} />
                                <span className="flex-1">{link.label}</span>
                                <span aria-hidden>↗</span>
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ) : (
                  <a href={item.href} className="flex items-baseline gap-4 py-5">
                    <Idx n={n + 1} className="opacity-100 text-black/40" />
                    <span className="text-h4-m md:text-h3-s">{item.label}</span>
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </nav>
      <div className="border-t border-black/10 px-6 py-5 md:px-10">
        <a
          href="/contact/"
          className="flex h-12 w-full items-center justify-center rounded-full bg-black text-caption-m uppercase tracking-wide text-white transition-colors hover:bg-black/80"
        >
          Contact
        </a>
      </div>
    </div>
  )
}

function Header({ overDark = false, tone }: { overDark?: boolean; tone?: "dark" | "light" }) {
  const [scrolled, setScrolled] = useState(false)
  const [hover, setHover] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // Closes dropdowns after navigating until the pointer leaves the menu.
  const [closed, setClosed] = useState(false)
  useEffect(() => {
    const onNav = () => {
      ;(document.activeElement as HTMLElement | null)?.blur()
      setClosed(true)
      setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false)
    window.addEventListener(NAVIGATE_EVENT, onNav)
    window.addEventListener("popstate", onNav)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener(NAVIGATE_EVENT, onNav)
      window.removeEventListener("popstate", onNav)
      window.removeEventListener("keydown", onKey)
    }
  }, [])
  const followTone = tone != null
  const light = followTone ? tone === "dark" && !hover : overDark && !scrolled && !hover
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  const linkCls = "flex items-center gap-3 px-3 py-2.5 text-caption-m text-black/70 transition-colors hover:bg-black hover:text-white"
  return (
    <>
      <header
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        data-light={light || undefined}
        className={`fixed top-0 left-0 right-0 z-50 pt-[env(safe-area-inset-top,0px)] ${light || followTone ? "" : "max-md:bg-white"} transition-colors duration-700 hover:bg-white ${
          scrolled
            ? light
              ? "bg-[#1e1e1e]/85 text-white backdrop-blur-md"
              : "bg-white/85 backdrop-blur-md border-b border-black/5"
            : followTone && tone === "light"
              ? "max-md:bg-[#f6f6f4]"
              : ""
        }`}
      >
        <div className="mx-auto flex max-w-[1750px] items-center justify-between px-6 py-6 md:px-10 md:py-4 lg:py-5">
          <a href="/" className="flex items-center" aria-label="American Millwork & Cabinetry">
            <img
              src={light ? logoWhite : logo}
              alt="American Millwork & Cabinetry"
              className="h-[32.5px] w-auto md:h-[31px]"
            />
          </a>
          <nav className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) =>
              item.items ? (
                <div key={item.label} className="group relative" onMouseLeave={() => setClosed(false)}>
                  <a
                    href={item.href}
                    className="flex cursor-pointer items-center gap-1.5 py-2 text-caption-m text-black/70 transition-colors group-hover:text-black group-focus-within:text-black"
                    aria-haspopup="true"
                  >
                    {item.label}
                    <Chevron className="transition-transform duration-300 group-hover:rotate-180" />
                  </a>
                  <div
                    className={`invisible absolute left-1/2 top-full -translate-x-1/2 translate-y-1 pt-3 opacity-0 transition duration-200 ${closed ? "" : "group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"} group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100`}
                  >
                    <ul className="min-w-[220px] border border-black/10 bg-white p-2 shadow-[0_12px_32px_-12px_rgba(30,30,30,0.18)]">
                      {item.items.map((link, i) => (
                        <li key={link.label} className="group/sub relative">
                          <a href={link.href} className={linkCls}>
                            <Idx n={i + 1} />
                            <span className="flex-1">{link.label}</span>
                            {link.children && <Chevron className="-rotate-90" />}
                          </a>
                          {link.children && (
                            <div
                              className={`invisible absolute left-full top-0 pl-2 opacity-0 transition duration-200 ${closed ? "" : "group-hover/sub:visible group-hover/sub:opacity-100"} group-focus-within/sub:visible group-focus-within/sub:opacity-100`}
                            >
                              <ul className="min-w-[220px] border border-black/10 bg-white p-2 shadow-[0_12px_32px_-12px_rgba(30,30,30,0.18)]">
                                {link.children.map((c, j) => (
                                  <li key={c.label}>
                                    <a href={c.href} className={linkCls}>
                                      <Idx n={j + 1} />
                                      <span className="flex-1">{c.label}</span>
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-caption-m text-black/70 transition-colors hover:text-black"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>
          <div className="flex items-center gap-3">
            <a href="/contact/" tabIndex={-1} className="hidden sm:block">
              <OutlineButton dark={light}>Contact</OutlineButton>
            </a>
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className={`flex size-10 items-center justify-center rounded-full border transition-colors lg:hidden ${
                light ? "border-white/60 text-white hover:bg-white hover:text-black" : "border-black/20 text-black hover:bg-black hover:text-white"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
                <path d="M0 3h14M0 7h14M0 11h14" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}

/* ---------- Hero ---------- */
function Hero() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([])
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 })
  const [active, setActive] = useState(0)
  const [covered, setCovered] = useState<boolean[]>(() => HERO_CATEGORIES.map(() => false))
  // Touch devices have no hover: cycle categories automatically.
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return
    const id = setInterval(() => setActive((a) => (a + 1) % HERO_CATEGORIES.length), 2600)
    return () => clearInterval(id)
  }, [])
  // Scrolling to the bottom of the pinned hero activates Surfaces.
  const sectionRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current
      if (!el || el.offsetHeight === 0) return
      const r = el.getBoundingClientRect()
      const travel = el.offsetHeight - window.innerHeight
      if (travel > 0 && -r.top >= travel * 0.85) setActive(3)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  return (
    <>
    <h1 className="sr-only">America's Millwork</h1>
    <section className="bg-white px-6 pt-[150px] pb-16 md:hidden">
      <p aria-hidden="true" className="text-center font-medium uppercase leading-[0.9] tracking-[-0.03em] text-[15vw]">
        America's
        <br />
        Millwork
      </p>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {HERO_CATEGORIES.map((c, i) => (
          <figure key={c.name}>
            <div className="aspect-[4/5] overflow-hidden bg-neutral-100">
              <img src={c.img} alt={c.name} className="size-full object-cover" />
            </div>
            <figcaption className="mt-2 flex justify-between text-caption-m">
              <span>{c.name}</span>
              <span className="text-black/50">0{i + 1}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
    <section ref={sectionRef} className="relative hidden h-[150vh] bg-white md:block">
      <div className="sticky top-0 flex h-screen min-h-[640px] items-end overflow-hidden">
        {/* Crosshair + interactive category layer */}
        <div
          ref={wrapRef}
          className="absolute inset-0"
          onMouseMove={(e) => {
            const r = wrapRef.current?.getBoundingClientRect()
            if (!r) return
            setPos({
              x: (e.clientX - r.left) / r.width,
              y: (e.clientY - r.top) / r.height,
            })
            // The cursor preview is 220px, centered on the pointer. Fade a label when that square covers it.
            const size = 220
            const left = e.clientX - size / 2
            const top = e.clientY - size / 2
            const next = labelRefs.current.map((el) => {
              if (!el) return false
              const box = el.getBoundingClientRect()
              return left < box.right && left + size > box.left && top < box.bottom && top + size > box.top
            })
            setCovered((prev) => (prev.every((v, i) => v === next[i]) ? prev : next))
          }}
          onMouseLeave={() => setCovered(HERO_CATEGORIES.map(() => false))}
        >
          {/* Crosshair guide lines */}
          <div
            className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-black/30"
            style={{ top: `${pos.y * 100}%` }}
          />
          <div
            className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-black/30"
            style={{ left: `${pos.x * 100}%` }}
          />
          {/* Crosshair viewport - image swaps with active category */}
          <div
            className="pointer-events-none absolute hidden size-[220px] -translate-x-1/2 -translate-y-1/2 overflow-hidden [@media(hover:hover)_and_(min-width:768px)]:block"
            style={{ left: `${pos.x * 100}%`, top: `${pos.y * 100}%` }}
          >
            <span className="absolute left-0 top-0 z-10 size-[10px] border-l border-t border-black/50" />
            <span className="absolute right-0 top-0 z-10 size-[10px] border-r border-t border-black/50" />
            <span className="absolute bottom-0 left-0 z-10 size-[10px] border-b border-l border-black/50" />
            <span className="absolute bottom-0 right-0 z-10 size-[10px] border-b border-r border-black/50" />
            {HERO_CATEGORIES.map((c, i) => (
              <img
                key={c.name}
                src={c.img}
                alt=""
                className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
            {/* Category name overlaid on the image, top */}
            <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/50 to-transparent pt-3 pb-6 text-center">
              <span className="kicker text-white">
                {HERO_CATEGORIES[active].name}
              </span>
            </div>
          </div>

          {/* Touch / mobile: centered category card */}
          <div className="pointer-events-none absolute left-1/2 top-[44%] aspect-[4/5] w-[min(56vw,300px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden [@media(hover:hover)_and_(min-width:768px)]:hidden">
            {HERO_CATEGORIES.map((c, i) => (
              <img
                key={c.name}
                src={c.img}
                alt=""
                className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-0"}`}
              />
            ))}
            <div className="absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-black/50 to-transparent pt-3 pb-6 text-center">
              <span className="kicker text-white">{HERO_CATEGORIES[active].name}</span>
            </div>
          </div>

          {/* Four zones: Acoustical top, Casework left, Millwork right, Surfaces bottom */}
          {[
            { clip: "polygon(0 0,100% 0,50% 50%)", label: "left-1/2 top-[18%] -translate-x-1/2" },
            { clip: "polygon(0 0,50% 50%,0 100%)", label: "left-[max(1.5rem,calc(50%-875px+2.5rem))] top-1/2 -translate-y-1/2" },
            { clip: "polygon(100% 0,100% 100%,50% 50%)", label: "right-[max(1.5rem,calc(50%-875px+2.5rem))] top-1/2 -translate-y-1/2 text-right" },
            { clip: "polygon(0 100%,50% 50%,100% 100%)", label: "left-1/2 bottom-[30%] -translate-x-1/2" },
          ].map((z, i) => (
            <div
              key={HERO_CATEGORIES[i].name}
              onMouseEnter={() => setActive(i)}
              onClick={() => setActive(i)}
              className="absolute inset-0"
              style={{ clipPath: z.clip }}
            >
              <span
                ref={(el) => {
                  labelRefs.current[i] = el
                }}
                className={`kicker absolute ${z.label} select-none transition-[color,opacity] duration-300 ${
                  i === active ? "text-black" : "text-black/40"
                }`}
                style={{ opacity: covered[i] ? 0 : 1 }}
              >
                0{i + 1} {HERO_CATEGORIES[i].name}
              </span>
            </div>
          ))}

        </div>

        {/* Big headline - spans full width, edge to edge */}
        <div className="pointer-events-none relative z-10 mx-auto w-full max-w-[1750px] px-6 pb-8 md:px-10 md:pb-12">
          <p aria-hidden="true" className="w-full text-center font-medium uppercase leading-[0.9] tracking-[-0.03em] text-[15vw] md:whitespace-nowrap md:text-[min(8.7vw,152px)]">
            America's <br className="md:hidden" />
            Millwork
          </p>
        </div>
      </div>
    </section>
    </>
  )
}

/* Locked-off plant exterior; simple loop (flags only). Poster when reduced motion. */
function AboutPlantBg() {
  const ref = useRef<HTMLVideoElement>(null)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      const prefersReduce = mq.matches
      setReduce(prefersReduce)
      const v = ref.current
      if (!v) return
      if (prefersReduce) {
        v.pause()
      } else {
        void v.play().catch(() => {})
      }
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  return (
    <>
      {reduce ? (
        <img
          src={`${asset}/home/plant.jpg`}
          alt=""
          className="absolute inset-0 size-full object-cover opacity-40"
          aria-hidden
        />
      ) : (
        <video
          ref={ref}
          className="absolute inset-0 size-full object-cover opacity-40"
          autoPlay
          muted
          playsInline
          loop
          poster={`${asset}/home/plant.jpg`}
          aria-label="American Millwork & Cabinetry plant exterior in the Lehigh Valley, PA"
        >
          <source src={`${asset}/home/plant.mp4`} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-black/50" />
    </>
  )
}

/* ---------- About ---------- */
function About() {
  const stats = [
    { n: "23+", label: "Years in business" },
    { n: "2002", label: "Founded" },
    { n: "5", label: "States served" },
    { n: "100%", label: "Custom fabrication" },
  ]
  return (
    <section className="relative overflow-hidden bg-black text-white">
      <AboutPlantBg />
      <div className="relative mx-auto grid max-w-[1750px] gap-16 px-6 py-24 md:grid-cols-2 md:px-10 md:py-32">
        <div>
          <Eyebrow>About us</Eyebrow>
          <h2 className="mt-14 text-balance text-h3-s md:text-h3-m xl:text-h3-l leading-[1.1] ">
            Two decades of custom millwork, made&nbsp;in&#8209;house.
          </h2>
          <p className="mt-6 max-w-md text-body1-s leading-[1.6] text-white/70">
            American Millwork &amp; Cabinetry and our subsidiaries provide
            high-quality custom architectural millwork for institutions,
            offices, luxury apartment buildings, resorts, healthcare facilities
            and retail spaces.
          </p>
          <div className="mt-10">
            <a href="/about/">
              <OutlineButton dark>Explore more</OutlineButton>
            </a>
          </div>
        </div>
        <div className="flex flex-col justify-center">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-baseline gap-6 border-b border-white/30 py-6"
            >
              <span className="w-28 text-h3-s md:text-h3-m xl:text-h3-l leading-none tracking-tight">
                {s.n}
              </span>
              <span className="text-body1-s text-white/80">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- Services ---------- */
function Services() {
  const ref = useRowReveal(SERVICES.length)
  return (
    <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
      <div className="flex items-center justify-between">
        <Eyebrow>services</Eyebrow>
        <a href="/services/" tabIndex={-1}>
          <OutlineButton>All services</OutlineButton>
        </a>
      </div>
      <div className="mt-12">
        {SERVICES.map(({ title, href, img }, i) => (
          <a
            key={title}
            href={href}
            ref={ref(i)}
            className="group grid grid-cols-1 items-center gap-6 border-b border-black/10 py-2 md:grid-cols-2"
          >
            <div
              className="flex items-center gap-6"
              style={{ opacity: "var(--fade, 1)", transform: "translateY(var(--shift, 0px))" }}
            >
              <span className="text-body2-s text-black/50">[{String(i + 1).padStart(2, "0")}]</span>
              <h3 className="text-h4-m xl:text-h4-l leading-tight">{title}</h3>
            </div>
            <div
              className="h-[220px] w-full overflow-hidden md:h-[300px]"
              style={{ clipPath: "inset(0 var(--clip, 0%) 0 0)" }}
            >
              <img
                src={img}
                alt={title}
                className="size-full object-cover"
                style={{ transform: "scale(var(--scale, 1))", transformOrigin: "left center" }}
              />
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

/* ---------- Locations ---------- */
const LOCATIONS = [
  {
    city: "Lehigh Valley, PA",
    role: "Main office & manufacturing",
    note: "Pennsylvania",
  },
  {
    city: "Annapolis, MD",
    role: "Additional office",
    note: "Chesapeake region",
  },
]
const REACH = [
  "New York",
  "New Jersey",
  "Philadelphia",
  "Harrisburg",
  "Baltimore",
  "Washington, D.C.",
]

/** Four-up shop stills under the locations film. The widest cell is about 230px. */
const FACTORY_SIZES = "(min-width: 1830px) 230px, (min-width: 768px) 190px, 22vw"

const FACTORY: {
  src: string
  alt: string
  srcSet?: string
  webpSrcSet?: string
}[] = [
  {
    src: "/media/factory/craftsman-at-the-countertops-2560.jpg",
    srcSet:
      "/media/factory/craftsman-at-the-countertops-480.jpg 480w, /media/factory/craftsman-at-the-countertops-960.jpg 960w, /media/factory/craftsman-at-the-countertops-2560.jpg 2560w",
    webpSrcSet:
      "/media/factory/craftsman-at-the-countertops-480.webp 480w, /media/factory/craftsman-at-the-countertops-960.webp 960w, /media/factory/craftsman-at-the-countertops-2560.webp 2560w",
    alt: "AMC craftsman finishing a countertop",
  },
  { src: "/media/factory/bc70d6ea_image.png", alt: "AMC shop floor" },
  {
    src: "/media/factory/6cf042d6_image.png",
    alt: "Holz-Her CNC machining center",
  },
  {
    src: "/media/factory/2777aef6_image.png",
    alt: "AMC team assembling casework",
  },
]

function LocationsPlantMedia() {
  const ref = useRef<HTMLVideoElement>(null)
  const [reduce, setReduce] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      const prefersReduce = mq.matches
      setReduce(prefersReduce)
      const v = ref.current
      if (!v) return
      if (prefersReduce) {
        v.pause()
      } else {
        void v.play().catch(() => {})
      }
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  return reduce ? (
    <img
      src={`${asset}/home/plant.jpg`}
      alt="AMC headquarters and manufacturing facility in the Lehigh Valley, PA"
      className="absolute inset-0 size-full object-cover"
    />
  ) : (
    <video
      ref={ref}
      className="absolute inset-0 size-full object-cover"
      autoPlay
      muted
      playsInline
      loop
      poster={`${asset}/home/plant.jpg`}
      aria-label="AMC headquarters and manufacturing facility in the Lehigh Valley, PA"
    >
      <source src={`${asset}/home/plant.mp4`} type="video/mp4" />
    </video>
  )
}

function Locations() {
  return (
    <section className="bg-black text-white">
      <div className="mx-auto max-w-[1750px] px-6 py-16 md:px-10 md:py-20">
        <Eyebrow>our locations</Eyebrow>
        <div className="mt-8 grid grid-cols-1 gap-10 md:h-[min(62vh,620px)] md:grid-cols-12">
          <div className="flex min-h-0 flex-col gap-3 md:col-span-7">
            <div className="relative min-h-[220px] flex-1 overflow-hidden">
              <LocationsPlantMedia />
              <span className="kicker absolute bottom-3 left-3 bg-black/60 px-2 py-1 backdrop-blur-sm">
                Lehigh Valley, PA · HQ &amp; shop
              </span>
            </div>
            <div className="grid shrink-0 grid-cols-4 gap-3">
              {FACTORY.map((p) => {
                const img = (
                  <img
                    src={p.src}
                    srcSet={p.srcSet}
                    sizes={p.srcSet ? FACTORY_SIZES : undefined}
                    alt={p.alt}
                    className="aspect-[4/3] w-full object-cover opacity-80 transition duration-500 hover:opacity-100"
                  />
                )
                return (
                  <div key={p.src} className="overflow-hidden">
                    {p.webpSrcSet ? (
                      <picture className="block w-full">
                        <source type="image/webp" srcSet={p.webpSrcSet} sizes={FACTORY_SIZES} />
                        {img}
                      </picture>
                    ) : (
                      img
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div className="flex flex-col justify-center md:col-span-5">
            <h2 className="text-h3-s xl:text-h3-m capitalize leading-[1.1] ">
              Built in the Lehigh Valley. Installed across the Northeast.
            </h2>
            <p className="mt-4 max-w-md text-body2-s leading-[1.6] text-white/60">
              Our main office and manufacturing facility is located in the
              Lehigh Valley, Pennsylvania, a reasonable drive from the major
              markets of the Northeast corridor.
            </p>
            <div className="mt-6 border-t border-white/20">
              {LOCATIONS.map((l, i) => (
                <div
                  key={l.city}
                  className="grid grid-cols-[auto_1fr] gap-6 border-b border-white/20 py-4"
                >
                  <span className="text-body2-s text-white/50">
                    [{String(i + 1).padStart(2, "0")}]
                  </span>
                  <div>
                    <div className="text-h4-m leading-tight">{l.city}</div>
                    <div className="mt-1 text-body2-s text-white/60">
                      {l.role} · {l.note}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <div className="kicker text-white/50">
                Within reach of
              </div>
              <ul className="mt-3 flex flex-wrap gap-2">
                {REACH.map((r) => (
                  <li
                    key={r}
                    className="rounded-full border border-white/30 px-4 py-[6px] text-caption-s"
                  >
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Memberships & Certifications ---------- */
const MEMBERSHIPS: { logo: string; name: string; href?: string }[] = [
  {
    logo: `${asset}/certs/6810e343_awi-150x126.gif`,
    name: "Architectural Woodwork\nInstitute",
  },
  {
    logo: `${asset}/certs/3e059684_cawi-150x126.gif`,
    name: "AWI Quality\nCertification Program",
  },
  {
    logo: `${asset}/certs/9b0fed08_abc.gif`,
    name: "Associated Builders\n& Contractors",
  },
  {
    logo: `${asset}/certs/3e731f29_gwa.gif`,
    name: "Green Advantage\nLEED Accredited",
    href: "https://greenadvantage.org/",
  },
  {
    logo: `${asset}/certs/63c102ec_FSClogo.png`,
    name: "Forest Stewardship Council\nC109137",
    href: "https://fsc.org/en",
  },
  {
    logo: `${asset}/certs/85a2866d_Cisca-Logo-300x300.jpg`,
    name: "Ceilings & Interior Systems\nConstruction Assoc.",
  },
]

function Memberships() {
  return (
    <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-4">
          <Eyebrow>members of</Eyebrow>
        </div>
        <div className="space-y-4 text-body2-s leading-[1.6] text-black/60 md:col-span-8 md:max-w-xl">
          <p>
            We are LEED Accredited, so our in-house experts can guide your
            project to successful completion with{" "}
            <a href="https://greenadvantage.org/" target="_blank" rel="noreferrer" className="text-black underline underline-offset-4">
              Green Advantage
            </a>
            .
          </p>
          <p>
            Please{" "}
            <a href="/contact/" className="text-black underline underline-offset-4">
              ask us
            </a>{" "}
            about the availability of{" "}
            <a href="https://fsc.org/en" target="_blank" rel="noreferrer" className="text-black underline underline-offset-4">
              FSC® Certified products
            </a>
            .
          </p>
        </div>
      </div>
      <ul className="mt-12 grid grid-cols-2 border-l border-t border-black/10 md:grid-cols-3 lg:grid-cols-6">
        {MEMBERSHIPS.map((m, i) => (
          <li
            key={m.name}
            className="group flex aspect-square flex-col justify-between border-b border-r border-black/10 p-5"
          >
            <span className="kicker text-center text-black/40">
              [{String(i + 1).padStart(2, "0")}]
            </span>
            {m.href ? (
              <a href={m.href} target="_blank" rel="noreferrer" className="mx-auto block">
                <img
                  src={m.logo}
                  alt={m.name}
                  className="mx-auto h-[70px] w-auto max-w-[77%] object-contain mix-blend-multiply grayscale opacity-70 transition duration-300 group-hover:opacity-100"
                />
              </a>
            ) : (
              <img
                src={m.logo}
                alt={m.name}
                className="mx-auto h-[70px] w-auto max-w-[77%] object-contain mix-blend-multiply grayscale opacity-70 transition duration-300 group-hover:opacity-100"
              />
            )}
            <span className="flex h-[34px] items-center justify-center whitespace-pre-line text-center text-[12px] font-normal normal-case leading-snug tracking-normal text-black/50">
              {m.name}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------- Testimonials ---------- */
// Sample quotes only. Hidden until real client names exist. Do not render while this is false.
const SHOW_TESTIMONIALS = false
const TESTIMONIALS = [
  {
    quote:
      "Material choices, proportions, thresholds. Every detail felt considered. The craftsmanship raised the entire project.",
    name: "Client Name",
    role: "Role · Company",
  },
  {
    quote:
      "AMC delivered complex casework on schedule and to an exceptional standard. A true fabrication partner.",
    name: "Client Name",
    role: "Role · Company",
  },
  {
    quote:
      "From shop drawings to install, the team was precise, responsive, and a pleasure to build with.",
    name: "Client Name",
    role: "Role · Company",
  },
]

function Testimonials() {
  const [idx, setIdx] = useState(1)
  const t = TESTIMONIALS[idx]
  return (
    <section className="relative overflow-hidden">
      <img
        src={testimonialBg}
        alt="Finished architectural millwork interior by American Millwork & Cabinetry"
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative mx-auto flex max-w-[1750px] items-center justify-center px-6 py-28 md:py-40">
        <div className="w-full max-w-[700px] bg-white p-10">
          <span className="font-serif text-h2-s xl:text-h2-m leading-none">“</span>
          <p className="mt-4 text-body1-s leading-[1.6] text-black">{t.quote}</p>
          <div className="mt-6 h-px bg-black/15" />
          <div className="mt-6 flex items-end justify-between">
            <div>
              <div className="text-body2-s">{t.name}</div>
              <div className="kicker mt-1 text-black/40">
                {t.role}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="mr-2 flex items-center gap-1.5">
                {TESTIMONIALS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIdx(i)}
                    className={`h-[6px] rounded-full transition-all ${
                      i === idx ? "w-5 bg-black" : "w-3 bg-black/25"
                    }`}
                    aria-label={`Go to testimonial ${i + 1}`}
                  />
                ))}
              </div>
              <button
                onClick={() =>
                  setIdx(
                    (p) => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length,
                  )
                }
                className="flex size-9 items-center justify-center rounded-full border border-black/20 transition-colors hover:bg-black/5"
                aria-label="Previous testimonial"
              >
                <img src={arrowPrev} alt="" className="size-4" />
              </button>
              <button
                onClick={() => setIdx((p) => (p + 1) % TESTIMONIALS.length)}
                className="flex size-9 items-center justify-center rounded-full border border-black/20 transition-colors hover:bg-black/5"
                aria-label="Next testimonial"
              >
                <img src={arrowNext} alt="" className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Footer ---------- */
// Profiles listed in the header of the current amcmillwork.com site.
const SHOW_FOOTER_SOCIAL = true
const SOCIAL_LINKS: NavLink[] = [
  { label: "Facebook", href: "https://www.facebook.com/AMCMillwork" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/american-millwork-&-cabinetry/" },
  { label: "YouTube", href: "https://www.youtube.com/@americanmillworkcabinetry1712" },
  { label: "Instagram", href: "https://www.instagram.com/amcmillwork/" },
]

const FOOTER_COLUMNS: { title: string; href?: string; links: NavLink[] }[] = [
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about/" },
      { label: "Careers", href: "/careers/" },
      { label: "Casework vs Millwork", href: "/insights/casework-vs-millwork/" },
      { label: "News", href: "/news/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  ...NAV.filter((n) => n.items && n.label !== "Company").map((n) => ({ title: n.label, href: n.href, links: n.items! })),
  ...(SHOW_FOOTER_SOCIAL ? [{ title: "Social", links: SOCIAL_LINKS }] : []),
]

function Footer() {
  return (
    <footer className="relative overflow-hidden bg-green-400 pb-[env(safe-area-inset-bottom,0px)] text-white">
      <div className="relative mx-auto max-w-[1750px] px-6 pt-20 pb-6 md:px-10 md:py-28">
        {/* Same 5-column grid + gap as the sitemap below, so columns line up */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:items-start lg:grid-cols-5 lg:gap-x-6">
          <div className="lg:col-span-2">
            <img
              src={logoWhite}
              alt="American Millwork & Cabinetry"
              className="h-[38px] w-auto"
            />
            <p className="mt-6 max-w-[400px] text-pretty text-body2-s leading-[1.6] text-white/70">
              American Millwork &amp; Cabinetry, custom architectural millwork
              and casework for institutional, commercial, and residential
              spaces.
            </p>
            <div className="mt-8">
              <a href="/contact/">
                <OutlineButton dark>Contact us</OutlineButton>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-h4-m font-medium xl:text-h4-l">Get in touch</h2>
            <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-5 text-body2-s sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
              <div>
                <div className="text-white/70">Message</div>
                <a href="/contact/" className="mt-1 inline-flex items-center gap-2 text-caption-s uppercase tracking-wide">
                  Send a message
                  <img src={emailArrow} alt="" className="size-[18px] invert" />
                </a>
              </div>
              <div>
                <div className="text-white/70">Phone</div>
                <a href="tel:+16109650040" className="mt-1 inline-block">
                  (610) 965-0040
                </a>
              </div>
              <div>
                <div className="text-white/70">Office</div>
                <a
                  href="https://maps.google.com/?q=840+Broad+St+Emmaus+PA+18049"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block"
                >
                  840 Broad St, Emmaus, PA 18049
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Sitemap: every dropdown destination is reachable directly from the footer.
            Social is omitted while SHOW_FOOTER_SOCIAL is false, so this is 4 columns. */}
        <nav
          aria-label="Footer"
          className={`mt-16 grid grid-cols-2 gap-x-6 gap-y-12 border-t border-white/25 pt-12 ${SHOW_FOOTER_SOCIAL ? "sm:grid-cols-3 lg:grid-cols-5" : "lg:grid-cols-4"}`}
        >
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              {col.href ? (
                <a href={col.href} className="group inline-flex items-center gap-2 text-body2-s font-medium">
                  {col.title}
                  <span className="text-caption-s transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                </a>
              ) : (
                <span className="text-body2-s font-medium">{col.title}</span>
              )}
              <ul className="mt-5 space-y-2.5 text-body2-s">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      className="text-white/70 transition-colors hover:text-white"
                      {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-12 border-t border-white/25 pt-5 text-[13px] leading-normal text-white/70 md:mt-20 md:flex md:flex-wrap md:items-baseline md:gap-x-6 md:gap-y-2 md:border-t-0 md:pt-0 md:text-body2-s md:leading-[1.6]">
          <p>
            © 2026 American Millwork &amp; Cabinetry.<br className="md:hidden" /><span className="hidden md:inline"> </span>All rights reserved.
          </p>
          <a href="https://johnluke.com/" title="John Luke Studio" className="mt-3 inline-block no-underline transition-colors hover:text-white md:mt-0">
            Site by JOHN LUKE
          </a>
        </div>
      </div>
    </footer>
  )
}

/* ---------- Contact page ---------- */
const contactPhoto = "ave-blue-bell" as const

function ContactPage() {
  const [sent, setSent] = useState(false)
  const field =
    "w-full rounded-lg border border-black/20 bg-white px-4 py-3 text-body2-s text-black outline-none transition placeholder:text-black/30 hover:border-black/40 focus:border-dark-950 focus:ring-4 focus:ring-green-100"
  return (
    <>
      <section className="mx-auto grid max-w-[1750px] grid-cols-1 gap-16 px-6 pt-32 md:grid-cols-2 md:px-10 md:pt-[140px]">
        <div className="flex flex-col justify-center pb-4">
          <Eyebrow>contact</Eyebrow>
          <h1 className="mt-6 text-h3-s md:text-h3-m xl:text-h3-l leading-[1.4] text-dark-950 ">
            How to Find Us
          </h1>
          <div className="mt-10 rounded-2xl border border-black/10 bg-green-50 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] md:p-10">
          {sent ? (
            <p role="status" className="rounded-lg border border-black/10 bg-white p-6 text-body2-s leading-[1.6] text-black/70">
              Thanks, your message is on its way. Our team will get back to you shortly.
            </p>
          ) : (
            <form
              className="flex flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
            >
            <div>
              <label htmlFor="contact-name" className="mb-2 block kicker text-dark-950">Name<span className="ml-1 text-black/40" aria-hidden="true">*</span></label>
              <input id="contact-name" required name="name" autoComplete="name" placeholder="Jane Smith" className={field} />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block kicker text-dark-950">Email<span className="ml-1 text-black/40" aria-hidden="true">*</span></label>
              <input id="contact-email" required type="email" name="email" autoComplete="email" placeholder="you@example.com" className={field} />
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-2 block kicker text-dark-950">Message<span className="ml-1 text-black/40" aria-hidden="true">*</span></label>
              <textarea id="contact-message" required name="message" placeholder="Tell us about your project" rows={5} className={`${field} resize-y`} />
            </div>
              <button type="submit" className="mt-2 h-[52px] w-full rounded-full bg-dark-950 text-caption-s font-medium uppercase tracking-wide text-white transition-colors duration-300 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-200">
                Send message
              </button>
            </form>
          )}
          </div>
        </div>
        <div className="-mr-6 overflow-hidden md:-mr-10 md:ml-[20%]">
          <PortfolioImage
            id={contactPhoto}
            alt="AMC millwork project exterior"
            sizes={PORTFOLIO_CARD_SIZES}
            className="aspect-[4/5] w-full object-cover"
            loading="eager"
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 py-20 md:px-10">
        <div className="grid grid-cols-1 gap-6 text-body2-s md:grid-cols-12">
          <div className="capitalize text-dark-950 md:col-span-4">
            American Millwork &amp; Cabinetry Inc
          </div>
          <div className="space-y-4 leading-[1.6] text-dark-950/60 md:col-span-8">
            <p>
              Phone.{" "}
              <a
                href="tel:+16109650040"
                className="text-dark-950 underline underline-offset-2"
              >
                (610) 965-0040
              </a>
            </p>
            <p>
              Directions.{" "}
              <a
                href="https://maps.google.com/?q=840+Broad+St+Emmaus+PA+18049"
                target="_blank"
                rel="noreferrer"
                className="text-dark-950 underline underline-offset-2"
              >
                840 Broad St Emmaus, PA 18049
              </a>
            </p>
          </div>
        </div>
        <div className="mt-12 h-[283px] overflow-hidden rounded-[9px] md:h-[360px]">
          <iframe
            title="American Millwork & Cabinetry, 840 Broad St, Emmaus, PA"
            src="https://www.google.com/maps?q=840+Broad+St,+Emmaus,+PA+18049&z=15&output=embed"
            className="size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  )
}

function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1750px] flex-col justify-center px-6 py-32 md:px-10">
      <Eyebrow>404</Eyebrow>
      <h1 className="mt-6 text-h3-s md:text-h3-m xl:text-h3-l leading-[1.1] text-dark-950">Page Not Found</h1>
      <p className="mt-6 max-w-[520px] text-body1-s leading-[1.6] text-black/70">
        That page is not on this site. Head back home or get in touch with the shop.
      </p>
      <div className="mt-10 flex flex-wrap gap-4">
        <a href="/">
          <OutlineButton>Home</OutlineButton>
        </a>
        <a href="/contact/">
          <OutlineButton>Contact</OutlineButton>
        </a>
      </div>
    </section>
  )
}

function PreviousHome() {
  return (
    <>
      <Hero />
      <About />
      <section className="mx-auto max-w-[1750px] px-6 py-24 md:px-10 md:py-32">
        <div className="mb-14 grid gap-10 md:grid-cols-2 md:items-end">
          <Eyebrow>Brand film</Eyebrow>
          <div className="md:justify-self-end md:text-right">
            <h2 className="max-w-[560px] text-h3-s md:text-h3-m xl:text-h3-l leading-[1.1]">See how we build.</h2>
            <p className="mt-4 text-body1-s leading-[1.6] text-black/70">From raw stock to finished install, all from one shop in the Lehigh Valley.</p>
          </div>
        </div>
        <YouTubeFacade
          videoId={AMC_FILM_ID}
          poster={`https://i.ytimg.com/vi/${AMC_FILM_ID}/maxresdefault.jpg`}
          duration="2:09"
        />
      </section>
      <Services />
      <Locations />
      {SHOW_TESTIMONIALS ? <Testimonials /> : null}
      <Memberships />
    </>
  )
}

function useRoute() {
  const [route, setRoute] = useState(() => resolveRoute(getPathname()))
  useEffect(() => {
    const sync = () => setRoute(resolveRoute(getPathname()))
    sync()
    window.addEventListener("popstate", sync)
    window.addEventListener(NAVIGATE_EVENT, sync)
    return () => {
      window.removeEventListener("popstate", sync)
      window.removeEventListener(NAVIGATE_EVENT, sync)
    }
  }, [])
  // Reset after the new page has rendered; "instant" bypasses the global smooth
  // scroll, which otherwise gets interrupted mid-animation by the layout change.
  // In-page anchors (#who-we-are) still scroll to their target.
  useLayoutEffect(() => {
    const hash = window.location.hash
    if (hash && !hash.startsWith("#/")) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView({ behavior: "instant", block: "start" })
        return
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" })
    const id = requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }))
    return () => cancelAnimationFrame(id)
  }, [route.pathname])
  return route
}

function useHeadingReveal(enabled: boolean, key: string) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = ref.current
    if (!enabled || !root) return
    const headings = [...root.querySelectorAll<HTMLElement>('h1, h2, h3[class*="text-h2"], h3[class*="text-h3"]')]
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      headings.forEach((heading) => heading.classList.add("is-in"))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-in")
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.15 },
    )
    headings.forEach((heading) => observer.observe(heading))
    return () => observer.disconnect()
  }, [enabled, key])
  return ref
}

export default function App() {
  const route = useRoute()
  const [homeTone, setHomeTone] = useState<"dark" | "light">("dark")
  const home = route.id === "home"
  const pageRef = useHeadingReveal(!home, route.pathname)
  useEffect(() => {
    applySeo(route.pathname)
  }, [route.pathname])
  useEffect(() => {
    if (!home) setHomeTone("dark")
  }, [home])
  return (
    <div className={home ? `home-tone home-tone-${homeTone}` : "bg-white text-black"}>
      <Header
        overDark={route.id === "project" || route.id === "division"}
        tone={home ? homeTone : undefined}
      />
      <main className={home ? undefined : "page-reveal"} ref={pageRef}>
        {route.id === "not-found" ? (
          <NotFoundPage />
        ) : route.id === "insight" ? (
          <CaseworkVsMillworkPage />
        ) : route.id === "americase" ? (
          <CommercialCaseworkPage />
        ) : route.id === "architectural-millwork" ? (
          <ArchitecturalMillworkPage />
        ) : route.id === "services" ? (
          <ServicesOverview />
        ) : route.id === "service" ? (
          <ServiceDetail key={route.pathname} />
        ) : route.id === "news" ? (
          <NewsPage />
        ) : route.id === "article" ? (
          <ArticlePage key={route.pathname} />
        ) : route.id === "contact" ? (
          <ContactPage />
        ) : route.id === "careers" ? (
          <CareersPage />
        ) : route.id === "division" ? (
          <DivisionPage key={route.pathname} />
        ) : route.id === "about" ? (
          <AboutPage />
        ) : route.id === "project" ? (
          <ProjectPage key={route.pathname} slug={route.slug} />
        ) : route.id === "portfolio" ? (
          <MillworkPortfolio key={route.pathname} />
        ) : route.id === "option-5" ? (
          <PreviousHome />
        ) : (
          <CinemaHome onTone={setHomeTone} />
        )}
      </main>
      <Footer />
    </div>
  )
}
