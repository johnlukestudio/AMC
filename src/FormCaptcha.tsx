import { useId, useState } from "react"
import { altchaPayload, sha256Hex, type AltchaChallenge } from "./altcha"

const HINT = "altcha-hint"

async function solve(challenge: AltchaChallenge): Promise<number | null> {
  const max = challenge.maxnumber
  if (!Number.isInteger(max) || max < 1 || max > 1000000) return null
  for (let number = 1; number <= max; number++) {
    if (sha256Hex(challenge.salt + number) === challenge.challenge) return number
    if (number % 400 === 0) await new Promise((resolve) => setTimeout(resolve, 0))
  }
  return null
}

export function FormCaptcha() {
  const hintId = useId()
  const [payload, setPayload] = useState("")
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle")
  const done = status === "done"
  const working = status === "working"

  async function start() {
    if (working || done) return
    setStatus("working")
    setPayload("")
    try {
      const response = await fetch("/forms/challenge.php", {
        headers: { Accept: "application/json" },
      })
      if (!response.ok) throw new Error("challenge")
      const challenge = (await response.json()) as AltchaChallenge
      if (challenge.algorithm !== "SHA-256" || !challenge.challenge || !challenge.salt) {
        throw new Error("challenge")
      }
      const number = await solve(challenge)
      if (number == null) throw new Error("solve")
      setPayload(altchaPayload(challenge, number))
      setStatus("done")
    } catch {
      setPayload("")
      setStatus("error")
    }
  }

  const label = done ? "Verified" : working ? "Checking…" : "Verify you are a person"
  const hint = done
    ? "Check complete."
    : status === "error"
      ? "That check did not finish. Try again."
      : "Required before sending."

  return (
    <div>
      <input type="hidden" name="altcha" value={payload} />
      <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-black/20 bg-white px-4 py-3 text-black transition hover:border-black/40 has-[:focus-visible]:border-dark-950 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-green-100">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-black"
          checked={done}
          disabled={working || done}
          aria-busy={working}
          aria-describedby={hintId || HINT}
          onChange={() => {
            if (!done && !working) void start()
          }}
        />
        <span>
          <span className="block text-[14px] font-normal normal-case leading-snug tracking-normal">
            {label}
          </span>
          <span
            id={hintId || HINT}
            role="status"
            className="mt-0.5 block text-[14px] font-normal normal-case leading-snug tracking-normal text-black/50"
          >
            {hint}
          </span>
        </span>
      </label>
    </div>
  )
}
