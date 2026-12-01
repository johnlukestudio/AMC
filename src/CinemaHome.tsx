import { useEffect, useLayoutEffect, useRef, useState } from "react"
import "./cinema.css"
import {
  CINEMA_IMAGES,
  CINEMA_SERVICES,
  FEATURED,
  HERO_PICKS,
  STATEMENT,
  photoSrc,
  projectUrl,
  type CinemaImage,
  type CinemaProject,
} from "./cinema-data"
import { projectBySlug } from "./projects"

const WORDS = STATEMENT.split(" ")
const SLIDE_MS = 6500
const MOSAIC_INDEXES = [1, 5, 18, 9, 22, 13]

function pad(n: number) {
  return String(n).padStart(2, "0")
}

/** City, ST from the project record. Nothing is inferred from the name. */
function projectLocation(slug: string) {
  const record = projectBySlug(slug)
  return record?.details?.find((item) => item.label === "Location")?.value
}

function slideMeta(project: CinemaProject) {
  const location = projectLocation(project.slug)
  return location ? `${project.work} · ${location}` : project.work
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
  const [lightbox, setLightbox] = useState<number | null>(null)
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

  useEffect(() => {
    if (lightbox == null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(null)
      if (event.key === "ArrowLeft")
        setLightbox((current) => (current == null ? current : (current - 1 + CINEMA_IMAGES.length) % CINEMA_IMAGES.length))
      if (event.key === "ArrowRight")
        setLightbox((current) => (current == null ? current : (current + 1) % CINEMA_IMAGES.length))
    }
    document.body.style.overflow = "hidden"
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", onKey)
    }
  }, [lightbox])

  const hero = HERO_PICKS[slide]
  const featured = FEATURED[feature]
  const half = Math.ceil(CINEMA_IMAGES.length / 2)
  const rowA = CINEMA_IMAGES.slice(0, half)
  const rowB = CINEMA_IMAGES.slice(half)
  const mosaic = MOSAIC_INDEXES.map((index) => CINEMA_IMAGES[index]).filter(Boolean)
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
  const openImage = lightbox == null ? null : CINEMA_IMAGES[lightbox]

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
            <p className="sub">
              Custom architectural millwork, casework, acoustical products and countertops, built in our Lehigh Valley shop since 2002.
            </p>
          </div>
          <div className="now">
            <a className="pname" href={projectUrl(hero.slug)}>
              {hero.name}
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
        <p ref={wordsRef}>
          {WORDS.map((word, index) => (
            <span className="w" key={`${word}-${index}`}>
              {word}
              {index < WORDS.length - 1 ? " " : ""}
            </span>
          ))}
        </p>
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
          <a className="btn" href="/about/">
            Explore more →
          </a>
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
            Six projects from the portfolio. Scroll the photos, and the details stay with you.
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
              <dt>Year</dt>
              <dd>{featured.year}</dd>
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
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pad" data-tone="dark">
        <div className="mosaic-h">
          <h2 className="rv">Up close.</h2>
          <a className="btn" href="/portfolio/all/">
            All projects →
          </a>
        </div>
        <div className="mosaic">
          {mosaic.map((image) => {
            const index = CINEMA_IMAGES.indexOf(image)
            return (
              <a
                key={image.src + index}
                href={projectUrl(image.project.slug)}
                onClick={(event) => {
                  event.preventDefault()
                  setLightbox(index)
                }}
              >
                <img loading="lazy" src={image.src} alt={image.project.name} />
                <div className="cap">
                  <span>{image.project.name}</span>
                  <em>{image.project.work}</em>
                </div>
              </a>
            )
          })}
        </div>
      </section>

      <section className="close pad" data-tone="dark">
        <div className="lbl" style={{ marginBottom: 24 }}>
          Start a project
        </div>
        <h2>
          Let's build
          <br />
          something lasting.
        </h2>
        <div className="cta">
          <a className="btn gold" href="/contact/">
            Contact us →
          </a>
          <a className="btn" href="mailto:info@amcmillwork.com">
            info@amcmillwork.com
          </a>
        </div>
      </section>

      {openImage ? (
        <div className="lb on" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <img src={openImage.src} alt={openImage.project.name} />
          <div className="meta">
            <b>{openImage.project.name}</b>
            <span>
              {openImage.project.work} · {openImage.project.year} · {(lightbox ?? 0) + 1} / {CINEMA_IMAGES.length}
            </span>
          </div>
          <button className="x" type="button" aria-label="Close" onClick={() => setLightbox(null)}>
            ✕
          </button>
          <button
            className="p"
            type="button"
            aria-label="Previous"
            onClick={() => setLightbox((current) => (current == null ? 0 : (current - 1 + CINEMA_IMAGES.length) % CINEMA_IMAGES.length))}
          >
            ←
          </button>
          <button
            className="n"
            type="button"
            aria-label="Next"
            onClick={() => setLightbox((current) => (current == null ? 0 : (current + 1) % CINEMA_IMAGES.length))}
          >
            →
          </button>
          <a className="btn go" href={projectUrl(openImage.project.slug)}>
            Open project →
          </a>
        </div>
      ) : null}
    </div>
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
