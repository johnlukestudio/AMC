import { PortfolioImage } from "./PortfolioImage"
import { PORTFOLIO_HERO_SIZES } from "./photos"
import { MoreProjectsCarousel, ProjectPhotoCarousel } from "./ProjectCarousels"
import { projectBySlug, PROJECTS, type ProjectImage } from "./projects"

export function ProjectPage({ slug }: { slug: string }) {
  const project = projectBySlug(slug)
  if (!project) return null
  const index = PROJECTS.findIndex((item) => item.slug === project.slug)
  const others = [...PROJECTS.slice(index + 1), ...PROJECTS.slice(0, index)]
  const photos: ProjectImage[] = project.gallery.some((item) => item.src === project.image)
    ? project.gallery
    : [{ src: project.image, alt: project.alt }, ...project.gallery]
  const hasCopy = Boolean(project.summary || project.details?.length)

  return (
    <>
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden text-white">
        <PortfolioImage
          id={project.image}
          alt={project.alt}
          sizes={PORTFOLIO_HERO_SIZES}
          pictureClassName="absolute inset-0 block size-full"
          className="size-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-black/35" />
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
          <h1 className="absolute bottom-10 left-6 text-h2-s leading-[1.2] tracking-[-0.02em] md:left-10 md:text-h2-m xl:text-h2-l">
            {project.name}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-[1750px] px-6 pb-24 pt-20 md:px-10 md:pb-32 md:pt-24">
        {hasCopy && (
          <div className="grid gap-12 lg:grid-cols-[minmax(0,55%)_1fr_35%]">
            {project.summary && (
              <p className="text-h4-m leading-[1.6] tracking-[-0.02em] xl:text-h4-l">{project.summary}</p>
            )}
            {project.details && (
              <dl className="md:col-start-3">
                {project.details.map((d) => (
                  <div key={d.label} className="flex gap-5 border-b border-black/50 px-2.5 py-3 text-body2-s">
                    <dt className="shrink-0">{d.label}:</dt>
                    <dd className="text-black/50">{d.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
        <ProjectPhotoCarousel name={project.name} photos={photos} spaced={hasCopy} />
      </section>

      <MoreProjectsCarousel projects={others} />
    </>
  )
}
