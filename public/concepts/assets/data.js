/* Shared project data for the AMC homepage concepts.
   Photos are the site portfolio files. Names, years, and scope follow the portfolio records. */
window.AMC = (() => {
  const img = (id) => `/media/portfolio/${id}-1920.jpg`;
  const projects = [
    { slug: "torre-restaurant", name: "Torre Restaurant", sector: "Hospitality", scope: "Architectural Millwork", year: "2019",
      photos: ["torre-restaurant-04", "torre-restaurant-01", "torre-restaurant-06", "torre-restaurant-07", "torre-restaurant-08", "torre-restaurant-02"] },
    { slug: "mattison-estates", name: "Mattison Estates", sector: "Residential", scope: "Architectural Millwork", year: "2022",
      photos: ["mattison-library", "mattison-lounge"] },
    { slug: "lancaster-history", name: "Lancaster History", sector: "Cultural", scope: "Casework", year: "2012",
      photos: ["lancaster-history-08", "lancaster-history-02", "lancaster-history-05", "lancaster-history-06"] },
    { slug: "mount-airy-casino", name: "Mount Airy Casino", sector: "Gaming & Resort", scope: "Architectural Millwork", year: "2019",
      photos: ["mount-airy-casino-02", "mount-airy-casino-03", "mount-airy-casino-04", "mount-airy-casino-01"] },
    { slug: "lehigh-country-club", name: "Lehigh Country Club", sector: "Private Clubs", scope: "Architectural Millwork", year: "2019",
      photos: ["lehigh-country-club-06", "lehigh-country-club-05", "lehigh-country-club-07"] },
    { slug: "washington-crossing", name: "Washington Crossing", sector: "Cultural", scope: "Architectural Millwork", year: "2017",
      photos: ["washington-interior", "washington-hall", "washington-reception", "washington-wall"] },
    { slug: "lvhn-childrens-hospital", name: "LVHN Children's Hospital", sector: "Healthcare", scope: "Architectural Millwork", year: "2019",
      photos: ["lvhn-childrens-hospital-08", "lvhn-childrens-hospital-03", "lvhn-childrens-hospital-06"] },
    { slug: "kalahari-resort", name: "Kalahari Resort", sector: "Hospitality", scope: "Architectural Millwork", year: "2019",
      photos: ["kalahari-interior", "kalahari-entrance"] },
    { slug: "ave-blue-bell", name: "AVE Blue Bell", sector: "Multifamily", scope: "Architectural Millwork, Casework, Cabinetry", year: "2020",
      photos: ["ave-lounge", "ave-clubroom", "ave-lobby", "ave-dining", "ave-blue-bell"] },
    { slug: "bay-head-yacht-club", name: "Bay Head Yacht Club", sector: "Private Clubs", scope: "Architectural Millwork", year: "2019",
      photos: ["bay-head-yacht-club-02", "bay-head-yacht-club-07", "bay-head-yacht-club-01"] },
    { slug: "the-hearth-at-drexel", name: "The Hearth at Drexel", sector: "Senior Living", scope: "Architectural Millwork", year: "2019",
      photos: ["the-hearth-at-drexel-02", "the-hearth-at-drexel-03"] },
    { slug: "waugh-chapel-monarch-clubhouse", name: "Waugh Chapel Monarch Clubhouse", sector: "Multifamily", scope: "Architectural Millwork", year: "2019",
      photos: ["waugh-atrium"] },
    { slug: "st-lukes-quakertown", name: "St. Lukes Quakertown", sector: "Healthcare", scope: "Casework", year: "2021",
      photos: ["st-lukes-quakertown-05"] },
    { slug: "cheston-elementary-school", name: "Cheston Elementary School", sector: "Education", scope: "Millwork & Casework", year: "2020",
      photos: ["cheston-interior"] },
    { slug: "altitude-marketing", name: "Altitude Marketing", sector: "Workplace", scope: "Architectural Millwork", year: "2019",
      photos: ["altitude-marketing-02"] },
    { slug: "milford-village", name: "Milford Village", sector: "Residential", scope: "Millwork & Casework", year: "2019",
      photos: ["milford-village"] },
  ].map((p, i) => ({ ...p, n: String(i + 1).padStart(2, "0"), url: `/portfolio/project/${p.slug}/`, cover: img(p.photos[0]), images: p.photos.map(img) }));

  const allImages = [];
  for (let k = 0; k < Math.max(...projects.map((p) => p.photos.length)); k++)
    projects.forEach((p) => { if (p.photos[k]) allImages.push({ src: img(p.photos[k]), project: p }); });
  const sectors = [...new Set(projects.map((p) => p.sector))];

  const services = [
    { name: "Architectural Millwork", url: "/services/architectural-millwork/", img: img("lancaster-history-08") },
    { name: "Commercial Casework", url: "/americase/", img: img("st-lukes-quakertown-05") },
    { name: "Acoustical", url: "/services/acoustical/", img: img("washington-interior") },
    { name: "Countertops", url: "/services/surfaces/", img: img("torre-restaurant-08") },
  ];

  const nav = [
    ["Portfolio", "/portfolio/all/"],
    ["Services", "/services/"],
    ["About Us", "/about/"],
    ["News", "/news/"],
  ];

  return { img, projects, allImages, sectors, services, nav, contact: "/contact/", email: "info@amcmillwork.com" };
})();
