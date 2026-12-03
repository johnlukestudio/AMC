/** Closing band: a hairline rule, a staggered all-caps headline, and one outline button on the last line. */

/** Approved display lines. All-caps headlines keep these breaks. */
export const TAGLINE_LINES = {
  A: ["Made to be", "remembered."],
  B: ["Built with care.", "Built to last."],
  C: ["The detail is the", "difference."],
  D: ["Choose", "craftsmanship."],
} as const

export function ClosingCta({
  dark = false,
  lines,
  line1 = "Let's build",
  line2 = "something",
  line3 = "lasting.",
  label = "Get a quote",
  href = "/contact/",
}: {
  dark?: boolean
  lines?: readonly string[]
  line1?: string
  line2?: string
  line3?: string
  label?: string
  href?: string
}) {
  const rows = (lines ?? [line1, line2, line3]).filter((line) => line.length > 0)
  return (
    <section className={`mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32 ${dark ? "text-white" : ""}`}>
      <div className={`border-t pt-16 md:pt-20 ${dark ? "border-white/15" : "border-black/15"}`}>
        <h2 className="closing-cta-title text-h1-s uppercase leading-[0.95] tracking-[-0.04em] md:text-h1-m xl:text-h1-l">
          {rows.map((line, index) => {
            const last = index === rows.length - 1
            if (!last) {
              return (
                <span className={index === 0 ? "block" : "block md:pl-[18%]"} key={line}>
                  {line}
                </span>
              )
            }
            return (
              <span
                className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
                key={line}
              >
                {line}
                <a
                  href={href}
                  className={`mb-3 ml-auto inline-flex items-center justify-center rounded-full border px-6 py-[10px] text-caption-s uppercase tracking-wide transition-colors duration-300 ${
                    dark
                      ? "border-white text-white hover:bg-white hover:text-black"
                      : "border-black text-black hover:bg-black hover:text-white"
                  }`}
                >
                  {label}
                </a>
              </span>
            )
          })}
        </h2>
      </div>
    </section>
  )
}
