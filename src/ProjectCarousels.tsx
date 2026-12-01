import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { PortfolioImage } from "./PortfolioImage"
import { portfolioSources } from "./portfolio-photos"
import type { Project, ProjectImage } from "./projects"

/** Native horizontal scroller with snap, plus buttons, arrow keys and mouse drag. Touch swipes natively. */
function useSnapScroller(count: number) {
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [atEnd, setAtEnd] = useState(false)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const slides = () => [...(scroller.current?.children ?? [])] as HTMLElement[]

  const nearest = useCallback(() => {
    const el = scroller.current
    if (!el) return 0
    let best = 0
    let bestDistance = Number.POSITIVE_INFINITY
    slides().forEach((slide, i) => {
      const distance = Math.abs(slide.offsetLeft - el.scrollLeft)
      if (distance < bestDistance) {
        bestDistance = distance
        best = i
      }
    })
    return best
  }, [])

  /** Last slide the scroller can actually bring to its left edge. Past it, the row is already at its end. */
  const lastStop = () => {
    const el = scroller.current
    if (!el) return 0
    const max = el.scrollWidth - el.clientWidth + 4
    let last = 0
    slides().forEach((slide, i) => {
      if (slide.offsetLeft <= max) last = i
    })
    return last
  }

  const go = useCallback(
    (next: number) => {
      const el = scroller.current
      if (!el || count === 0) return
      const i = (next + count) % count
      const target = slides()[i]
      if (target) el.scrollTo({ left: target.offsetLeft, behavior: "smooth" })
      setIndex(i)
    },
    [count],
  )

  /** Next wraps to the start once the last card is in view; previous wraps to the end. */
  const step = (direction: 1 | -1) => {
    const last = lastStop()
    const current = Math.min(index, last)
    if (direction === 1) return go(current >= last ? 0 : current + 1)
    go(current <= 0 ? last : current - 1)
  }

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!drag.current) setIndex(nearest())
        setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
      })
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("scroll", onScroll)
    }
  }, [nearest])

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault()
      step(1)
    } else if (event.key === "ArrowLeft") {
      event.preventDefault()
      step(-1)
    }
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = scroller.current
    if (!el || event.pointerType !== "mouse" || event.button !== 0) return
    drag.current = { x: event.clientX, left: el.scrollLeft, moved: false }
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = scroller.current
    const state = drag.current
    if (!el || !state) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) < 6) return
    if (!state.moved) {
      state.moved = true
      el.setPointerCapture(event.pointerId)
      el.style.scrollSnapType = "none"
      el.style.scrollBehavior = "auto"
    }
    el.scrollLeft = state.left - dx
  }
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = scroller.current
    const state = drag.current
    drag.current = null
    if (!el || !state?.moved) return
    if (el.hasPointerCapture(event.pointerId)) el.releasePointerCapture(event.pointerId)
    const i = nearest()
    el.style.scrollSnapType = ""
    el.style.scrollBehavior = ""
    go(i)
    const swallow = (click: MouseEvent) => {
      click.preventDefault()
      click.stopPropagation()
    }
    el.addEventListener("click", swallow, { capture: true, once: true })
    window.setTimeout(() => el.removeEventListener("click", swallow, { capture: true }), 0)
  }

  return {
    scroller,
    index,
    atEnd,
    step,
    onKeyDown,
    dragHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
  }
}

function ArrowButton({
  direction,
  label,
  onClick,
}: {
  direction: "prev" | "next"
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-12 items-center justify-center rounded-full border border-black/30 text-black transition-colors duration-300 hover:border-black hover:bg-black hover:text-white"
    >
      <span aria-hidden="true" className="text-body1-s">
        {direction === "prev" ? "←" : "→"}
      </span>
    </button>
  )
}

function pad(n: number) {
  return String(n).padStart(2, "0")
}

/**
 * Project photos in one swipeable row. Every slide keeps its own proportions at one height,
 * and no photo is drawn larger than its file.
 */
export function ProjectPhotoCarousel({
  name,
  photos,
  spaced = true,
}: {
  name: string
  photos: ProjectImage[]
  spaced?: boolean
}) {
  const count = photos.length
  const { scroller, index, atEnd, step, onKeyDown, dragHandlers } = useSnapScroller(count)
  if (count === 0) return null
  const shown = atEnd ? count : index + 1

  return (
    <section
      className={`${spaced ? "mt-20 md:mt-28" : ""} outline-none [container-type:inline-size]`}
      aria-roledescription="carousel"
      aria-label={`${name} photographs`}
      tabIndex={count > 1 ? 0 : -1}
      onKeyDown={count > 1 ? onKeyDown : undefined}
    >
      <div
        ref={scroller}
        {...(count > 1 ? dragHandlers : {})}
        className={`relative flex snap-x snap-mandatory items-center gap-2.5 overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          count > 1 ? "cursor-grab active:cursor-grabbing" : ""
        }`}
      >
        {photos.map((photo, i) => {
          const { width, height } = portfolioSources(photo.src)
          return (
            <div
              key={photo.src}
              className="shrink-0 snap-start overflow-hidden bg-black/5"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              style={{
                aspectRatio: `${width} / ${height}`,
                height: `min(clamp(260px, 56vw, 78vh), ${height}px, ${(100 * height) / width}cqw)`,
              }}
            >
              <PortfolioImage
                id={photo.src}
                alt={photo.alt}
                sizes="(min-width: 768px) 80vw, 100vw"
                pictureClassName="block size-full"
                className="pointer-events-none size-full select-none object-cover"
                loading={i < 2 ? "eager" : "lazy"}
                draggable={false}
              />
            </div>
          )
        })}
      </div>
      {count > 1 && (
        <div className="mt-5 flex items-center justify-between gap-6">
          <p className="kicker text-black/60" aria-live="polite">
            {pad(shown)} / {pad(count)}
          </p>
          <div className="flex gap-2.5">
            <ArrowButton direction="prev" label="Previous photo" onClick={() => step(-1)} />
            <ArrowButton direction="next" label="Next photo" onClick={() => step(1)} />
          </div>
        </div>
      )}
    </section>
  )
}

const CATEGORY_LABELS: Record<string, string> = {
  millwork: "Architectural millwork",
  casework: "Casework",
  acoustics: "Acoustics",
}

/** Three project cards across on desktop, two on tablets, one and a peek on phones. */
export function MoreProjectsCarousel({ projects }: { projects: Project[] }) {
  const count = projects.length
  const { scroller, step, onKeyDown, dragHandlers } = useSnapScroller(count)
  if (count === 0) return null

  return (
    <section
      className="mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32"
      aria-roledescription="carousel"
      aria-label="More projects"
    >
      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-black/15 pb-8 pt-16 md:pb-10 md:pt-20">
        <div>
          <p className="kicker mb-3 text-black/50">More projects</p>
          <h2 className="text-h3-s leading-[1.1] tracking-[-0.02em] md:text-h3-m xl:text-h3-l">View more</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href="/portfolio/all/"
            className="mr-2 inline-flex items-center justify-center rounded-full border border-black px-6 py-[10px] text-caption-s uppercase tracking-wide text-black transition-colors duration-300 hover:bg-black hover:text-white"
          >
            All projects
          </a>
          <ArrowButton direction="prev" label="Previous projects" onClick={() => step(-1)} />
          <ArrowButton direction="next" label="Next projects" onClick={() => step(1)} />
        </div>
      </div>
      <div
        ref={scroller}
        tabIndex={0}
        onKeyDown={onKeyDown}
        {...dragHandlers}
        className="relative flex cursor-grab snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth outline-none [scrollbar-width:none] active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((project) => (
          <a
            key={project.slug}
            href={`/portfolio/project/${project.slug}/`}
            draggable={false}
            className="group block w-[85%] shrink-0 snap-start sm:w-[calc((100%-0.625rem)/2)] lg:w-[calc((100%-1.25rem)/3)]"
          >
            <div className="aspect-[4/3] overflow-hidden bg-black/5">
              <PortfolioImage
                id={project.image}
                alt={project.alt}
                sizes="(min-width: 1830px) 560px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
                pictureClassName="block size-full"
                className="pointer-events-none size-full select-none object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                draggable={false}
              />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="text-h4-m leading-tight tracking-[-0.01em]">{project.name}</h3>
              <span aria-hidden="true" className="text-body2-s transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
            <p className="kicker mt-1 text-black/50">
              {project.categories.map((c) => CATEGORY_LABELS[c] ?? c).join(" · ")}
            </p>
          </a>
        ))}
      </div>
    </section>
  )
}
