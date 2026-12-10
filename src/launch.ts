/**
 * Production launch switch. The apex domain is the canonical origin.
 * www.amcmillwork.com and beta.amcmillwork.com serve this same app.
 *
 * Indexable pages, the sitemap, canonicals, and Open Graph URLs all use origin.
 * robots.txt is emitted from robotsTxt() on every build.
 *
 * These host settings are still outside the repo. Nginx serves static files
 * itself, SFTP does not upload dotfiles, and there is no nginx include to deploy:
 * - absolute_redirect off, so a slash added to a URL stays on HTTPS.
 * - HSTS on HTML responses.
 * - A short cache on /robots.txt. The file on the host is currently
 *   Cache-Control: public, max-age=31536000.
 * - error_page 404 /404.html; with no equals sign, so a static-file miss
 *   keeps status 404. Paths that are not files fall through to public/index.php,
 *   which prints 404.html and also keeps status 404.
 */
export const SITE_LAUNCH = {
  indexable: true,
  origin: "https://amcmillwork.com",
  productionOrigin: "https://amcmillwork.com",
} as const

export function robotsTxt(): string {
  if (SITE_LAUNCH.indexable) {
    return `User-agent: *\nAllow: /\nDisallow: /email-signatures/\n\nSitemap: ${SITE_LAUNCH.origin}/sitemap.xml\n`
  }
  return "User-agent: *\nAllow: /email/\nDisallow: /\n\nUser-agent: GoogleImageProxy\nAllow: /email/\nDisallow: /\n"
}

export const ROBOTS_META = SITE_LAUNCH.indexable
  ? "index, follow"
  : "noindex, nofollow"
