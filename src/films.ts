/** YouTube films on the public site. Each one is embedded on a single page. */

export const BRAND_FILM_ID = "c6akLWAUxnI"
export const WHO_WE_ARE_ID = "74eBYIORrts"
export const RECRUITING_FILM_ID = "isCjg7Zgrjs"
export const PA_ARCHIVES_FILM_ID = "CKz2niXGlaw"

export const BRAND_FILM_TITLE =
  "AMC Millwork Story | Architectural Millwork in Lehigh Valley, PA"
export const WHO_WE_ARE_TITLE =
  "Who We Are | American Millwork & Cabinetry, Millwork Since 2003"
export const RECRUITING_FILM_TITLE =
  "Careers at American Millwork & Cabinetry | Now Hiring in Lehigh Valley, PA"
export const PA_ARCHIVES_FILM_TITLE =
  "Pennsylvania State Archives: Ash Millwork and Coffered Ceiling | AMC"

/** Facts already on the About page: shipping since 2003, 8,000 to 80,000 sq ft, AWI QCP, five miles south of Allentown. */
export const BRAND_FILM_SUMMARY =
  "Since 2003, AMC Millwork has grown from an 8,000 sq ft shop into an 80,000 sq ft, AWI QCP certified plant five miles south of Allentown."

export const WHO_WE_ARE_DESCRIPTION =
  "A short film from the AMC shop in the Lehigh Valley, PA. See expertly crafted millwork built to field dimensions, vertical milling and QC at every step, then hear from employees about career growth and family values."

export const RECRUITING_FILM_DESCRIPTION =
  "Careers at American Millwork & Cabinetry. Now hiring in the Lehigh Valley, PA."

export const PA_ARCHIVES_FILM_DESCRIPTION =
  "Kyle Morgan of American Millwork & Cabinetry talks about the Pennsylvania State Archives building in Harrisburg, including the coffered ash ceiling."

/** Watch-page dateText. Brand film Dec 16, 2026. Who We Are Oct 29, 2026. Recruiting Nov 10, 2026. PA Archives Dec 8, 2026. */
export const BRAND_FILM_UPLOAD_DATE = "2026-12-16"
export const WHO_WE_ARE_UPLOAD_DATE = "2026-10-29"
export const RECRUITING_FILM_UPLOAD_DATE = "2026-11-10"
export const PA_ARCHIVES_FILM_UPLOAD_DATE = "2026-12-08"

/** Title-overlay lengths. Brand film 1:30. Who We Are 2:09. Recruiting 2:36. PA Archives 1:45. */
export const BRAND_FILM_DURATION = "PT1M30S"
export const WHO_WE_ARE_DURATION = "PT2M9S"
export const RECRUITING_FILM_DURATION = "PT2M36S"
export const PA_ARCHIVES_FILM_DURATION = "PT1M45S"

export const BRAND_STORY_HREF = "/about/#amc-story"

export function youtubePoster(id: string) {
  return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`
}

export function youtubeEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}`
}

export function youtubeWatchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`
}
