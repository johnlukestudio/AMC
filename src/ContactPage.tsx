import { useState } from "react"
import { NortheastMap } from "./NortheastMap"

const asset = "/media"
const MAPS_HREF = "https://maps.google.com/?q=840+Broad+St+Emmaus+PA+18049"
const SERVED = [
  "Pennsylvania",
  "New Jersey",
  "New York",
  "Delaware",
  "Maryland",
]

function Eyebrow({
  children,
  className = "text-current",
}: {
  children: string
  className?: string
}) {
  return <span className={`kicker leading-none ${className}`}>{children}</span>
}

export function ContactPage() {
  const [sent, setSent] = useState(false)
  const field =
    "w-full rounded-lg border border-black/20 bg-white px-4 py-3 text-body2-s text-black outline-none transition placeholder:text-black/30 hover:border-black/40 focus:border-dark-950 focus:ring-4 focus:ring-green-100"
  return (
    <>
      <section className="relative min-h-[70vh] bg-dark-950 md:min-h-[84vh]">
        <img
          src={`${asset}/loops/loop06.jpg`}
          alt="Aerial view of the American Millwork & Cabinetry plant in the Lehigh Valley, Pennsylvania"
          width={1920}
          height={1080}
          className="absolute inset-0 size-full object-cover object-[32%_center] md:object-center"
          loading="eager"
          decoding="auto"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgb(30 30 30 / 0.55) 0%, rgb(30 30 30 / 0.08) 18%, rgb(30 30 30 / 0) 42%, rgb(30 30 30 / 0.28) 70%, rgb(30 30 30 / 0.78) 100%)",
          }}
        />
        <div className="relative mx-auto flex min-h-[70vh] max-w-[1750px] flex-col justify-end px-6 pt-28 pb-10 md:min-h-[84vh] md:px-10 md:pt-32 md:pb-16">
          <Eyebrow className="text-white">contact</Eyebrow>
          <h1 className="mt-4 max-w-[12ch] text-h2-s leading-[0.95] text-white md:text-h2-m">
            How to Find Us
          </h1>
          <p className="mt-5 max-w-[36ch] text-body1-s leading-[1.5] text-white/80">
            Shop and main office in the Lehigh Valley, Pennsylvania.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1750px] items-start gap-12 px-6 py-16 md:grid-cols-2 md:gap-20 md:px-10 md:py-28">
        <div className="rounded-2xl border border-black/10 bg-green-50 p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.04)] md:p-10">
          {sent ? (
            <p
              role="status"
              className="rounded-lg border border-black/10 bg-white p-6 text-body2-s leading-[1.6] text-black/70"
            >
              Thanks, your message is on its way. Our team will get back to you
              shortly.
            </p>
          ) : (
            <form
              className="flex flex-col gap-6"
              onSubmit={(e) => {
                e.preventDefault()
                setSent(true)
              }}
            >
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block kicker text-dark-950"
                >
                  Name
                  <span className="ml-1 text-black/40" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="contact-name"
                  required
                  name="name"
                  autoComplete="name"
                  placeholder="Jane Smith"
                  className={field}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block kicker text-dark-950"
                >
                  Email
                  <span className="ml-1 text-black/40" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="contact-email"
                  required
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={field}
                />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block kicker text-dark-950"
                >
                  Message
                  <span className="ml-1 text-black/40" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  name="message"
                  placeholder="Tell us about your project"
                  rows={5}
                  className={`${field} resize-y`}
                />
              </div>
              <button
                type="submit"
                className="mt-2 h-[52px] w-full rounded-full bg-dark-950 text-caption-s font-medium uppercase tracking-wide text-white transition-colors duration-300 hover:bg-black/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-200"
              >
                Send message
              </button>
            </form>
          )}
        </div>

        <div className="md:pt-2">
          <Eyebrow>the shop</Eyebrow>
          <h2 className="mt-4 max-w-[14ch] text-h3-s leading-[1.1] text-dark-950 md:text-h3-m">
            The Lehigh Valley plant.
          </h2>
          <p className="mt-5 max-w-[42ch] text-body1-s leading-[1.6] text-black/70">
            Call, visit, or send a note. An additional office is in Annapolis,
            Maryland.
          </p>
          <dl className="mt-10 border-t border-black/15">
            <div className="grid grid-cols-1 gap-1 border-b border-black/15 py-5 sm:grid-cols-[120px_1fr] sm:gap-6">
              <dt className="kicker text-black/45">Phone</dt>
              <dd>
                <a
                  href="tel:+16109650040"
                  className="text-body1-s text-dark-950 underline underline-offset-4"
                >
                  (610) 965-0040
                </a>
              </dd>
            </div>
            <div className="grid grid-cols-1 gap-1 border-b border-black/15 py-5 sm:grid-cols-[120px_1fr] sm:gap-6">
              <dt className="kicker text-black/45">Address</dt>
              <dd className="text-body1-s leading-[1.5] text-dark-950">
                <p>840 Broad St</p>
                <p>Emmaus, PA 18049</p>
                <a
                  href={MAPS_HREF}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-caption-s uppercase tracking-wide text-dark-950 underline underline-offset-4"
                >
                  Open in Maps
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="bg-green-50">
        <div className="mx-auto grid max-w-[1750px] items-center gap-12 px-6 py-16 md:px-10 md:py-28 lg:grid-cols-[minmax(260px,0.7fr)_minmax(0,1.3fr)] lg:gap-16">
          <div>
            <Eyebrow>service area</Eyebrow>
            <h2 className="mt-4 text-h2-s leading-[0.95] text-dark-950 md:text-h2-m">
              Serving the Northeast
            </h2>
            <p className="mt-6 max-w-[34ch] text-body1-s leading-[1.6] text-black/70">
              Five states from the Lehigh Valley plant, with an office in
              Annapolis.
            </p>
            <ul className="mt-10 border-t border-black/15">
              {SERVED.map((state) => (
                <li
                  key={state}
                  className="border-b border-black/15 py-3 text-h4-s text-dark-950"
                >
                  {state}
                </li>
              ))}
            </ul>
          </div>
          <NortheastMap />
        </div>
      </section>
    </>
  )
}
