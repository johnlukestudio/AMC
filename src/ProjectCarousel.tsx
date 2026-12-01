import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { PortfolioImage } from "./PortfolioImage"
import type { PortfolioPhotoId } from "./portfolio-photos"

export type Slide = { id: PortfolioPhotoId; alt: string }

export function ProjectCarousel({
  slides,
  sizes,
  label,
  href,
  eager = false,
  frameClassName,
  veil = false,
  onIndex,
}: {
  slides: Slide[]
  sizes: string
  label: string
  href?: string
  eager?: boolean
  frameClassName: string
  veil?: boolean
  onIndex?: (index: number) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const many = slides.length > 1

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const onScroll = () => {
      const width = el.clientWidth || 1
      const next = Math.round(el.scrollLeft / width)
      setIndex(next)
      onIndex?.(next)
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  function go(next: number) {
    const el = scroller.current
    if (!el) return
    const count = slides.length
    const wrapped = (next + count) % count
    el.scrollTo({ left: wrapped * el.clientWidth, behavior: "smooth" })
  }

  function onKey(event: KeyboardEvent) {
    if (!many) return
    if (event.key === "ArrowRight") {
      event.preventDefault()
      go(index + 1)
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      go(index - 1)
    }
  }

  return (
    <div
      className={`relative overflow-hidden ${frameClassName}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} photos`}
      tabIndex={0}
      onKeyDown={onKey}
    >
      <div
        ref={scroller}
        className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => {
          const image = (
            <PortfolioImage
              id={slide.id}
              alt={slide.alt}
              sizes={sizes}
              pictureClassName="absolute inset-0 block size-full"
              className="size-full object-cover"
              loading={i === 0 && eager ? "eager" : "lazy"}
              fetchPriority={i === 0 && eager ? "high" : undefined}
            />
          )
          return href ? (
            <a key={slide.id} href={href} className="relative h-full min-w-full shrink-0 snap-start">
              {image}
            </a>
          ) : (
            <div key={slide.id} className="relative h-full min-w-full shrink-0 snap-start">
              {image}
            </div>
          )
        })}
      </div>
      {veil && <div className="pointer-events-none absolute inset-0 z-[1] bg-black/35" />}
      {many && (
        <>
          <button
            type="button"
            className="absolute top-1/2 left-3 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white md:inline-flex"
            aria-label="Previous photo"
            onClick={() => go(index - 1)}
          >
            ←
          </button>
          <button
            type="button"
            className="absolute top-1/2 right-3 z-20 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white md:inline-flex"
            aria-label="Next photo"
            onClick={() => go(index + 1)}
          >
            →
          </button>
          <p className="pointer-events-none absolute right-3 bottom-3 z-20 text-[13px] text-white tabular-nums">
            {index + 1} / {slides.length}
          </p>
        </>
      )}
    </div>
  )
}
