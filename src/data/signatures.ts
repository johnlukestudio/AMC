/**
 * Email signatures live as standalone HTML files in ./signatures, one file per slug.
 * This module only maps a slug to the file's full text. It does not read names,
 * addresses, or layout from inside the files.
 *
 * To replace a signature, drop a new <slug>.html into ./signatures and rebuild.
 * To change who is listed, or the order, edit EMAIL_SIGNATURES below.
 */

export const EMAIL_SIGNATURES = [
  { name: "George Reitz", slug: "george-reitz" },
  { name: "Josh Baker", slug: "josh-baker" },
  { name: "Mark Cuce", slug: "mark-cuce" },
  { name: "Dave Dardas", slug: "dave-dardas" },
  { name: "Jeff Eldridge", slug: "jeff-eldridge" },
  { name: "Larry Everett", slug: "larry-everett" },
  { name: "Tyler Ferrel", slug: "tyler-ferrel" },
  { name: "Chris Franczak", slug: "chris-franczak" },
  { name: "Rafael Galeano", slug: "rafael-galeano" },
  { name: "Gus Inga", slug: "gus-inga" },
  { name: "Nate Kreider", slug: "nate-kreider" },
  { name: "Dave Lamb", slug: "dave-lamb" },
  { name: "Don Litz", slug: "don-litz" },
  { name: "Kristen Luckenbach", slug: "kristen-luckenbach" },
  { name: "Chris Mitchell", slug: "chris-mitchell" },
  { name: "Chris Mizerny", slug: "chris-mizerny" },
  { name: "Kyle Morgan", slug: "kyle-morgan" },
  { name: "Meredith Pigeon", slug: "meredith-pigeon" },
  { name: "Albert Pohl", slug: "albert-pohl" },
  { name: "Linda Reitz", slug: "linda-reitz" },
  { name: "Chris Robbins", slug: "christopher-robbins" },
  { name: "Jay Sands", slug: "jay-sands" },
  { name: "Stephanie Sfarra", slug: "stephanie-sfarra" },
  { name: "Tom Shields", slug: "tom-shields" },
  { name: "Mark Smith", slug: "mark-smith" },
  { name: "Kevin Strohl", slug: "kevin-strohl" },
  { name: "Brian Suelke", slug: "brian-suelke" },
  { name: "Steve Swingle", slug: "steve-swingle" },
  { name: "Hunter Verrastro", slug: "hunter-verrastro" },
  { name: "Andrew Wagner", slug: "andrew-wagner" },
  { name: "Max Watters", slug: "max-watters" },
] as const

export type EmailSignature = (typeof EMAIL_SIGNATURES)[number]

const signatureFiles = import.meta.glob("./signatures/*.html", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>

const htmlBySlug = new Map<string, string>()

for (const [filePath, html] of Object.entries(signatureFiles)) {
  const fileName = filePath.split("/").pop() ?? ""
  const slug = fileName.replace(/\.html$/, "")
  if (slug) htmlBySlug.set(slug, html)
}

for (const person of EMAIL_SIGNATURES) {
  if (!htmlBySlug.has(person.slug)) {
    throw new Error(`Missing src/data/signatures/${person.slug}.html`)
  }
}

/** Full HTML file for a roster slug. Throws if that file is not in the folder. */
export function signatureHtml(slug: string): string {
  const html = htmlBySlug.get(slug)
  if (!html) throw new Error(`Missing src/data/signatures/${slug}.html`)
  return html
}
