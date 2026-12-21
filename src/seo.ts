import {
  BRAND_FILM_DURATION,
  BRAND_FILM_ID,
  BRAND_FILM_SUMMARY,
  BRAND_FILM_TITLE,
  BRAND_FILM_UPLOAD_DATE,
  PA_ARCHIVES_FILM_DESCRIPTION,
  PA_ARCHIVES_FILM_DURATION,
  PA_ARCHIVES_FILM_ID,
  PA_ARCHIVES_FILM_TITLE,
  PA_ARCHIVES_FILM_UPLOAD_DATE,
  RECRUITING_FILM_DESCRIPTION,
  RECRUITING_FILM_DURATION,
  RECRUITING_FILM_ID,
  RECRUITING_FILM_TITLE,
  RECRUITING_FILM_UPLOAD_DATE,
  WHO_WE_ARE_DESCRIPTION,
  WHO_WE_ARE_DURATION,
  WHO_WE_ARE_ID,
  WHO_WE_ARE_TITLE,
  WHO_WE_ARE_UPLOAD_DATE,
  youtubeEmbedUrl,
  youtubePoster,
  youtubeWatchUrl,
} from "./films"
import { NEWS } from "./NewsPage"
import { ROBOTS_META } from "./launch"
import { portfolioSources } from "./portfolio-photos"
import { projectBySlug } from "./projects"
import { absoluteUrl, isUnindexedPath, resolveRoute, SITE_ORIGIN, type RouteId } from "./routes"

const SITE_NAME = "American Millwork & Cabinetry"
const DEFAULT_DESCRIPTION =
  "American Millwork & Cabinetry builds expertly crafted architectural millwork, cabinetry and countertops in the Lehigh Valley, PA. Founded in 2002."
type SeoEntry = { title: string; description: string; image?: string; type?: "website" | "article" }

const NEWS_SEO_TITLES: Record<string, string> = {
  "awi-award-of-excellence": "AWI Award of Excellence",
  "awi-project-management-seminar": "AWI Seminar in Emmaus",
  "altitude-marketing-desk-shields": "Altitude Desk Shields",
  "covid-19-protective-partitions": "COVID-19 Partitions",
  "north-shore-animal-league": "North Shore Animal League",
  "second-harvest-lehigh-valley": "Second Harvest Donation",
  "awi-self-labeling": "AWI Self-Labeling",
  "ember-berwyn-design-solutions-cover": "Ember @ Berwyn Cover",
}

function absoluteAsset(path?: string) {
  const fallback = `${SITE_ORIGIN}/media/factory/bc70d6ea_image.png`
  if (!path) return fallback
  if (path.startsWith("http")) return path
  return `${SITE_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`
}

const SERVICE_TITLES: Record<string, string> = {
  millwork: "Millwork",
  casework: "Casework",
  acoustical: "Acoustical",
  surfaces: "Countertops",
}

const PORTFOLIO_TITLES: Record<string, string> = {
  millwork: "Millwork Portfolio",
  casework: "Casework Portfolio",
  acoustics: "Acoustics Portfolio",
  all: "Portfolio",
}

const ROUTE_SEO: Record<string, SeoEntry> = {
  home: {
    title: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
  },
  about: {
    title: `About | ${SITE_NAME}`,
    description:
      "Learn about American Millwork & Cabinetry, founded in 2002: expertly crafted architectural millwork and cabinetry from our Lehigh Valley shop.",
  },
  "casework-vs-millwork": {
    title: `Casework vs Millwork | ${SITE_NAME}`,
    description:
      "What is the difference between casework and millwork? A plain guide for architects and GCs, from AMC in the Lehigh Valley, PA.",
  },
  americase: {
    title: `Commercial Casework / AmeriCase | ${SITE_NAME}`,
    description:
      "AmeriCase commercial casework in laminate, veneer and solid wood. Bid-day pricing from our Lehigh Valley, PA plant.",
  },
  "architectural-millwork": {
    title: `Architectural Millwork | ${SITE_NAME}`,
    description:
      "Architectural millwork companies in Pennsylvania and the Mid-Atlantic. Expertly crafted woodwork from AMC in the Lehigh Valley, PA.",
  },
  services: {
    title: `Services | ${SITE_NAME}`,
    description:
      "Architectural millwork, casework, acoustical products and surfaces engineered, fabricated and installed by AMC in the Lehigh Valley, PA.",
  },
  news: {
    title: `News | ${SITE_NAME}`,
    description:
      "Awards, project updates and company news from American Millwork & Cabinetry in the Lehigh Valley, PA.",
  },
  article: {
    title: `News | ${SITE_NAME}`,
    description:
      "Awards, project updates and company news from American Millwork & Cabinetry in the Lehigh Valley, PA.",
  },
  portfolio: {
    title: `Portfolio | ${SITE_NAME}`,
    description:
      "Selected architectural millwork and casework projects by American Millwork & Cabinetry.",
  },
  millwork: {
    title: `Portfolio | ${SITE_NAME}`,
    description:
      "Selected architectural millwork and casework projects by American Millwork & Cabinetry.",
  },
  project: {
    title: `Project | ${SITE_NAME}`,
    description:
      "Project gallery from American Millwork & Cabinetry: expertly crafted millwork fabricated in the Lehigh Valley, PA.",
  },
  careers: {
    title: `Careers | ${SITE_NAME}`,
    description:
      "Join American Millwork & Cabinetry in the Lehigh Valley, PA. Open roles for craftspeople and shop professionals.",
  },
  division: {
    title: "Divisions",
    description: "AMC Installers, the installation division of American Millwork & Cabinetry in the Lehigh Valley, PA.",
  },
  contact: {
    title: `Contact | ${SITE_NAME}`,
    description:
      "Contact American Millwork & Cabinetry at 840 Broad St, Emmaus, PA. Request a bid or visit the shop.",
  },
}

function upsertMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute("content", content)
}

function ensureOrganizationJsonLd() {
  const id = "amc-organization-jsonld"
  if (document.getElementById(id)) return
  const script = document.createElement("script")
  script.id = id
  script.type = "application/ld+json"
  script.textContent = JSON.stringify(ORGANIZATION_JSON_LD)
  document.head.appendChild(script)
}

export type SeoMeta = SeoEntry & { canonical: string | null }

function resolveSeo(id: RouteId, slug: string): SeoEntry {
  if (id === "not-found") {
    return {
      title: `Page Not Found | ${SITE_NAME}`,
      description: "That page is not in the shop. Head home or look through the portfolio.",
    }
  }

  if (id === "option-5") {
    return {
      title: "AMC · Option 5: Previous Home",
      description:
        "The previous American Millwork & Cabinetry homepage, kept on the beta site for comparison.",
    }
  }

  if (id === "email-signatures") {
    return {
      title: `Email Signatures | ${SITE_NAME}`,
      description: "Copy an AMC email signature, then paste it into Outlook or Gmail.",
    }
  }

  if (id === "division") {
    const names: Record<string, string> = { "amc-installers": "AMC Installers", "amc-acoustical": "AMC Acoustical", "american-surfaces": "American Surfaces" }
    const name = names[slug] ?? "Divisions"
    if (slug === "american-surfaces") {
      return {
        title: `American Surfaces | ${SITE_NAME}`,
        description: "American Surfaces fabricates and installs solid surface countertops, including Corian, from the Lehigh Valley, PA.",
      }
    }
    return { title: `${name} | ${SITE_NAME}`, description: `${name}, a division of ${SITE_NAME} in the Lehigh Valley, PA.` }
  }

  if (id === "service") {
    const label = SERVICE_TITLES[slug] ?? "Services"
    return {
      title: `${label} | ${SITE_NAME}`,
      description: `Expertly crafted ${label.toLowerCase()} from American Millwork & Cabinetry. Engineered, fabricated and installed in the Lehigh Valley, PA.`,
    }
  }

  if (id === "insight") return ROUTE_SEO["casework-vs-millwork"]
  if (id === "americase") return ROUTE_SEO.americase
  if (id === "architectural-millwork") return ROUTE_SEO["architectural-millwork"]

  if (id === "article") {
    const post = NEWS.find((item) => item.slug === slug)
    if (!post) return ROUTE_SEO.news
    const image = absoluteAsset(post.img)
    const headline = NEWS_SEO_TITLES[post.slug] ?? post.title
    return { title: `${headline} | ${SITE_NAME}`, description: post.excerpt, image, type: "article" as const }
  }

  if (id === "portfolio") {
    const label = PORTFOLIO_TITLES[slug] ?? "Portfolio"
    return {
      title: `${label} | ${SITE_NAME}`,
      description: ROUTE_SEO.millwork.description,
    }
  }

  if (id === "project") {
    const project = projectBySlug(slug)
    if (!project) return ROUTE_SEO.project
    return {
      title: `${project.name} | ${SITE_NAME}`,
      description: `${project.name}. Expertly crafted millwork by American Millwork & Cabinetry, fabricated in the Lehigh Valley, PA.`,
      image: absoluteAsset(portfolioSources(project.image).src),
    }
  }

  return ROUTE_SEO[id] ?? ROUTE_SEO.home
}

export function seoForPath(pathname: string): SeoMeta {
  const route = resolveRoute(pathname)
  const entry = resolveSeo(route.id, route.slug)
  return {
    ...entry,
    canonical: route.id === "not-found" ? null : absoluteUrl(route.pathname),
  }
}

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: SITE_NAME,
  url: SITE_ORIGIN,
  telephone: "+1-610-965-0040",
  address: {
    "@type": "PostalAddress",
    streetAddress: "840 Broad St",
    addressLocality: "Emmaus",
    addressRegion: "PA",
    postalCode: "18049",
    addressCountry: "US",
  },
  sameAs: [
    "https://www.facebook.com/AMCMillwork",
    "https://www.linkedin.com/company/american-millwork-&-cabinetry/",
    "https://www.youtube.com/@americanmillworkcabinetry1712",
    "https://www.instagram.com/amcmillwork/",
  ],
}

function videoObject(film: {
  id: string
  name: string
  description: string
  uploadDate: string
  duration: string
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: film.name,
    description: film.description,
    thumbnailUrl: youtubePoster(film.id),
    uploadDate: film.uploadDate,
    embedUrl: youtubeEmbedUrl(film.id),
    contentUrl: youtubeWatchUrl(film.id),
    duration: film.duration,
  }
}

const BRAND_VIDEO_JSON_LD = videoObject({
  id: BRAND_FILM_ID,
  name: BRAND_FILM_TITLE,
  description: BRAND_FILM_SUMMARY,
  uploadDate: BRAND_FILM_UPLOAD_DATE,
  duration: BRAND_FILM_DURATION,
})

const WHO_VIDEO_JSON_LD = videoObject({
  id: WHO_WE_ARE_ID,
  name: WHO_WE_ARE_TITLE,
  description: WHO_WE_ARE_DESCRIPTION,
  uploadDate: WHO_WE_ARE_UPLOAD_DATE,
  duration: WHO_WE_ARE_DURATION,
})

const RECRUITING_VIDEO_JSON_LD = videoObject({
  id: RECRUITING_FILM_ID,
  name: RECRUITING_FILM_TITLE,
  description: RECRUITING_FILM_DESCRIPTION,
  uploadDate: RECRUITING_FILM_UPLOAD_DATE,
  duration: RECRUITING_FILM_DURATION,
})

const PA_ARCHIVES_VIDEO_JSON_LD = videoObject({
  id: PA_ARCHIVES_FILM_ID,
  name: PA_ARCHIVES_FILM_TITLE,
  description: PA_ARCHIVES_FILM_DESCRIPTION,
  uploadDate: PA_ARCHIVES_FILM_UPLOAD_DATE,
  duration: PA_ARCHIVES_FILM_DURATION,
})

const BRAND_VIDEO_JSON_ID = "amc-brand-video-jsonld"
const WHO_VIDEO_JSON_ID = "amc-video-jsonld"
const RECRUITING_VIDEO_JSON_ID = "amc-recruiting-video-jsonld"
const PA_ARCHIVES_VIDEO_JSON_ID = "amc-pa-archives-video-jsonld"

function breadcrumbJsonLd(pathname: string) {
  const route = resolveRoute(pathname)
  if (route.id === "home" || route.id === "not-found") return null
  const seo = seoForPath(pathname)
  const crumbs = [
    { name: "Home", item: `${SITE_ORIGIN}/` },
    { name: seo.title.replace(` | ${SITE_NAME}`, ""), item: seo.canonical ?? absoluteUrl(pathname) },
  ]
  if (route.id === "article") {
    crumbs.splice(1, 0, { name: "News", item: `${SITE_ORIGIN}/news/` })
  } else if (route.id === "project" || route.id === "portfolio") {
    crumbs.splice(1, 0, { name: "Portfolio", item: `${SITE_ORIGIN}/portfolio/all/` })
  } else if (route.id === "service" || route.id === "architectural-millwork") {
    crumbs.splice(1, 0, { name: "Services", item: `${SITE_ORIGIN}/services/` })
  } else if (route.id === "division") {
    crumbs.splice(1, 0, { name: "Divisions", item: `${SITE_ORIGIN}/divisions/amc-installers/` })
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  }
}

function articleJsonLd(pathname: string) {
  const route = resolveRoute(pathname)
  if (route.id !== "article") return null
  const post = NEWS.find((item) => item.slug === route.slug)
  if (!post) return null
  const seo = seoForPath(pathname)
  const parsed = new Date(post.date)
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    image: absoluteAsset(post.img),
    mainEntityOfPage: seo.canonical,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
  }
  if (!Number.isNaN(parsed.getTime())) data.datePublished = parsed.toISOString().slice(0, 10)
  return data
}

export function jsonLdForPath(pathname: string): { id: string; data: object }[] {
  const route = resolveRoute(pathname)
  const blocks: { id: string; data: object }[] = [{ id: "amc-organization-jsonld", data: ORGANIZATION_JSON_LD }]
  const crumbs = breadcrumbJsonLd(pathname)
  if (crumbs) blocks.push({ id: "amc-breadcrumb-jsonld", data: crumbs })
  const article = articleJsonLd(pathname)
  if (article) blocks.push({ id: "amc-article-jsonld", data: article })
  if (route.id === "about") {
    blocks.push({ id: BRAND_VIDEO_JSON_ID, data: BRAND_VIDEO_JSON_LD })
    blocks.push({ id: WHO_VIDEO_JSON_ID, data: WHO_VIDEO_JSON_LD })
  }
  if (route.id === "careers") blocks.push({ id: RECRUITING_VIDEO_JSON_ID, data: RECRUITING_VIDEO_JSON_LD })
  if (route.id === "project" && route.slug === "pa-archives") {
    blocks.push({ id: PA_ARCHIVES_VIDEO_JSON_ID, data: PA_ARCHIVES_VIDEO_JSON_LD })
  }
  return blocks
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement("link")
    el.rel = rel
    document.head.appendChild(el)
  }
  el.href = href
}

function removeLink(rel: string) {
  document.head.querySelector(`link[rel="${rel}"]`)?.remove()
}

function removeMeta(attr: "name" | "property", key: string) {
  document.head.querySelector(`meta[${attr}="${key}"]`)?.remove()
}

/** Update document title and meta tags for the current path. */
export function applySeo(pathname: string) {
  const { title, description, canonical, image, type } = seoForPath(pathname)
  const route = resolveRoute(pathname)

  document.title = title
  document.documentElement.lang = "en"

  upsertMeta("name", "description", description)
  const robots = route.id === "not-found" || isUnindexedPath(route.pathname) ? "noindex, nofollow" : ROBOTS_META
  upsertMeta("name", "robots", robots)

  upsertMeta("property", "og:title", title)
  upsertMeta("property", "og:description", description)
  upsertMeta("property", "og:type", type ?? "website")
  upsertMeta("property", "og:site_name", SITE_NAME)
  if (canonical) upsertMeta("property", "og:url", canonical)
  else removeMeta("property", "og:url")

  upsertMeta("name", "twitter:title", title)
  upsertMeta("name", "twitter:description", description)

  const ogImage = absoluteAsset(image)
  upsertMeta("property", "og:image", ogImage)
  upsertMeta("name", "twitter:image", ogImage)

  if (canonical) upsertLink("canonical", canonical)
  else removeLink("canonical")

  ensureOrganizationJsonLd()
  syncVideoJsonLd(route.id, route.slug)
}

function upsertJsonLd(id: string, data: object | null) {
  const existing = document.getElementById(id)
  if (!data) {
    existing?.remove()
    return
  }
  if (existing) return
  const script = document.createElement("script")
  script.id = id
  script.type = "application/ld+json"
  script.textContent = JSON.stringify(data)
  document.head.appendChild(script)
}

/** VideoObject structured data for the one embed on each page. */
function syncVideoJsonLd(route: RouteId, slug: string) {
  const onAbout = route === "about"
  upsertJsonLd(BRAND_VIDEO_JSON_ID, onAbout ? BRAND_VIDEO_JSON_LD : null)
  upsertJsonLd(WHO_VIDEO_JSON_ID, onAbout ? WHO_VIDEO_JSON_LD : null)
  upsertJsonLd(RECRUITING_VIDEO_JSON_ID, route === "careers" ? RECRUITING_VIDEO_JSON_LD : null)
  upsertJsonLd(
    PA_ARCHIVES_VIDEO_JSON_ID,
    route === "project" && slug === "pa-archives" ? PA_ARCHIVES_VIDEO_JSON_LD : null,
  )
}
