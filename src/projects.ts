import type { PortfolioPhotoId } from "./portfolio-photos"
import { ADDED_PROJECTS } from "./added-projects"

/** Portfolio projects. `image` is the featured photo: portfolio card, hover thumbnail, and project hero. */

export type ProjectImage = { src: PortfolioPhotoId; alt: string; ratio?: string }

export type PortfolioCategory = "millwork" | "casework" | "acoustics"

export type Project = {
  slug: string
  name: string
  year: string
  place?: string
  type?: string
  /** Portfolio filters. A project can appear in more than one. */
  categories: PortfolioCategory[]
  image: PortfolioPhotoId
  alt: string
  summary?: string
  details?: { label: string; value: string }[]
  gallery: ProjectImage[]
  cls: string
  ratio: string
}

const LISTED: Project[] = [
  {
    slug: "cheston-elementary-school",
    name: "Cheston Elementary School",
    year: "2020",
    categories: ["millwork", "casework"],
    image: "cheston-school",
    alt: "Cheston Elementary School",
    summary:
      "AMC provided casework and architectural millwork for Cheston Elementary School.",
    gallery: [
      { src: "cheston-interior", alt: "Cheston Elementary School interior" },
    ],
    cls: "md:col-span-6",
    ratio: "aspect-[610/650]",
  },
  {
    slug: "ave-blue-bell",
    name: "AVE Blue Bell",
    year: "2020",
    place: "Blue Bell, Pennsylvania",
    type: "Multifamily Residential",
    categories: ["millwork"],
    image: "ave-blue-bell",
    alt: "AVE Blue Bell exterior",
    summary:
      "AMC provided architectural millwork for AVE Blue Bell, a luxury apartment complex. The project earned AMC an AWI Award of Excellence and was featured in Design Solutions magazine.",
    details: [
      { label: "Duration", value: "18 Months" },
      { label: "Location", value: "Blue Bell, PA" },
      {
        label: "Scope of work",
        value: "Architectural Millwork, Casework, Cabinetry",
      },
    ],
    gallery: [
      {
        src: "ave-lobby",
        alt: "AVE Blue Bell lobby lounge",
        ratio: "aspect-square",
      },
      {
        src: "ave-lounge",
        alt: "AVE Blue Bell lounge and dining area",
        ratio: "aspect-[4/5]",
      },
      {
        src: "ave-dining",
        alt: "AVE Blue Bell dining room",
        ratio: "aspect-[4/5]",
      },
      {
        src: "ave-clubroom",
        alt: "AVE Blue Bell clubroom",
        ratio: "aspect-[4/5]",
      },
    ],
    cls: "md:col-span-5 md:col-start-8 md:mt-[18vw]",
    ratio: "aspect-[610/433]",
  },
  {
    slug: "mattison-estates",
    name: "Mattison Estates",
    year: "2022",
    categories: ["millwork"],
    image: "mattison-lounge",
    alt: "Mattison Estates lounge",
    summary:
      "AMC provided architectural millwork for Mattison Estates, including the lobby, bars, library, theater, dining room, and paneled corridor shown in the project gallery.",
    gallery: [{ src: "mattison-library", alt: "Mattison Estates library" }],
    cls: "md:col-span-6",
    ratio: "aspect-[610/433]",
  },
  {
    slug: "kalahari-resort",
    name: "Kalahari Resort",
    year: "2019",
    categories: ["millwork"],
    image: "kalahari-entrance",
    alt: "Kalahari Resort entrance",
    summary:
      "AMC was the millwork contractor for Kalahari Resorts and Convention Center in Tobyhanna Township in the Poconos. The company supplied architectural millwork for the destination resort as it was built.",
    gallery: [{ src: "kalahari-interior", alt: "Kalahari Resort interior" }],
    cls: "md:col-span-6 md:col-start-7 md:mt-[8vw]",
    ratio: "aspect-[610/433]",
  },
  {
    slug: "milford-village",
    name: "Milford Village",
    year: "2019",
    categories: ["millwork", "casework"],
    image: "milford-village",
    alt: "Milford Village",
    summary:
      "AMC provided casework and architectural millwork for Milford Village.",
    gallery: [{ src: "milford-residences", alt: "Milford Village residences" }],
    cls: "md:col-span-6 md:col-start-4",
    ratio: "aspect-[690/488]",
  },
  {
    slug: "waugh-chapel-monarch-clubhouse",
    name: "Waugh Chapel Monarch Clubhouse",
    year: "2019",
    categories: ["millwork"],
    image: "waugh-chapel",
    alt: "Waugh Chapel Monarch Clubhouse",
    summary:
      "AMC provided architectural millwork for Waugh Chapel Monarch Clubhouse.",
    gallery: [
      { src: "waugh-atrium", alt: "Waugh Chapel Monarch Clubhouse atrium" },
    ],
    cls: "md:col-span-6",
    ratio: "aspect-[650/487]",
  },
  {
    slug: "washington-crossing",
    name: "Washington Crossing",
    year: "2017",
    categories: ["millwork"],
    image: "washington-hall",
    alt: "Washington Crossing hall",
    summary: "AMC provided commercial millwork for Washington Crossing.",
    gallery: [
      { src: "washington-wall", alt: "Washington Crossing wood wall" },
      { src: "washington-interior", alt: "Washington Crossing interior" },
      {
        src: "washington-reception",
        alt: "Washington Crossing reception desk",
      },
    ],
    cls: "md:col-span-6 md:col-start-7 md:mt-[5vw]",
    ratio: "aspect-[650/460]",
  },
]

/** Live amcmillwork.com order, with Pennsylvania State Archives and Ember @ Berwyn at the front. */
const PORTFOLIO_ORDER = [
  "pa-archives",
  "ember-berwyn",
  "mattison-estates",
  "st-lukes-quakertown",
  "cheston-elementary-school",
  "ave-blue-bell",
  "milford-village",
  "lvhn-childrens-hospital",
  "waugh-chapel-monarch-clubhouse",
  "mount-airy-casino",
  "altitude-marketing",
  "torre-restaurant",
  "bay-head-yacht-club",
  "kalahari-resort",
  "the-hearth-at-drexel",
  "lehigh-country-club",
  "washington-crossing",
  "lancaster-history",
  "l-l-bean",
  "shepherds-crossing",
  "kutztown-cafe",
  "hand-middle-school",
  "phoenixville-photos",
]

export const PROJECTS: Project[] = PORTFOLIO_ORDER.map((slug) => {
  const project = [...LISTED, ...ADDED_PROJECTS].find((item) => item.slug === slug)
  if (!project) throw new Error(`Missing portfolio project ${slug}`)
  return project
})

export function projectSlides(project: Project): ProjectImage[] {
  const slides: ProjectImage[] = [{ src: project.image, alt: project.alt }]
  for (const item of project.gallery) {
    if (!slides.some((slide) => slide.src === item.src)) slides.push(item)
  }
  return slides
}

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug)
}

export function projectsInCategory(slug: string): Project[] {
  if (slug === "all" || slug === "") return PROJECTS
  return PROJECTS.filter((project) =>
    project.categories.includes(slug as PortfolioCategory),
  )
}

export function projectPathnames(): string[] {
  return PROJECTS.map((project) => `/portfolio/project/${project.slug}`)
}
