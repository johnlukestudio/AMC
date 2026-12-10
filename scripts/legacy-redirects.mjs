/**
 * Old WordPress URLs to publish with the static build.
 *
 * Cloudways nginx serves files itself and returns its own 404 when a path
 * is missing, so deploy/redirects.inactive.conf is not what the host runs.
 * The production build writes an index.php for each rule below. Those PHP
 * redirects are already how /portfolio/ and /portfolio/acoustics/ answer,
 * and SFTP uploads them (it skips dotfiles such as .htaccess).
 *
 * Decisions applied on top of deploy/wordpress-redirects.csv:
 * - /employee-portal/ and /portal-access/ go to /careers/.
 * - Plugin, test, login, and account pages return 410.
 * - News posts with no new article go to /news/, except Bay Head, Kalahari,
 *   and the two panel-retrieval posts.
 * - /portfolio2/llbean/ goes to the L.L. Bean project.
 * - Shepherds Crossing URLs go to that project.
 * - Other unmatched /portfolio2/ projects go to /portfolio/all/.
 * - /company-directory/ goes to /about/. It is an old page, not the homepage.
 * - /about/about-us-2/ goes to /about/. Other attachment URLs stay put.
 * - Attachment URLs are not sent to the homepage.
 * - Nothing redirects to /.
 */
import fs from "node:fs"

const BAY_HEAD_POST = "/bay-head-yacht-club-featured-on-design-solutions/"
const KALAHARI_POST = "/millworking-for-resorts-kalahari/"
const PANEL_POSTS = new Set([
  "/new-panel-retrieval-system-puts-amc-cutting-edge/",
  "/panel-retrieval-system-helps-millwork-firm-deliver-whole-package/",
])
const CAREERS_PAGES = new Set(["/employee-portal/", "/portal-access/"])
const LLBEAN = "/portfolio2/llbean/"
const SHEPHERDS = new Set([
  "/portfolio-item/shepherds-crossing/",
  "/portfolio2/shepherds-crossing/",
])

export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ""
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
      continue
    }
    if (char === '"') {
      inQuotes = true
    } else if (char === ",") {
      row.push(field)
      field = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      row.push(field)
      field = ""
      if (row.some((value) => value !== "")) rows.push(row)
      row = []
    } else {
      field += char
    }
  }
  if (field.length || row.length) {
    row.push(field)
    if (row.some((value) => value !== "")) rows.push(row)
  }
  const [header, ...body] = rows
  return body.map((cells) => {
    const record = {}
    header.forEach((key, index) => {
      record[key] = cells[index] ?? ""
    })
    return record
  })
}

function classify(row) {
  const from = row.live_path
  const notes = row.notes ?? ""
  if (!from.startsWith("/") || from.includes("?") || from.includes("..")) {
    return { kind: "untouched", reason: "query-string or unsafe path" }
  }
  if (row.status === "same-path")
    return { kind: "untouched", reason: "already the current path" }
  if (from === "/company-directory/") {
    return { kind: "redirect", to: "/about/" }
  }
  if (from === "/about/about-us-2/") {
    return { kind: "redirect", to: "/about/" }
  }
  if (row.status === "attachment" || row.source_type === "attachment") {
    return {
      kind: "untouched",
      reason: "attachment; do not send to the homepage",
    }
  }
  if (row.status === "redirect") {
    if (!row.beta_path.startsWith("/"))
      throw new Error(`Redirect ${from} has no target`)
    return { kind: "redirect", to: row.beta_path }
  }
  if (row.status === "retire-or-migrate" && row.source_type === "post") {
    if (from === BAY_HEAD_POST)
      return { kind: "redirect", to: "/portfolio/project/bay-head-yacht-club/" }
    if (from === KALAHARI_POST)
      return { kind: "redirect", to: "/portfolio/project/kalahari-resort/" }
    if (PANEL_POSTS.has(from)) return { kind: "redirect", to: "/americase/" }
    return { kind: "redirect", to: "/news/" }
  }
  if (CAREERS_PAGES.has(from)) return { kind: "redirect", to: "/careers/" }
  if (from === LLBEAN)
    return { kind: "redirect", to: "/portfolio/project/l-l-bean/" }
  if (SHEPHERDS.has(from))
    return { kind: "redirect", to: "/portfolio/project/shepherds-crossing/" }
  if (from.startsWith("/portfolio2/") && row.status === "decision") {
    return { kind: "redirect", to: "/portfolio/all/" }
  }
  if (row.status === "decision" && /Prefer 410/i.test(notes))
    return { kind: "gone" }
  if (
    from.startsWith("/membership-login/") ||
    from === "/membership-join/membership-registration/"
  ) {
    return { kind: "gone" }
  }
  throw new Error(`Unclassified legacy URL ${from} (${row.status}): ${notes}`)
}

export function loadLegacyRedirects(csvPath) {
  const rows = parseCsv(fs.readFileSync(csvPath, "utf8"))
  const redirects = []
  const gone = []
  const untouched = []
  for (const row of rows) {
    const result = classify(row)
    if (result.kind === "redirect")
      redirects.push({ from: row.live_path, to: result.to })
    else if (result.kind === "gone") gone.push(row.live_path)
    else untouched.push({ from: row.live_path, reason: result.reason })
  }
  const seen = new Set()
  for (const rule of [...redirects.map((rule) => rule.from), ...gone]) {
    if (seen.has(rule)) throw new Error(`Duplicate legacy URL ${rule}`)
    seen.add(rule)
  }
  for (const rule of redirects) {
    if (rule.to === "/" || rule.to.startsWith("/?")) {
      throw new Error(`Refusing homepage target for ${rule.from}`)
    }
  }
  return { redirects, gone, untouched }
}

function nginxPath(from) {
  const body = from.replace(/^\/|\/$/g, "").replace(/[.^$()+?]/g, "\\$&")
  return `^/${body}/?$`
}

export function nginxReference(rules) {
  const lines = [
    "# REFERENCE ONLY. This file is not deployed.",
    "# Nginx on this host serves existing files and returns its own 404 for",
    "# missing paths, so an include here would not run. The production build",
    "# writes public_html/<path>/index.php for every rule, which is how",
    "# /portfolio/ already redirects. SFTP uploads those PHP files.",
    "#",
    "# Still needed on the host, and not possible from this repo:",
    "#   absolute_redirect off;   # slash redirects currently drop to http://",
    '#   add_header Strict-Transport-Security "max-age=15552000" always;',
    '#   location = /robots.txt { add_header Cache-Control "public, max-age=300" always; }',
    "# Hash targets are PHP Location headers. A # in this file would start a comment.",
    "",
  ]
  for (const rule of rules.redirects) {
    if (rule.to.includes("#")) {
      lines.push(`# ${rule.from} -> ${rule.to}`)
      continue
    }
    lines.push(`rewrite ${nginxPath(rule.from)} ${rule.to} permanent;`)
  }
  lines.push("")
  lines.push(
    "# 410 Gone. PHP sets the status. Do not send these to the homepage.",
  )
  for (const from of rules.gone) lines.push(`# ${from}`)
  lines.push("")
  return lines.join("\n")
}
