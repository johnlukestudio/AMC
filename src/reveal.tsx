import { useLayoutEffect, useRef, type ReactNode } from "react"

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Light every word once the quote is in view. Unlit words stay readable after that. */
export function WordReveal({
  text,
  className = "",
}: {
  text: string
  className?: string
}) {
  const ref = useRef<HTMLQuoteElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    const words = [...el.querySelectorAll<HTMLElement>(".w")]
    el.classList.add("is-armed")
    let frame = 0
    const update = () => {
      const rect = el.getBoundingClientRect()
      // Light the full quote as soon as it enters the viewport so the last
      // words never hang at 16% opacity mid-scroll.
      const inView = rect.bottom > 0 && rect.top < window.innerHeight
      if (inView) {
        words.forEach((word) => word.classList.add("lit"))
        return
      }
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.35)),
      )
      const count = Math.round(progress * words.length)
      words.forEach((word, index) => word.classList.toggle("lit", index < count))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [text])

  const words = text.split(" ")
  return (
    <blockquote ref={ref} className={`word-reveal ${className}`}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="w">
          {word}
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </blockquote>
  )
}

/** Rise used by the homepage blocks, with a per-item delay so columns follow the quote. */
export function Stagger({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || reduceMotion()) return
    el.classList.add("is-armed")
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        el.classList.add("is-in")
        observer.disconnect()
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className={`stagger ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}
