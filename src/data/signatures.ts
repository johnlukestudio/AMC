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
  { name: "Meredith Pigeon", slug: "meredith-pigeon" },
  { name: "Linda Reitz", slug: "linda-reitz" },
  { name: "Stephanie Sfarra", slug: "stephanie-sfarra" },
  { name: "Christopher Robbins", slug: "christopher-robbins" },
  { name: "Albert Pohl", slug: "albert-pohl" },
  { name: "Hunter Verrastro", slug: "hunter-verrastro" },
  { name: "Chad Everett", slug: "chad-everett" },
  { name: "Chris Mizerny", slug: "chris-mizerny" },
  { name: "Jeff Golden", slug: "jeff-golden" },
  { name: "Ken Andrew", slug: "ken-andrew" },
  { name: "Ron Burke", slug: "ron-burke" },
  { name: "Daniel G Smith CPA", slug: "daniel-smith" },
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
