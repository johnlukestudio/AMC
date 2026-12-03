/** Project photography for the Cinema home page.
 *  Names, years, and scope follow the portfolio records in this site. */

export type CinemaProject = {
  slug: string
  name: string
  year: string
  /** Portfolio category, in the site's own words. */
  work: string
  /** Scope line from the project record, or the matching service name. */
  scope: string
  photos: string[]
}

export type CinemaService = {
  name: string
  url: string
  photo: string
}

const PROJECTS_RAW: CinemaProject[] = [
  {
    slug: "pa-archives",
    name: "Pennsylvania State Archives",
    work: "Millwork, Casework & Acoustics",
    scope: "Architectural Millwork, Casework, Acoustical",
    year: "",
    photos: ["pa-archives-01", "pa-archives-02", "pa-archives-06"],
  },
  {
    slug: "ember-berwyn",
    name: "Ember @ Berwyn",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "",
    photos: ["ember-berwyn-02", "ember-berwyn-01", "ember-berwyn-04"],
  },
  {
    slug: "torre-restaurant",
    name: "Torre Restaurant",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: [
      "torre-restaurant-04",
      "torre-restaurant-01",
      "torre-restaurant-06",
      "torre-restaurant-07",
      "torre-restaurant-08",
      "torre-restaurant-02",
    ],
  },
  {
    slug: "mattison-estates",
    name: "Mattison Estates",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2022",
    photos: ["mattison-lounge", "mattison-library"],
  },
  {
    slug: "lancaster-history",
    name: "Lancaster History",
    work: "Casework",
    scope: "Casework",
    year: "2012",
    photos: [
      "lancaster-history-08",
      "lancaster-history-02",
      "lancaster-history-05",
      "lancaster-history-06",
    ],
  },
  {
    slug: "mount-airy-casino",
    name: "Mount Airy Casino",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: [
      "mount-airy-casino-02",
      "mount-airy-casino-03",
      "mount-airy-casino-04",
      "mount-airy-casino-01",
    ],
  },
  {
    slug: "lehigh-country-club",
    name: "Lehigh Country Club",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: [
      "lehigh-country-club-06",
      "lehigh-country-club-05",
      "lehigh-country-club-07",
    ],
  },
  {
    slug: "washington-crossing",
    name: "Washington Crossing",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2017",
    photos: [
      "washington-interior",
      "washington-hall",
      "washington-reception",
      "washington-wall",
    ],
  },
  {
    slug: "lvhn-childrens-hospital",
    name: "LVHN Children's Hospital",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: ["lvhn-childrens-hospital-08", "lvhn-childrens-hospital-06"],
  },
  {
    slug: "kalahari-resort",
    name: "Kalahari Resort",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: ["kalahari-interior", "kalahari-entrance"],
  },
  {
    slug: "ave-blue-bell",
    name: "AVE Blue Bell",
    work: "Millwork",
    scope: "Architectural Millwork, Casework, Cabinetry",
    year: "2020",
    photos: ["ave-lounge", "ave-clubroom", "ave-lobby", "ave-dining", "ave-blue-bell"],
  },
  {
    slug: "bay-head-yacht-club",
    name: "Bay Head Yacht Club",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: [
      "bay-head-yacht-club-02",
      "bay-head-yacht-club-07",
      "bay-head-yacht-club-01",
    ],
  },
  {
    slug: "the-hearth-at-drexel",
    name: "The Hearth at Drexel",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: ["the-hearth-at-drexel-02", "the-hearth-at-drexel-03"],
  },
  {
    slug: "waugh-chapel-monarch-clubhouse",
    name: "Waugh Chapel Monarch Clubhouse",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: ["waugh-atrium"],
  },
  {
    slug: "st-lukes-quakertown",
    name: "St. Lukes Quakertown",
    work: "Casework",
    scope: "Casework",
    year: "2021",
    photos: ["st-lukes-quakertown-05"],
  },
  {
    slug: "cheston-elementary-school",
    name: "Cheston Elementary School",
    work: "Millwork & Casework",
    scope: "Millwork & Casework",
    year: "2020",
    photos: ["cheston-interior"],
  },
  {
    slug: "altitude-marketing",
    name: "Altitude Marketing",
    work: "Millwork",
    scope: "Architectural Millwork",
    year: "2019",
    photos: ["altitude-marketing-02"],
  },
  {
    slug: "milford-village",
    name: "Milford Village",
    work: "Millwork & Casework",
    scope: "Millwork & Casework",
    year: "2019",
    photos: ["milford-village"],
  },
]

export const CINEMA_PROJECTS: CinemaProject[] = PROJECTS_RAW

export function photoSrc(id: string) {
  return `/media/portfolio/${id}-1920.jpg`
}

export function projectUrl(slug: string) {
  return `/portfolio/project/${slug}/`
}

export type CinemaImage = { src: string; project: CinemaProject }

/** Round-robin so one project's photos do not bunch together. */
export const CINEMA_IMAGES: CinemaImage[] = (() => {
  const images: CinemaImage[] = []
  const max = Math.max(...CINEMA_PROJECTS.map((project) => project.photos.length))
  for (let index = 0; index < max; index++) {
    for (const project of CINEMA_PROJECTS) {
      const photo = project.photos[index]
      if (photo) images.push({ src: photoSrc(photo), project })
    }
  }
  return images
})()

export const CINEMA_SERVICES: CinemaService[] = [
  {
    name: "Architectural Millwork",
    url: "/services/architectural-millwork/",
    photo: "lancaster-history-08",
  },
  {
    name: "Commercial Casework",
    url: "/americase/",
    photo: "st-lukes-quakertown-05",
  },
  {
    name: "Acoustical",
    url: "/services/acoustical/",
    photo: "pa-archives-06",
  },
  {
    name: "Countertops",
    url: "/services/surfaces/",
    photo: "torre-restaurant-08",
  },
]

export const HERO_PICKS = [0, 1, 3, 5, 8, 6, 10].map((index) => CINEMA_PROJECTS[index])
export const FEATURED = [0, 1, 2, 4, 5, 8, 6, 10].map((index) => CINEMA_PROJECTS[index])

export const STATEMENT =
  "Architects and builders choose American Millwork & Cabinetry when craftsmanship matters."

export const STATEMENT_SUPPORT =
  "Institutions, offices, luxury residential, resorts, healthcare and retail."
