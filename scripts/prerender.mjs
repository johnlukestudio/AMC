import { createServer } from "vite"
import fs from "node:fs"
import path from "node:path"
import { loadLegacyRedirects } from "./legacy-redirects.mjs"

const dist = path.resolve("dist")
const templatePath = path.join(dist, "index.html")
const template = fs.readFileSync(templatePath, "utf8")

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
  logLevel: "error",
})

function escapeText(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
}

function escapeAttr(value) {
  return escapeText(value).replace(/"/g, "&quot;")
}

function decode(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

function stripMeta(html, attr, key) {
  const re = new RegExp(
    `\\s*<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*>`,
    "gi",
  )
  return html.replace(re, "")
}

function applyHead(html, seo, jsonLd, robots) {
  let next = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeText(seo.title)}</title>`,
  )
  next = stripMeta(next, "name", "description")
  next = stripMeta(next, "property", "og:title")
  next = stripMeta(next, "property", "og:description")
  next = stripMeta(next, "property", "og:url")
  next = stripMeta(next, "property", "og:type")
  next = stripMeta(next, "property", "og:site_name")
  next = stripMeta(next, "name", "twitter:title")
  next = stripMeta(next, "name", "twitter:description")
  if (seo.image) {
    next = stripMeta(next, "property", "og:image")
    next = stripMeta(next, "name", "twitter:image")
  }
  next = next.replace(/\s*<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, "")

  const tags = [
    `<meta name="robots" content="${escapeAttr(robots)}" />`,
    `<meta name="description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:title" content="${escapeAttr(seo.title)}" />`,
    `<meta property="og:description" content="${escapeAttr(seo.description)}" />`,
    `<meta property="og:type" content="${
      seo.type === "article" ? "article" : "website"
    }" />`,
    `<meta property="og:site_name" content="American Millwork &amp; Cabinetry" />`,
    `<meta name="twitter:title" content="${escapeAttr(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(seo.description)}" />`,
  ]
  if (seo.canonical) {
    tags.push(`<link rel="canonical" href="${escapeAttr(seo.canonical)}" />`)
    tags.push(
      `<meta property="og:url" content="${escapeAttr(seo.canonical)}" />`,
    )
  }
  if (seo.image) {
    tags.push(`<meta property="og:image" content="${escapeAttr(seo.image)}" />`)
    tags.push(
      `<meta name="twitter:image" content="${escapeAttr(seo.image)}" />`,
    )
  }
  for (const block of jsonLd) {
    tags.push(
      `<script id="${block.id}" type="application/ld+json">${JSON.stringify(block.data)}</script>`,
    )
  }
  const block = `    ${tags.join("\n    ")}\n`
  if (!next.includes("</head>")) throw new Error("Template is missing </head>")
  return next.replace("</head>", `${block}</head>`)
}

function writeHtml(file, html) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

try {
  const { render } = await vite.ssrLoadModule("/src/entry-server.tsx")
  const {
    listIndexablePaths,
    listPrerenderPaths,
    absoluteUrl,
    ALIASES,
    publicPath,
    normalizePath,
    isUnindexedPath,
  } = await vite.ssrLoadModule("/src/routes.ts")
  const { seoForPath, jsonLdForPath } = await vite.ssrLoadModule("/src/seo.ts")
  const { ROBOTS_META, SITE_LAUNCH } =
    await vite.ssrLoadModule("/src/launch.ts")
  const { GA_MEASUREMENT_ID } = await vite.ssrLoadModule("/src/analytics.ts")

  const indexable = listIndexablePaths()
  const paths = listPrerenderPaths()
  if (!indexable.includes("/") || indexable.length < 20) {
    throw new Error(
      `Unexpected route list (${indexable.length}): ${indexable.join(", ")}`,
    )
  }
  if (!paths.includes("/concepts/5")) {
    throw new Error("Option 5 was not added to the prerender list")
  }
  if (
    !SITE_LAUNCH.indexable ||
    SITE_LAUNCH.origin !== "https://amcmillwork.com"
  ) {
    throw new Error("Launch switch is not set to the live apex origin")
  }
  if (
    !template.includes(GA_MEASUREMENT_ID) ||
    !template.includes("send_page_view: false")
  ) {
    throw new Error("GA4 snippet missing from the HTML shell")
  }
  if (
    template.includes("allow_ad_personalization_signals: true") ||
    template.includes("AW-")
  ) {
    throw new Error("Ads tag found in the HTML shell")
  }
  const robotsFile = fs.readFileSync(path.join(dist, "robots.txt"), "utf8")
  if (
    !robotsFile.includes("Allow: /") ||
    !robotsFile.includes("Sitemap: https://amcmillwork.com/sitemap.xml")
  ) {
    throw new Error(`robots.txt is not ready to index:\n${robotsFile}`)
  }
  if (/(^|\n)Disallow:[ \t]*\/[ \t]*(\n|$)/.test(robotsFile)) {
    throw new Error("robots.txt still disallows the site")
  }
  if (!robotsFile.includes("Disallow: /email-signatures/")) {
    throw new Error("robots.txt is missing Disallow for /email-signatures/")
  }

  for (const pathname of paths) {
    const seo = seoForPath(pathname)
    if (!seo.canonical) throw new Error(`Missing canonical for ${pathname}`)
    const body = render(pathname)
    if (body.length < 400)
      throw new Error(
        `Prerender for ${pathname} looks empty (${body.length} bytes)`,
      )
    let html = template.replace(
      /<div id="root">\s*<\/div>/,
      `<div id="root">${body}</div>`,
    )
    if (!html.includes(body.slice(0, 40)))
      throw new Error(`Failed to inject markup for ${pathname}`)
    const robots = isUnindexedPath(pathname) ? "noindex, nofollow" : ROBOTS_META
    html = applyHead(html, seo, jsonLdForPath(pathname), robots)
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1]
    if (decode(title ?? "") !== seo.title) {
      throw new Error(
        `Title mismatch for ${pathname}: ${title} !== ${seo.title}`,
      )
    }
    if (!html.includes(`rel="canonical" href="${seo.canonical}"`)) {
      throw new Error(`Canonical missing for ${pathname}`)
    }
    const expectedRobots = isUnindexedPath(pathname) ? "noindex, nofollow" : ROBOTS_META
    if (!html.includes(`name="robots" content="${expectedRobots}"`)) {
      throw new Error(`robots meta for ${pathname} is not ${expectedRobots}`)
    }
    if (html.includes("beta.amcmillwork.com")) {
      throw new Error(`beta origin still present in ${pathname}`)
    }
    if (!html.includes(GA_MEASUREMENT_ID)) {
      throw new Error(`GA4 snippet missing for ${pathname}`)
    }
    const file =
      pathname === "/"
        ? path.join(dist, "index.html")
        : path.join(dist, pathname.slice(1), "index.html")
    writeHtml(file, html)
  }

  const notFoundSeo = seoForPath("/404")
  const notFoundBody = render("/404")
  let notFoundHtml = template.replace(
    /<div id="root">\s*<\/div>/,
    `<div id="root">${notFoundBody}</div>`,
  )
  notFoundHtml = applyHead(
    notFoundHtml,
    notFoundSeo,
    jsonLdForPath("/404"),
    "noindex, nofollow",
  )
  if (!notFoundHtml.includes("Looking for something?"))
    throw new Error("404 page is missing its heading")
  if (!notFoundHtml.includes('name="robots" content="noindex, nofollow"'))
    throw new Error("404 page is missing noindex")
  if (notFoundHtml.includes("\u2014"))
    throw new Error("404 page contains an em dash")
  writeHtml(path.join(dist, "404.html"), notFoundHtml)
  const indexPhp = fs.readFileSync(path.join(dist, "index.php"), "utf8")
  if (!indexPhp.includes('"/404.html"') || !indexPhp.includes(": 404)"))
    throw new Error("index.php does not keep status 404")

  const realPages = new Set(paths.map((pathname) => normalizePath(pathname)))
  const indexableTargets = new Set(
    indexable.map((pathname) => publicPath(pathname)),
  )
  const written = new Map()

  function redirectPhp(location) {
    const safe =
      location === "/" ||
      /^\/(?:[A-Za-z0-9._~-]+\/)+(?:#[A-Za-z0-9._~-]+)?$/.test(location)
    if (!safe) throw new Error(`Unsafe redirect target: ${location}`)
    return `<?php
header("Location: ${location}", true, 301);
header("X-Robots-Tag: noindex");
header("Cache-Control: public, max-age=86400");
exit;
`
  }

  function gonePhp() {
    return `<?php
http_response_code(410);
header("Content-Type: text/plain; charset=UTF-8");
header("X-Robots-Tag: noindex");
header("Cache-Control: no-store");
echo "Gone\\n";
`
  }

  function writeStatusPhp(fromPath, php) {
    const rel = fromPath.replace(/^\/|\/$/g, "")
    if (!rel || rel.includes("..") || rel.includes("\\")) {
      throw new Error(`Unsafe redirect path: ${fromPath}`)
    }
    if (realPages.has(normalizePath(fromPath))) {
      throw new Error(`Redirect would hide a real page: ${fromPath}`)
    }
    const file = path.join(dist, rel, "index.php")
    const html = path.join(dist, rel, "index.html")
    if (fs.existsSync(html))
      throw new Error(`Redirect would hide HTML: ${fromPath}`)
    const previous = written.get(file)
    if (previous && previous !== php)
      throw new Error(`Conflicting redirect for ${fromPath}`)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, php)
    written.set(file, php)
  }

  for (const [from, to] of Object.entries(ALIASES)) {
    writeStatusPhp(from, redirectPhp(publicPath(to)))
  }

  const legacy = loadLegacyRedirects(
    path.resolve("deploy/wordpress-redirects.csv"),
  )
  const legacySources = new Set(
    [...legacy.redirects.map((rule) => rule.from), ...legacy.gone].map((from) =>
      normalizePath(from),
    ),
  )
  for (const rule of legacy.redirects) {
    const target = rule.to.split("#")[0]
    if (target === "/" || !indexableTargets.has(target)) {
      throw new Error(
        `Legacy redirect ${rule.from} points at unknown ${rule.to}`,
      )
    }
    if (legacySources.has(normalizePath(target))) {
      throw new Error(`Legacy redirect chain ${rule.from} -> ${rule.to}`)
    }
    writeStatusPhp(rule.from, redirectPhp(rule.to))
  }
  for (const from of legacy.gone) writeStatusPhp(from, gonePhp())
  const company = legacy.redirects.find(
    (item) => item.from === "/company-directory/" && item.to === "/about/",
  )
  if (!company) throw new Error("company-directory should redirect to /about/")
  const aboutUs = legacy.redirects.find(
    (item) => item.from === "/about/about-us-2/" && item.to === "/about/",
  )
  if (!aboutUs) throw new Error("about-us-2 should redirect to /about/")
  console.log(
    `Legacy URLs: ${legacy.redirects.length} redirects, ${legacy.gone.length} gone, ${legacy.untouched.length} left alone`,
  )

  const urls = indexable
    .map((pathname) => `  <url><loc>${absoluteUrl(pathname)}</loc></url>`)
    .join("\n")
  if (urls.includes("/concepts/") || urls.includes("/email-signatures")) {
    throw new Error("Unlisted pages must stay out of the sitemap")
  }
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  if (
    sitemap.includes("beta.amcmillwork.com") ||
    !sitemap.includes("https://amcmillwork.com/")
  ) {
    throw new Error("Sitemap origin is not https://amcmillwork.com")
  }
  fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap)
  console.log(`Prerendered ${paths.length} routes + 404, wrote sitemap.xml`)
} finally {
  await vite.close()
}
