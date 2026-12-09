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
