import { useEffect, useLayoutEffect, useRef, useState } from "react"
import "./cinema.css"
import {
  CINEMA_IMAGES,
  CINEMA_SERVICES,
  FEATURED,
  HERO_PICKS,
  STATEMENT,
  STATEMENT_SUPPORT,
  photoSrc,
  projectUrl,
  type CinemaImage,
  type CinemaProject,
} from "./cinema-data"
import { ClosingCta, TAGLINE_LINES } from "./ClosingCta"
import { AMC_FILM_ID, AMC_FILM_POSTER } from "./YouTubeFacade"
import { projectBySlug } from "./projects"

const WORDS = STATEMENT.split(" ")
const SLIDE_MS = 6500
const BRAND_TITLE = "Who We Are | American Millwork & Cabinetry, Custom Millwork Since 2002"

function pad(n: number) {
  return String(n).padStart(2, "0")
}

/** City, ST from the project record. Nothing is inferred from the name. */
function projectLocation(slug: string) {
  const record = projectBySlug(slug)
  return record?.details?.find((item) => item.label === "Location")?.value
}

/** Homepage hero drops the Pennsylvania abbreviation. Other states stay. Years stay off this line. */
function heroLocation(location: string) {
  return location.endsWith(", PA") ? location.slice(0, -", PA".length) : location
}

function slideMeta(project: CinemaProject) {
  const location = projectLocation(project.slug)
  return location ? `${project.work} · ${heroLocation(location)}` : project.work
}

/** Last word and chevron stay together if a long project name wraps. */
function HeroProjectName({ name }: { name: string }) {
  const words = name.trim().split(/\s+/)
  const last = words.pop() ?? name
  const lead = words.join(" ")
  return (
    <>
      {lead ? <>{lead} </> : null}
      <span className="pname-end">
        {last}
        <svg className="parrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path
            d="M3.15 1.35 13.15 8 3.15 14.65"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  )
}

function StatCount({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let alive = true
    let started = false
    let frame = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!alive || started || !entries.some((entry) => entry.isIntersecting)) return
        started = true
        observer.disconnect()
        const start = performance.now()
        const step = (now: number) => {
          if (!alive) return
          const t = Math.min(1, (now - start) / 1500)
          const eased = 1 - Math.pow(1 - t, 3)
          setDisplay(Math.round(eased * value))
          if (t < 1) frame = requestAnimationFrame(step)
        }
        setDisplay(0)
        frame = requestAnimationFrame(step)
      },
      { threshold: 0.5 },
    )
    observer.observe(node)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value])

  const finalText = `${value}${suffix}`
  return (
    <span className="stat" ref={ref}>
      <span className="stat-sizer" aria-hidden="true">
        {finalText}
      </span>
      <span className="stat-num">
        {display}
        {suffix}
      </span>
    </span>
  )
}

export function CinemaHome({ onTone }: { onTone: (tone: "dark" | "light") => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const filmRef = useRef<HTMLElement>(null)
  const wordsRef = useRef<HTMLParagraphElement>(null)
  const picsRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [slide, setSlide] = useState(0)
  const [feature, setFeature] = useState(0)
  const [service, setService] = useState(0)
  const [filmOpen, setFilmOpen] = useState(false)
  const [filmPlaying, setFilmPlaying] = useState(false)
  const filmDialogRef = useRef<HTMLDivElement>(null)
  const closeFilmBtn = useRef<HTMLButtonElement>(null)
  const filmPlayBtn = useRef<HTMLButtonElement>(null)
  const filmReturnRef = useRef<HTMLButtonElement>(null)
  const [reduce, setReduce] = useState(false)
  const [tone, setTone] = useState<"dark" | "light">("dark")
  const featureRef = useRef(0)

  useEffect(() => {
    onTone(tone)
  }, [tone, onTone])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    root.classList.add("js")
    const id = requestAnimationFrame(() => root.classList.add("ready"))
    return () => cancelAnimationFrame(id)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => setReduce(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = true
    if (reduce) {
      video.pause()
      return
    }
    void video.play().catch(() => {})
  }, [reduce])

  useEffect(() => {
    if (reduce) return
    const id = window.setTimeout(() => setSlide((current) => (current + 1) % HERO_PICKS.length), SLIDE_MS)
    return () => window.clearTimeout(id)
  }, [slide, reduce])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const sections = [...root.querySelectorAll<HTMLElement>("[data-tone]")]
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const next = (entry.target as HTMLElement).dataset.tone
          if (next === "dark" || next === "light") setTone(next)
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("in")
          reveal.unobserve(entry.target)
        }
      },
      { threshold: 0.15 },
    )
    root.querySelectorAll(".rv, .pics a").forEach((el) => reveal.observe(el))
    return () => reveal.disconnect()
  }, [])

  useEffect(() => {
    const words = wordsRef.current
    const pics = picsRef.current
    const frame = frameRef.current
    const film = filmRef.current
    if (!words || !pics || !frame || !film) return
    const wordEls = [...words.querySelectorAll<HTMLElement>(".w")]
    let raf = 0
    const update = () => {
      if (!reduce) {
        const rect = words.getBoundingClientRect()
        const progress = Math.min(
          1,
          Math.max(0, (window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.35)),
        )
        const count = Math.round(progress * wordEls.length)
        wordEls.forEach((word, index) => word.classList.toggle("lit", index < count))

        if (window.innerWidth > 900) {
          const filmRect = film.getBoundingClientRect()
          const p = Math.min(1, Math.max(0, (window.innerHeight - filmRect.top) / (window.innerHeight * 1.2)))
          const eased = 1 - Math.pow(1 - p, 3)
          frame.style.setProperty("--i", `${18 * (1 - eased)}%`)
          frame.style.setProperty("--j", `${22 * (1 - eased)}%`)
          frame.style.setProperty("--r", `${6 * (1 - eased)}px`)
        }
      }

      let best = 0
      let bestDistance = Number.POSITIVE_INFINITY
      pics.querySelectorAll<HTMLAnchorElement>("a").forEach((anchor) => {
        const box = anchor.getBoundingClientRect()
        const distance = Math.abs(box.top + box.height / 2 - window.innerHeight / 2)
        if (distance < bestDistance) {
          bestDistance = distance
          best = Number(anchor.dataset.feature)
        }
      })
      if (best !== featureRef.current) {
        featureRef.current = best
        setFeature(best)
      }
    }
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [reduce])

  function openFilm(opener: HTMLButtonElement) {
    filmReturnRef.current = opener
    setFilmPlaying(!reduce)
    setFilmOpen(true)
  }

  function closeFilm() {
    setFilmOpen(false)
    setFilmPlaying(false)
  }

  useEffect(() => {
    if (!filmOpen) return
    const dialog = filmDialogRef.current
    if (!dialog) return
    const inerted: HTMLElement[] = []
    let node: HTMLElement | null = dialog
    while (node.parentElement && node.parentElement !== document.body) {
      const parent = node.parentElement
      for (const child of parent.children) {
        if (child !== node && child instanceof HTMLElement && !child.hasAttribute("inert")) {
          child.setAttribute("inert", "")
          inerted.push(child)
        }
      }
      node = parent
    }
    const html = document.documentElement
    const prevBody = document.body.style.overflow
    const prevHtml = html.style.overflow
    document.body.style.overflow = "hidden"
    html.style.overflow = "hidden"
    ;(filmPlayBtn.current ?? closeFilmBtn.current)?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeFilm()
        return
      }
      if (event.key !== "Tab") return
      const focusable = [...dialog.querySelectorAll<HTMLElement>("button, iframe, a[href], [tabindex]:not([tabindex='-1'])")]
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    const onFocus = (event: FocusEvent) => {
      if (dialog.contains(event.target as Node)) return
      ;(filmPlayBtn.current ?? closeFilmBtn.current)?.focus()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("focusin", onFocus)
    return () => {
      inerted.forEach((el) => el.removeAttribute("inert"))
      document.body.style.overflow = prevBody
      html.style.overflow = prevHtml
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("focusin", onFocus)
      filmReturnRef.current?.focus()
      filmReturnRef.current = null
    }
  }, [filmOpen])

  const hero = HERO_PICKS[slide]
  const featured = FEATURED[feature]
  const half = Math.ceil(CINEMA_IMAGES.length / 2)
  const rowA = CINEMA_IMAGES.slice(0, half)
  const rowB = CINEMA_IMAGES.slice(half)
  const picRows: { src: string; projectName: string; featureIndex: number; url: string }[] = []
  FEATURED.forEach((project, featureIndex) => {
    project.photos.slice(0, 2).forEach((photo) => {
      picRows.push({
        src: photoSrc(photo),
        projectName: project.name,
        featureIndex,
        url: projectUrl(project.slug),
      })
    })
  })
  return (
    <div className="cinema" ref={rootRef} data-tone={tone}>
      <section className="hero" data-tone="dark" aria-roledescription="carousel" aria-label="Selected projects">
        <div>
          {HERO_PICKS.map((project, index) => (
            <div className={index === slide ? "slide on" : "slide"} key={project.slug}>
              <img
                src={photoSrc(project.photos[0])}
                alt={index === slide ? project.name : ""}
                fetchPriority={index === 0 ? "high" : "auto"}
              />
            </div>
          ))}
        </div>
        <div className="copy pad">
          <div>
            <h1>
              <span className="ln">
                <span>America's</span>
              </span>
              <span className="ln">
                <span>Millwork</span>
              </span>
            </h1>
          </div>
          <div className="now">
            <a className="pname" href={projectUrl(hero.slug)}>
              <HeroProjectName name={hero.name} />
            </a>
            <div className="pmeta">{slideMeta(hero)}</div>
            <div className="bars">
              {HERO_PICKS.map((project, index) => (
                <button
                  key={project.slug}
                  type="button"
                  className={index === slide ? "on" : index < slide ? "done" : undefined}
                  aria-label={`Show ${project.name}`}
                  aria-current={index === slide ? "true" : undefined}
                  onClick={() => setSlide(index)}
                >
                  <i />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="statement pad" data-tone="dark">
        <div className="lbl" style={{ marginBottom: 28 }}>
          About us
        </div>
        <p className="lead" ref={wordsRef}>
          {WORDS.map((word, index) => (
            <span className="w" key={`${word}-${index}`}>
              {word}
              {/* Keep the last two words together so the line never ends on "matters." */}
              {index < WORDS.length - 1 ? (word === "craftsmanship" ? "\u00A0" : " ") : ""}
            </span>
          ))}
        </p>
        <p className="support">{STATEMENT_SUPPORT}</p>
        <div className="row">
          <div className="figs">
            <div>
              <b>
                <StatCount value={23} suffix="+" />
              </b>
              <span>Years in business</span>
            </div>
            <div>
              <b>
                <StatCount value={5} suffix="" />
              </b>
              <span>States served</span>
            </div>
            <div>
              <b>
                <StatCount value={100} suffix="%" />
              </b>
              <span>Custom fabrication</span>
            </div>
          </div>
          <div className="actions">
            <button type="button" className="btn" onClick={(event) => openFilm(event.currentTarget)}>
              <PlayIcon small />
              Watch video
            </button>
            <a className="btn" href="/about/">
              Explore more →
            </a>
          </div>
        </div>
      </section>

      <div data-tone="light" id="work">
        <div className="day-head pad">
          <div>
            <div className="lbl" style={{ marginBottom: 18 }}>
              Selected work
            </div>
            <h2 className="rv">
              Built here.
              <br />
              Installed there.
            </h2>
          </div>
          <p className="rv">
            Eight projects from the portfolio. Scroll the photos, and the details stay with you.
          </p>
        </div>
        <section className="split pad" aria-label="Featured projects">
          <div className="info">
            <div className="count">
              <span>{pad(feature + 1)}</span>
              <span className="track">
                <i style={{ ["--p" as string]: (feature + 1) / FEATURED.length }} />
              </span>
              <span>{pad(FEATURED.length)}</span>
            </div>
            <div className="names">
              {FEATURED.map((project, index) => (
                <h3
                  key={project.slug}
                  className={index === feature ? "on" : index < feature ? "past" : undefined}
                  aria-hidden={index === feature ? undefined : true}
                >
                  {project.name}
                </h3>
              ))}
            </div>
            <dl>
              <dt>Work</dt>
              <dd>{featured.work}</dd>
              <dt>Scope</dt>
              <dd>{featured.scope}</dd>
            </dl>
            <a className="btn" href={projectUrl(featured.slug)}>
              View project →
            </a>
          </div>
          <div className="pics" ref={picsRef}>
            {picRows.map((row) => (
              <a key={row.src} href={row.url} data-feature={row.featureIndex}>
                <img loading="lazy" src={row.src} alt={row.projectName} />
                <span className="tag">{row.projectName}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="rows" aria-label="Project photographs">
          <Marquee images={rowA} />
          <Marquee images={rowB} reverse />
          <div className="pad more">
            <a className="btn" href="/portfolio/all/">
              View the full portfolio →
            </a>
          </div>
        </section>

        <section className="svc pad" aria-label="Services">
          <div>
            <div className="lbl" style={{ marginBottom: 24 }}>
              Services
            </div>
            <ol>
              {CINEMA_SERVICES.map((item, index) => (
                <li key={item.name}>
                  <a
                    href={item.url}
                    className={index === service ? "on" : undefined}
                    onMouseEnter={() => setService(index)}
                    onFocus={() => setService(index)}
                  >
                    {item.name}
                    <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
          <div className="vis">
            {CINEMA_SERVICES.map((item, index) => (
              <img
                key={item.name}
                src={photoSrc(item.photo)}
                alt=""
                className={index === service ? "on" : undefined}
              />
            ))}
          </div>
        </section>
      </div>

      <section className="film" id="film" data-tone="dark" ref={filmRef}>
        <div className="stick">
          <div className="frame" ref={frameRef}>
            {reduce ? (
              <img className="poster" src="/media/home/plant.jpg" alt="American Millwork & Cabinetry plant in the Lehigh Valley, PA" />
            ) : (
              <video
                ref={videoRef}
                src="/media/home/plant.mp4"
                poster="/media/home/plant.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="American Millwork & Cabinetry plant in the Lehigh Valley, PA"
              />
            )}
            <div className="over">
              <div>
                <h2>
                  One shop.
                  <br />
                  Every detail.
                </h2>
                <p>Lehigh Valley, PA · Annapolis, MD · Installed across the Northeast</p>
                <button type="button" className="film-cta" onClick={(event) => openFilm(event.currentTarget)}>
                  <PlayIcon />
                  Watch the brand film
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-tone="dark" className="bg-dark-950">
        <ClosingCta dark lines={TAGLINE_LINES.D} />
      </section>

      {filmOpen ? (
        <div
          className="film-box"
          role="dialog"
          aria-modal="true"
          aria-label={BRAND_TITLE}
          ref={filmDialogRef}
          onClick={closeFilm}
        >
          <button
            ref={closeFilmBtn}
            className="x"
            type="button"
            aria-label="Close"
            onClick={(event) => {
              event.stopPropagation()
              closeFilm()
            }}
          >
            ✕
          </button>
          <div className="frame" onClick={(event) => event.stopPropagation()}>
            <img src={AMC_FILM_POSTER} alt="" />
            {filmPlaying ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${AMC_FILM_ID}?autoplay=1&controls=1&rel=0&modestbranding=1&playsinline=1`}
                title={BRAND_TITLE}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <button
                ref={filmPlayBtn}
                type="button"
                className="poster-play"
                aria-label={`Play video: ${BRAND_TITLE}`}
                onClick={() => setFilmPlaying(true)}
              >
                <span className="mark">
                  <PlayIcon />
                </span>
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}

function PlayIcon({ small = false }: { small?: boolean }) {
  return (
    <svg width={small ? 10 : 14} height={small ? 12 : 16} viewBox="0 0 22 26" fill="currentColor" aria-hidden="true">
      <path d="M22 13 0 26V0z" />
    </svg>
  )
}

function Marquee({ images, reverse = false }: { images: CinemaImage[]; reverse?: boolean }) {
  const tiles = (copy: "a" | "b") =>
    images.map((image) => (
      <a key={`${copy}-${image.src}`} href={projectUrl(image.project.slug)} aria-hidden={copy === "b" ? true : undefined} tabIndex={copy === "b" ? -1 : undefined}>
        <img loading="lazy" src={image.src} alt={copy === "a" ? image.project.name : ""} />
      </a>
    ))
  return (
    <div className={reverse ? "m rev" : "m"}>
      <div className="t">
        {tiles("a")}
        {tiles("b")}
      </div>
    </div>
  )
}
