import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { trackFormSuccess } from "./analytics"

const FALLBACK =
  "We couldn't send that. Please try again, or email info@amcmillwork.com."
const CAPTCHA = "Please verify you are a person."

export function FormGuards({ form }: { form: "contact" | "careers" }) {
  const started = useRef(Math.floor(Date.now() / 1000))
  return (
    <>
      <input type="hidden" name="form" value={form} />
      <input type="hidden" name="started" value={started.current} />
      <div className="sr-only" aria-hidden="true">
        <label>
          Website
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </label>
      </div>
    </>
  )
}

export { FormCaptcha } from "./FormCaptcha"

export function FormError({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p
      role="alert"
      className="text-[14px] font-normal normal-case leading-snug tracking-normal text-gold-800"
    >
      {children}
    </p>
  )
}

function selectedPosition(form: HTMLFormElement): string | undefined {
  const chosen = form.querySelector<HTMLInputElement | HTMLSelectElement>(
    "select[name='position'], input[type='radio'][name='position']:checked",
  )
  const value = (chosen?.value ?? "").trim()
  if (!value || value.length > 80 || /[@\r\n<>]/.test(value)) return undefined
  return value
}

export function useSiteForm(invalid?: () => string) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [position, setPosition] = useState<string | undefined>(undefined)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const problem = invalid?.() ?? ""
    if (problem) {
      setError(problem)
      return
    }
    const payload = String(new FormData(event.currentTarget).get("altcha") || "")
    if (!payload.trim()) {
      setError(CAPTCHA)
      return
    }
    const form = event.currentTarget
    setError("")
    setPending(true)
    try {
      const response = await fetch("/forms/send.php", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
      let data: { ok?: boolean; error?: string } | null = null
      try {
        data = await response.json()
      } catch {
        data = null
      }
      if (!response.ok || !data?.ok) {
        setError(data?.error || FALLBACK)
        return
      }
      setPosition(selectedPosition(form))
      setSent(true)
    } catch {
      setError(FALLBACK)
    } finally {
      setPending(false)
    }
  }

  function reset() {
    setSent(false)
    setError("")
    setPending(false)
    setPosition(undefined)
  }

  return { sent, error, pending, onSubmit, reset, position }
}

const PHONE_HREF = "tel:+16109650040"

export function FormSent({
  kind,
  position,
  onReset,
}: {
  kind: "contact" | "careers"
  position?: string
  onReset: () => void
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const reported = useRef(false)
  useEffect(() => {
    if (!reported.current) {
      reported.current = true
      trackFormSuccess(kind, position)
    }
    const node = cardRef.current
    const card = node?.closest("[data-form-card]") ?? node
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (card) {
      const headerOffset = 104
      const top = card.getBoundingClientRect().top + window.scrollY - headerOffset
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" })
    }
    headingRef.current?.focus({ preventScroll: true })
  }, [kind, position])

  const headline = kind === "careers" ? "Application received" : "Message sent"
  const body =
    kind === "careers"
      ? "Thanks for applying. Our team will get back to you shortly."
      : "Thanks for reaching out. Our team will get back to you shortly."
  const again = kind === "careers" ? "Submit another application" : "Send another message"

  return (
    <div ref={cardRef} className="form-sent" role="status">
      <span className="flex size-11 items-center justify-center rounded-full bg-gold-600 text-white md:size-12">
        <svg className="size-[22px] md:size-6" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12.5 9.5 17 19 7"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <p className="kicker mt-6 text-black/50">Thank you</p>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="form-sent-title mt-3 text-[32px] font-medium leading-[1.15] tracking-normal text-dark-950 md:text-[36px]"
      >
        {headline}
      </h2>
      <p className="mt-4 max-w-[36ch] text-body1-s leading-[1.6] tracking-normal text-black/70">
        {body}
      </p>
      <p className="mt-6 text-[14px] font-normal normal-case leading-snug tracking-normal text-black/60">
        For an urgent question, call{" "}
        <a
          href={PHONE_HREF}
          className="whitespace-nowrap text-dark-950 underline underline-offset-4"
        >
          (610) 965-0040
        </a>
        .
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-8 text-[14px] font-normal normal-case leading-snug tracking-normal text-black/55 underline underline-offset-4 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-200"
      >
        {again}
      </button>
    </div>
  )
}
