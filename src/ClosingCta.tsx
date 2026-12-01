/** Closing band used on /services/: a hairline rule, a staggered headline, and one outline button on the last line. */

export function ClosingCta({
  dark = false,
  line1 = "Let's build",
  line2 = "something",
  line3 = "lasting.",
  label = "Get a quote",
  href = "/contact/",
}: {
  dark?: boolean
  line1?: string
  line2?: string
  line3?: string
  label?: string
  href?: string
}) {
  return (
    <section className={`mx-auto max-w-[1750px] px-6 pb-24 md:px-10 md:pb-32 ${dark ? "text-white" : ""}`}>
      <div className={`border-t pt-16 md:pt-20 ${dark ? "border-white/15" : "border-black/15"}`}>
        <h2 className="text-h1-s uppercase leading-[0.95] tracking-[-0.04em] md:text-h1-m xl:text-h1-l">
          <span className="block">{line1}</span>
          <span className="block md:pl-[18%]">{line2}</span>
          <span className="flex flex-wrap items-end justify-between gap-6">
            {line3}
            <a
              href={href}
              className={`mb-3 inline-flex items-center justify-center rounded-full border px-6 py-[10px] text-caption-s uppercase tracking-wide transition-colors duration-300 ${
                dark
                  ? "border-white text-white hover:bg-white hover:text-black"
                  : "border-black text-black hover:bg-black hover:text-white"
              }`}
            >
              {label}
            </a>
          </span>
        </h2>
      </div>
    </section>
  )
}
