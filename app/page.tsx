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
            <Link
              className="button button--ghost"
              href="#enquiry"
            >
              Talk to our team
            </Link>
          </div>
        </div>

        <figure className="hero__media">
          <Image
            src="/images/materials-yard-lagos.webp"
            alt="A building materials yard in a Lagos setting"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 46vw"
            className="hero__image"
          />
          <div className="hero__overlay" />
        </figure>
      </section>

      <section className="trust-strip" aria-label="Business strengths">
        <p>Lagos-based support</p>
        <p>Cement and concrete blocks</p>
        <p>Delivery or pickup requests</p>
        <p>Direct order follow-up</p>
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
          <article className="material-card">
            <div className="material-card__image">
              <Image
                src="/images/cement-warehouse-lagos.webp"
                alt="Lafarge Elephant cement bags stacked in a local warehouse"
                fill
                sizes="(max-width: 760px) 100vw, 50vw"
              />
            </div>
            <div className="material-card__content">
              <h3>Cement supply</h3>
              <p>Bag quantities, site delivery and repeat supply for active projects.</p>
            </div>
          </article>

          <article className="material-card">
            <div className="material-card__image">
              <Image
                src="/images/concrete-block-yard-lagos.webp"
                alt="Concrete blocks curing in a Nigerian block-making yard"
                fill
                sizes="(max-width: 760px) 100vw, 50vw"
              />
            </div>
            <div className="material-card__content">
              <h3>Concrete blocks</h3>
              <p>Suitable block types and quantities for residential and commercial projects.</p>
            </div>
          </article>
        </div>
        <div className="materials-action">
          <Link className="button button--dark" href="/order-request">
            Request materials
          </Link>
          <p>We will confirm price, availability and payment details directly with you.</p>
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
            </article>
          ))}
        </div>
      </section>

      <section className="company-section section" id="company">
        <div className="company-section__intro">
          <p className="eyebrow eyebrow--dark">About Riyos Mavak</p>
          <h2>Local support for building, property and trade.</h2>
          <p>
            Based in Ibeju-Lekki, Lagos, Riyos Mavak Limited supplies building materials, produces
            concrete blocks and handles property, import and export enquiries.
          </p>
        </div>

        <div className="process-list">
          <article>
            <span>01</span>
            <div>
              <h3>Start with your requirement</h3>
              <p>Request materials online or send an enquiry about another service.</p>
            </div>
          </article>
          <article>
            <span>02</span>
            <div>
              <h3>Speak directly with our team</h3>
              <p>We confirm the relevant details, including availability, pricing and logistics.</p>
            </div>
          </article>
          <article>
            <span>03</span>
            <div>
              <h3>Choose how to proceed</h3>
              <p>Once the details are clear, we agree the next practical step with you.</p>
            </div>
          </article>
        </div>
      </section>

      <section className="enquiry-section section" id="enquiry">
        <div className="enquiry-section__copy">
          <p className="eyebrow eyebrow--dark">Enquiries and quotes</p>
          <h2>Tell us what you need.</h2>
          <p>
            Ask about materials, property or trade. A member of the Riyos Mavak team will
            review your enquiry and contact you directly.
          </p>
          <div className="contact-list">
            <div>
              <small>Call</small>
              <span>
                {siteConfig.phones.map((phone, index) => (
                  <a key={phone} href={`tel:${siteConfig.phoneLinks[index]}`}>
                    {phone}
                  </a>
                ))}
              </span>
            </div>
            <div>
              <small>Email</small>
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </div>
          </div>
        </div>
        <EnquiryForm />
      </section>

      <footer className="site-footer">
        <div className="footer-lead">
          <Link href="#top" aria-label="Back to the top">
            <BrandLogo inverse />
          </Link>
          <p>Building materials, block production, property and trade support in Lagos.</p>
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
            <Link href="#enquiry">Contact</Link>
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
