import { useLayoutEffect, useRef, useState } from "react"
import {
  ANNAPOLIS_PIN,
  NORTHEAST_STATES,
  NORTHEAST_VIEW,
  PLANT_PIN,
  PROJECT_DOTS,
} from "./northeast-map-data"

const reduceMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const SERVED = [
  "Pennsylvania",
  "New Jersey",
  "New York",
  "Delaware",
  "Maryland",
]

/* Mobile frames the five served states. Desktop keeps the wider neighbor context. */
const TIGHT_FRAME = { x: 240, y: 8, w: 680, h: 670 }

export function NortheastMap() {
  const ref = useRef<HTMLDivElement>(null)
  const [tight, setTight] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches,
  )
  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const apply = () => setTight(mq.matches)
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])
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
      { threshold: 0.25 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { width, height } = NORTHEAST_VIEW
  const frame = tight ? TIGHT_FRAME : { x: 0, y: 0, w: width, h: height }
  const pinStyle = (pin: { x: number; y: number }) => ({
    left: `${((pin.x - frame.x) / frame.w) * 100}%`,
    top: `${((pin.y - frame.y) / frame.h) * 100}%`,
  })
  return (
    <div ref={ref} className="ne-reveal">
      <div className="relative max-md:-mx-6">
        <svg
          id="northeast-map"
          viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
          width={frame.w}
          height={frame.h}
          className="block h-auto w-full"
          role="img"
          aria-labelledby="northeast-map-title northeast-map-desc"
        >
          <title id="northeast-map-title">Northeast service area</title>
          <desc id="northeast-map-desc">
            Pennsylvania, New Jersey, New York, Delaware, and Maryland are the
            states American Millwork and Cabinetry serves. Neighboring states
            are lighter. A pin marks the Lehigh Valley plant at 840 Broad St,
            and dots mark selected projects.
          </desc>
          {NORTHEAST_STATES.map((state, index) => (
            <path
              key={state.id}
              d={state.d}
              className="ne-piece"
              style={{ transitionDelay: `${index * 35}ms` }}
              fill={state.served ? "#1e1e1e" : "#d0cec4"}
              stroke="#f6f6f4"
              strokeWidth={1.25}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            >
              <title>
                {state.name}
                {state.served ? ", served" : ""}
              </title>
            </path>
          ))}
          {PROJECT_DOTS.map((dot) => (
            <circle
              key={dot.name}
              className="ne-piece"
              style={{ transitionDelay: "520ms" }}
              cx={dot.x}
              cy={dot.y}
              r={3.5}
              fill="#f6f6f4"
              stroke="#c19b28"
              strokeWidth={1.25}
              vectorEffect="non-scaling-stroke"
            >
              <title>{dot.name}</title>
            </circle>
          ))}
          <circle
            className="ne-piece"
            style={{ transitionDelay: "640ms" }}
            cx={ANNAPOLIS_PIN.x}
            cy={ANNAPOLIS_PIN.y}
            r={5}
            fill="none"
            stroke="#c19b28"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
          >
            <title>Annapolis, Maryland office</title>
          </circle>
          <g className="ne-piece" style={{ transitionDelay: "680ms" }}>
            <circle cx={PLANT_PIN.x} cy={PLANT_PIN.y} r={9} fill="#c19b28" />
            <circle cx={PLANT_PIN.x} cy={PLANT_PIN.y} r={3.4} fill="#f6f6f4" />
            <title>Lehigh Valley, PA plant, 840 Broad St</title>
          </g>
        </svg>
        <p
          className="ne-piece pointer-events-none absolute max-w-[140px] -translate-x-full -translate-y-[115%] pr-2.5 text-right text-white"
          style={{
            ...pinStyle(PLANT_PIN),
            transitionDelay: "680ms",
          }}
        >
          <span className="block text-caption-s leading-tight">
            Lehigh Valley, PA
          </span>
          <span className="mt-1 block text-[12px] font-normal leading-tight text-white/75">
            840 Broad St
          </span>
        </p>
        <p
          className="ne-piece pointer-events-none absolute -translate-x-1/2 -translate-y-[150%] whitespace-nowrap rounded-full bg-green-50 px-2 py-1 text-[12px] font-normal leading-none text-dark-950"
          style={{
            ...pinStyle(ANNAPOLIS_PIN),
            transitionDelay: "640ms",
          }}
        >
          Annapolis, MD
        </p>
      </div>
      <ul
        className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] font-normal leading-none text-black/65"
        aria-hidden="true"
      >
        <li className="flex items-center gap-2">
          <span className="size-2.5 bg-dark-950" />
          States we serve
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 bg-green-200" />
          Neighboring states
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2 rounded-full border border-gold-600 bg-green-50" />
          Projects
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full border border-gold-600" />
          Office
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-gold-600" />
          Plant
        </li>
      </ul>
      <p className="sr-only">Served states: {SERVED.join(", ")}.</p>
    </div>
  )
}
