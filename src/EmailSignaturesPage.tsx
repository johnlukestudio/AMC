import { useEffect, useRef, useState } from "react"
import {
  EMAIL_SIGNATURES,
  signatureHtml,
  type EmailSignature,
} from "./data/signatures"

const COPY_RESET_MS = 2000

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M20 6 9 17 4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Preview only. Removes prefers-color-scheme: dark blocks so a dark OS does not
 * restyle the signature on this light page. The copied file is left unchanged.
 */
function previewHtml(source: string): string {
  const query = /@media\s*\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi
  let html = source
  let match: RegExpExecArray | null
  while ((match = query.exec(html))) {
    const open = html.indexOf("{", match.index + match[0].length)
    if (open < 0) break
    let depth = 0
    let end = open
    for (; end < html.length; end += 1) {
      if (html[end] === "{") depth += 1
      else if (html[end] === "}") {
        depth -= 1
        if (depth === 0) {
          end += 1
          break
        }
      }
    }
    html = html.slice(0, match.index) + html.slice(end)
    query.lastIndex = match.index
  }
  return html
}

/** Plain text for the clipboard. Generic HTML-to-text; it does not know the signature layout. */
function htmlToPlainText(html: string): string {
  const holder = document.createElement("div")
  holder.innerHTML = html
  holder.querySelectorAll("style, script").forEach((node) => node.remove())
  const text = holder.innerText || holder.textContent || ""
  return text
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function copyRenderedPreview(frame: HTMLIFrameElement | null): boolean {
  const doc = frame?.contentDocument
  const preview = doc?.body
  if (!doc || !preview) return false
  const selection = doc.getSelection()
  if (!selection) return false
  const range = doc.createRange()
  range.selectNodeContents(preview)
  selection.removeAllRanges()
  selection.addRange(range)
  const copied = doc.execCommand("copy")
  selection.removeAllRanges()
  return copied
}

async function copySignature(
  html: string,
  frame: HTMLIFrameElement | null,
): Promise<boolean> {
  const plain = htmlToPlainText(html)
  const canWrite =
    typeof ClipboardItem !== "undefined" &&
    typeof navigator.clipboard?.write === "function"
  if (!canWrite) return copyRenderedPreview(frame)
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" }),
      }),
    ])
    return true
  } catch {
    return copyRenderedPreview(frame)
  }
}

function SignatureCard({ person }: { person: EmailSignature }) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const resetTimer = useRef<number | null>(null)
  const [copied, setCopied] = useState(false)
  const html = signatureHtml(person.slug)

  useEffect(() => {
    return () => {
      if (resetTimer.current != null) window.clearTimeout(resetTimer.current)
    }
  }, [])

  function fitFrame(frame: HTMLIFrameElement) {
    const doc = frame.contentDocument
    const body = doc?.body
    if (!doc || !body) return
    // Drop the placeholder height first so scrollHeight is the signature, not the frame.
    frame.style.height = "0px"
    const next = Math.max(doc.documentElement?.scrollHeight ?? 0, body.scrollHeight)
    if (next > 0) frame.style.height = `${next}px`
  }

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const fit = () => fitFrame(frame)
    frame.addEventListener("load", fit)
    fit()
    return () => frame.removeEventListener("load", fit)
  }, [])

  async function onCopy() {
    const ok = await copySignature(html, frameRef.current)
    if (!ok) return
    setCopied(true)
    if (resetTimer.current != null) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => {
      resetTimer.current = null
      setCopied(false)
    }, COPY_RESET_MS)
  }

  return (
    <article
      data-signature={person.slug}
      className="border border-black/10 bg-[#ffffff]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-6">
        <h2 className="text-h4-s text-dark-950 md:text-h4-m">{person.name}</h2>
        <button
          type="button"
          onClick={onCopy}
          aria-live="polite"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] border border-black px-6 py-[10px] text-caption-s uppercase tracking-wide text-black transition-colors duration-300 hover:bg-black hover:text-white"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy signature"}
        </button>
      </div>
      <div className="overflow-x-auto border-t border-black/10 bg-[#ffffff]">
        <iframe
          ref={frameRef}
          title={`${person.name} email signature`}
          srcDoc={previewHtml(html)}
          sandbox="allow-same-origin"
          onLoad={(event) => fitFrame(event.currentTarget)}
          className="block w-full border-0 bg-[#ffffff]"
          style={{ height: 420, backgroundColor: "#ffffff", colorScheme: "light" }}
        />
      </div>
    </article>
  )
}

export function EmailSignaturesPage() {
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const people = needle
    ? EMAIL_SIGNATURES.filter((person) => person.name.toLowerCase().includes(needle))
    : EMAIL_SIGNATURES

  return (
    <section className="mx-auto max-w-[1750px] px-6 pt-28 pb-20 md:px-10 md:pt-36 md:pb-28">
      <div className="max-w-[40rem]">
        <h1 className="text-h3-s leading-[1.1] text-dark-950 md:text-h3-m">
          Email Signatures
        </h1>
        <p className="mt-4 text-pretty text-body1-s leading-[1.6] text-black/70">
          Click Copy signature on your card. Outlook (desktop and web): Settings
          &gt; Signatures (Mail &gt; Compose and reply on the web), create a new
          signature, paste, and save. Gmail: Settings &gt; See all settings &gt;
          General &gt; Signature, create a new signature, paste, and save.
        </p>
        <form role="search" className="mt-8" onSubmit={(event) => event.preventDefault()}>
          <label htmlFor="signature-search" className="kicker text-black/50">
            Search
          </label>
          <input
            id="signature-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            autoComplete="off"
            className="mt-2 w-full rounded-[4px] border border-black/20 bg-[#ffffff] px-4 py-3 text-body1-s text-black outline-none transition placeholder:text-black/40 focus:border-black"
          />
        </form>
      </div>
      {people.length === 0 ? (
        <p className="mt-10 text-body1-s text-black/70">No signatures match that name.</p>
      ) : (
        <div className="mt-12 grid max-w-[960px] grid-cols-1 gap-8">
          {people.map((person) => (
            <SignatureCard key={person.slug} person={person} />
          ))}
        </div>
      )}
    </section>
  )
}
