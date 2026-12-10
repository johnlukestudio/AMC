/** GA4 for amcmillwork.com. Keep this in sync with .figma/make/site.json. No ads tags. */
export const GA_MEASUREMENT_ID = "G-DFPV1FT84D"

type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

/** Record a page view. The head snippet queues calls until gtag.js loads and does not send one of its own. */
export function trackPageView() {
  if (typeof window.gtag !== "function") return
  window.gtag("event", "page_view", {
    send_to: GA_MEASUREMENT_ID,
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search,
  })
}

/** Conversion after a form success state is on screen. No names, emails, phones, or messages. */
export function trackFormSuccess(kind: "contact" | "careers", position?: string) {
  try {
    if (typeof window.gtag !== "function") return
    if (kind === "contact") {
      window.gtag("event", "generate_lead", {
        form_name: "contact",
        form_location: window.location.pathname,
      })
      return
    }
    const params: { form_name: "careers"; position?: string } = { form_name: "careers" }
    if (position) params.position = position
    window.gtag("event", "job_application", params)
  } catch {
    // A missing or broken tag must not affect the confirmation.
  }
}
