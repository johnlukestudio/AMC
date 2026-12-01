import { useRef } from "react"
import { PortfolioImage } from "./PortfolioImage"
import { ProjectCarousel } from "./ProjectCarousel"
import {
  PORTFOLIO_CARD_SIZES,
  PORTFOLIO_GALLERY_FULL_SIZES,
  PORTFOLIO_GALLERY_HALF_SIZES,
  PORTFOLIO_HERO_SIZES,
} from "./photos"
import { projectBySlug, projectSlides, PROJECTS, type ProjectImage } from "./projects"

function GalleryPhoto({
  item,
  className,
  sizes,
}: {
  item: ProjectImage
  className: string
  sizes: string
}) {
  return (
    <PortfolioImage
      id={item.src}
      alt={item.alt}
      sizes={sizes}
      className={className}
    />
  )
}

function Gallery({ items }: { items: ProjectImage[] }) {
  if (items.length === 4 && items.every((item) => item.ratio)) {
    return (
      <div className="mt-20 grid gap-2.5 md:mt-28 md:grid-cols-2">
        <div className="flex flex-col gap-2.5">
          <GalleryPhoto
            item={items[0]}
            sizes={PORTFOLIO_GALLERY_HALF_SIZES}
            className={`${items[0].ratio} w-full object-cover`}
          />
          <GalleryPhoto
            item={items[2]}
            sizes={PORTFOLIO_GALLERY_HALF_SIZES}
            className={`${items[2].ratio} w-full object-cover`}
          />
        </div>
        <div className="flex flex-col gap-2.5">
          <GalleryPhoto
            item={items[1]}
            sizes={PORTFOLIO_GALLERY_HALF_SIZES}
            className={`${items[1].ratio} w-full object-cover`}
          />
          <GalleryPhoto
            item={items[3]}
            sizes={PORTFOLIO_GALLERY_HALF_SIZES}
            className={`${items[3].ratio} w-full object-cover`}
          />
        </div>
      </div>
    )
  }

  const sizes =
    items.length > 1
      ? PORTFOLIO_GALLERY_HALF_SIZES
      : PORTFOLIO_GALLERY_FULL_SIZES
  return (
    <div
      className={`mt-20 grid gap-2.5 md:mt-28 ${
        items.length > 1 ? "md:grid-cols-2" : ""
      }`}
    >
      {items.map((item) => (
        <GalleryPhoto
          key={item.src}
          item={item}
          sizes={sizes}
          className={`${
            items.length === 1 ? "aspect-[16/9]" : "aspect-[4/5]"
          } w-full object-cover`}
        />
      ))}
    </div>
  )
}

function MoreProjects({ current }: { current: string }) {
  const scroller = useRef<HTMLDivElement>(null)
  const others = PROJECTS.filter((item) => item.slug !== current)
  function move(direction: number) {
    const el = scroller.current
    const card = el?.querySelector("a")
    if (!el || !card) return
    const gap = 16
    el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: "smooth" })
  }
  return (
    <section className="pb-16 pt-10" aria-label="More projects">
      <div className="mx-auto flex max-w-[1750px] items-end justify-between gap-6 px-6 md:px-10">
        <p className="text-caption-m uppercase tracking-[0.08em] text-black/50">More projects</p>
        <div className="flex items-center gap-3">
          <a href="/portfolio/all/" className="text-caption-s uppercase tracking-wide text-black/60 hover:text-black">
            All projects
          </a>
          <button type="button" className="hidden size-10 items-center justify-center rounded-full border border-black/20 md:inline-flex" aria-label="Previous projects" onClick={() => move(-1)}>
            ←
          </button>
          <button type="button" className="hidden size-10 items-center justify-center rounded-full border border-black/20 md:inline-flex" aria-label="Next projects" onClick={() => move(1)}>
            →
          </button>
        </div>
      </div>
      <div
        ref={scroller}
        className="mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 [scrollbar-width:none] md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {others.map((item) => (
          <a
            key={item.slug}
            href={`/portfolio/project/${item.slug}/`}
            className="w-[83.333%] shrink-0 snap-start md:w-[calc((100%-2rem)/3)]"
          >
            <div className="aspect-[3/2] overflow-hidden">
              <PortfolioImage
                id={item.image}
                alt={item.alt}
                sizes={PORTFOLIO_CARD_SIZES}
                pictureClassName="block size-full"
                className="size-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="mt-3 text-body2-s">
              <span className="capitalize">{item.name}</span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export function ProjectPage({ slug }: { slug: string }) {
  const project = projectBySlug(slug)
  if (!project) return null
  const hasCopy = Boolean(
    project.summary || project.details?.length || project.gallery.length,
  )

  return (
    <>
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden text-white">
        <ProjectCarousel
          slides={projectSlides(project).map((item) => ({ id: item.src, alt: item.alt }))}
          sizes={PORTFOLIO_HERO_SIZES}
          label={project.name}
          eager
          veil
          frameClassName="absolute inset-0"
        />
        <div className="absolute inset-x-0 top-[58%] h-px bg-white/50" />
        <div className="relative mx-auto h-full max-w-[1750px]">
          <div className="absolute inset-y-0 left-[75.7%] hidden w-px bg-white/50 md:block" />
          {project.place && (
            <p className="absolute left-6 top-[58%] -translate-y-[calc(100%+10px)] text-body2-s md:left-10">
              {project.place}
            </p>
          )}
          {project.type && (
            <p className="absolute left-[calc(75.7%+20px)] top-[58%] hidden -translate-y-[calc(100%+10px)] text-body2-s md:block">
              {project.type}
            </p>
          )}
          <h1 className="absolute bottom-10 left-6 text-h2-s md:text-h2-m xl:text-h2-l leading-[1.2] tracking-[-0.02em] md:left-10 ">
            {project.name}
          </h1>
        </div>
      </section>

      {hasCopy && (
        <section className="mx-auto max-w-[1750px] px-6 pb-24 pt-20 md:px-10 md:pb-32 md:pt-24">
          {(project.summary || project.details) && (
            <div className="grid gap-12 lg:grid-cols-[minmax(0,55%)_1fr_35%]">
              {project.summary && (
                <p className="text-h4-m xl:text-h4-l leading-[1.6] tracking-[-0.02em] ">
                  {project.summary}
                </p>
              )}
              {project.details && (
                <dl className="md:col-start-3">
                  {project.details.map((d) => (
                    <div
                      key={d.label}
                      className="flex gap-5 border-b border-black/50 px-2.5 py-3 text-body2-s"
                    >
                      <dt className="shrink-0">{d.label}:</dt>
                      <dd className="text-black/50">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          )}
          {project.gallery.length > 0 && <Gallery items={project.gallery} />}
        </section>
      )}

      <MoreProjects current={project.slug} />
    </>
  )
}
