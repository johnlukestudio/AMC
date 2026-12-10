import { useRef, useState, type FormEvent, type ReactNode } from "react"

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

export function useSiteForm(invalid?: () => string) {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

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
    setError("")
    setPending(true)
    try {
      const response = await fetch("/forms/send.php", {
        method: "POST",
        body: new FormData(event.currentTarget),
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
      setSent(true)
    } catch {
      setError(FALLBACK)
    } finally {
      setPending(false)
    }
  }

  return { sent, error, pending, onSubmit }
}
