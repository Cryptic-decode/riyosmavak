import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { OrderRequestForm } from "@/components/order-request-form";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/data/site";
import { getOrderCatalog } from "@/lib/inventory-catalog";

export const metadata: Metadata = {
  title: "Order Request | Riyos Mavak Limited",
  description: "Request cement, concrete blocks and building materials from Riyos Mavak Limited in Lagos.",
};

async function OrderFormSection() {
  const catalog = await getOrderCatalog();

  return <OrderRequestForm catalog={catalog} />;
}

function OrderFormFallback() {
  return (
    <div className="order-form-skeleton" role="status">
      Preparing the materials list…
    </div>
  );
}

export default function OrderRequestPage() {
  return (
    <main className="order-page">
      <div className="order-page__header">
        <SiteHeader darkBackground />
        <div className="order-page__intro">
          <p className="eyebrow">Material order request</p>
          <h1>Tell us what your project needs.</h1>
          <p>
            Send your material requirements and delivery details. Our team will confirm
            availability, pricing and payment directly with you.
          </p>
        </div>
      </div>

      <section className="order-page__content" aria-labelledby="order-form-heading">
        <div className="order-page__guidance">
          <p className="eyebrow eyebrow--dark">Before you submit</p>
          <h2 id="order-form-heading">Request materials without paying online.</h2>
          <p>
            Submitting this form does not reserve stock or confirm a delivery. We will contact
            you through your preferred details to agree the final price and next step.
          </p>
          <div className="order-page__steps">
            <p><span>01</span>Select your materials and quantities.</p>
            <p><span>02</span>Choose delivery or pickup.</p>
            <p><span>03</span>Wait for confirmation from our team.</p>
          </div>
        </div>
        <Suspense fallback={<OrderFormFallback />}>
          <OrderFormSection />
        </Suspense>
      </section>

      <footer className="order-page__footer">
        <Link href="/" aria-label="Return to the Riyos Mavak website">
          <BrandLogo inverse />
        </Link>
        <div>
          <a href={`tel:${siteConfig.phoneLinks[0]}`}>{siteConfig.phones[0]}</a>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
        </div>
      </footer>
    </main>
  );
}
