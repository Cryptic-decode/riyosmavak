import Image from "next/image";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { BrandLogo } from "@/components/brand-logo";
import { EnquiryForm } from "@/components/enquiry-form";
import { SiteHeader } from "@/components/site-header";
import { services, siteConfig } from "@/data/site";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "HardwareStore",
  name: siteConfig.name,
  description: siteConfig.description,
  email: siteConfig.email,
  telephone: siteConfig.phones[0],
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.area,
    addressRegion: siteConfig.address.city,
    addressCountry: "NG",
  },
  areaServed: {
    "@type": "AdministrativeArea",
    name: "Lagos State, Nigeria",
  },
};

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Home() {
  const currentYear = await getCurrentYear();

  return (
    <main id="top" className="site-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <SiteHeader />

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="eyebrow">Building supply · Lagos, Nigeria</p>
          <h1 id="hero-title">Reliable materials for projects built to last.</h1>
          <p className="hero__intro">
            Cement, quality concrete blocks and essential building materials supplied with practical
            guidance and dependable local support.
          </p>
          <div className="hero__actions">
            <Link className="button button--gold" href="#materials">
              Explore materials
            </Link>
            <a
              className="button button--ghost"
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              Talk to our team
            </a>
          </div>
        </div>

        <figure className="hero__media">
          <Image
            src="/images/materials-yard-lagos.webp"
            alt="A representative building materials yard in a Lagos setting"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 46vw"
            className="hero__image"
          />
          <div className="hero__overlay" />
          <figcaption>Representative materials-yard imagery</figcaption>
        </figure>
      </section>

      <section className="trust-strip" aria-label="Business strengths">
        <p>Practical local support</p>
        <p>Flexible order quantities</p>
        <p>Project-based enquiries</p>
        <p>Property and trade support</p>
      </section>

      <section className="materials-section section" id="materials">
        <div className="section-heading">
          <p className="eyebrow eyebrow--dark">Materials</p>
          <h2>Start with what your site needs now.</h2>
          <p>
            Tell us the quantity and delivery location. We will confirm current pricing,
            availability and the next practical step.
          </p>
        </div>

        <div className="materials-grid">
          <article className="material-card material-card--large">
            <div className="material-card__image">
              <Image
                src="/images/cement-warehouse-lagos.webp"
                alt="Lafarge Elephant cement bags stacked in a local warehouse"
                fill
                sizes="(max-width: 760px) 100vw, 58vw"
              />
            </div>
            <div className="material-card__content">
              <div>
                <h3>Cement supply</h3>
                <p>Enquire about bag quantities, site delivery and repeat supply.</p>
              </div>
              <Link href="#enquiry">Make an enquiry</Link>
            </div>
          </article>

          <article className="material-card">
            <div className="material-card__image">
              <Image
                src="/images/concrete-block-yard-lagos.webp"
                alt="Concrete blocks curing in a Nigerian block-making yard"
                fill
                sizes="(max-width: 760px) 100vw, 42vw"
              />
            </div>
            <div className="material-card__content">
              <div>
                <h3>Concrete blocks</h3>
                <p>Discuss suitable block types and quantities for your project.</p>
              </div>
              <Link href="#enquiry">Make an enquiry</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="services-section section" id="services">
        <div className="section-heading section-heading--light">
          <p className="eyebrow">One dependable partner</p>
          <h2>Support beyond a single delivery.</h2>
          <p>
            From materials and block production to property and trade enquiries, choose the
            support you need and start a direct conversation with our team.
          </p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <article
              key={service.title}
              className={`service-card ${service.className}`.trim()}
            >
              <span className="service-card__number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="service-card__body">
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </div>
              <Link
                className="service-card__link"
                href="#enquiry"
                aria-label={`Enquire about ${service.title.toLowerCase()}`}
              >
                Enquire <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="company-section section" id="company">
        <div className="company-section__intro">
          <p className="eyebrow eyebrow--dark">How we work</p>
          <h2>A straightforward path from enquiry to supply.</h2>
          <p>
            We keep the first step simple, then confirm the details directly before any order
            moves forward.
          </p>
        </div>

        <div className="process-list">
          <article>
            <span>01</span>
            <div>
              <h3>Tell us what you need</h3>
              <p>Share the material, quantity, project location and preferred timing.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h3>We confirm the details</h3>
              <p>Our team checks availability, current pricing and delivery requirements.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h3>Agree the next step</h3>
              <p>You receive clear information before committing to an order or delivery.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="enquiry-section section" id="enquiry">
        <div className="enquiry-section__copy">
          <p className="eyebrow eyebrow--dark">Request a quote</p>
          <h2>Let’s prepare for your next delivery.</h2>
          <p>
            Send the basics now. A member of the Riyos Mavak team will confirm price,
            availability and logistics with you.
          </p>
          <div className="contact-list">
            {siteConfig.phones.map((phone, index) => (
              <a key={phone} href={`tel:${siteConfig.phoneLinks[index]}`}>
                {phone}
              </a>
            ))}
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </div>
        </div>
        <EnquiryForm />
      </section>

      <footer className="site-footer">
        <div className="footer-lead">
          <Link href="#top" aria-label="Back to the top">
            <BrandLogo inverse />
          </Link>
          <p>Materials, property and trade support for people building with purpose.</p>
        </div>

        <div className="footer-grid">
          <div>
            <small>Visit</small>
            <p>
              {siteConfig.address.street}
              <br />
              {siteConfig.address.area}, {siteConfig.address.city}.
            </p>
          </div>
          <div>
            <small>Contact</small>
            <a href={`tel:${siteConfig.phoneLinks[0]}`}>{siteConfig.phones[0]}</a>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </div>
          <div>
            <small>Company</small>
            <Link href="#materials">Materials</Link>
            <Link href="#services">Services</Link>
            <Link href="#enquiry">Enquiries</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {currentYear} {siteConfig.name}</span>
          <Link href="#top">Back to top ↑</Link>
        </div>
      </footer>
    </main>
  );
}
