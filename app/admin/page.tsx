import Link from "next/link";
import { Suspense } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { LoginForm } from "@/components/admin/login-form";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getAdmin } from "@/lib/admin-auth";
import type { EnquiryStatus } from "@/lib/enquiries";
import { createAdminClient } from "@/lib/supabase/server";

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
};

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function DashboardSkeleton() {
  return (
    <main className="admin-shell">
      <div className="admin-page-loader">Loading enquiries…</div>
    </main>
  );
}

function AdminLogin() {
  return (
    <main className="admin-login">
      <section className="admin-login__intro">
        <Link href="/" aria-label="Return to the Riyos Mavak website">
          <BrandLogo inverse />
        </Link>
        <div>
          <p className="eyebrow">Private workspace</p>
          <h1>Manage customer enquiries in one place.</h1>
          <p>Review new requests, follow up with customers and keep each enquiry current.</p>
        </div>
        <small>Authorised team members only</small>
      </section>

      <section className="admin-login__panel" aria-labelledby="admin-login-title">
        <div className="admin-login__card">
          <p className="admin-kicker">Riyos Mavak Admin</p>
          <h2 id="admin-login-title">Welcome back</h2>
          <p>Sign in with your approved administrator account.</p>
          <LoginForm />
          <Link className="admin-login__back" href="/">
            ← Return to website
          </Link>
        </div>
      </section>
    </main>
  );
}

async function AdminContent() {
  const admin = await getAdmin();

  if (!admin) {
    return <AdminLogin />;
  }

  const supabase = createAdminClient();

  const { data, error } = supabase
    ? await supabase
        .from("enquiries")
        .select("id,name,phone,email,subject,message,status,created_at")
        .order("created_at", { ascending: false })
        .limit(100)
    : { data: null, error: new Error("Database configuration is missing.") };

  const enquiries = (data ?? []) as Enquiry[];
  const newCount = enquiries.filter((enquiry) => enquiry.status === "new").length;
  const activeCount = enquiries.filter((enquiry) =>
    ["contacted", "quoted"].includes(enquiry.status),
  ).length;
  const closedCount = enquiries.filter((enquiry) => enquiry.status === "closed").length;

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <Link href="/" aria-label="Open the Riyos Mavak website">
          <BrandLogo inverse />
        </Link>
        <div className="admin-header__account">
          <span>{admin.email}</span>
          <SignOutButton />
        </div>
      </header>

      <div className="admin-content">
        <div className="admin-title-row">
          <div>
            <p className="admin-kicker">Enquiry management</p>
            <h1>Customer enquiries</h1>
            <p>Review incoming requests and keep follow-up progress current.</p>
          </div>
          <Link className="admin-view-site" href="/" target="_blank" rel="noreferrer">
            View website ↗
          </Link>
        </div>

        <section className="admin-stats" aria-label="Enquiry summary">
          <article>
            <span>All enquiries</span>
            <strong>{enquiries.length}</strong>
          </article>
          <article>
            <span>New</span>
            <strong>{newCount}</strong>
          </article>
          <article>
            <span>In progress</span>
            <strong>{activeCount}</strong>
          </article>
          <article>
            <span>Closed</span>
            <strong>{closedCount}</strong>
          </article>
        </section>

        <section className="admin-enquiries" aria-labelledby="enquiries-title">
          <div className="admin-enquiries__heading">
            <div>
              <p className="admin-kicker">Latest first</p>
              <h2 id="enquiries-title">Enquiries</h2>
            </div>
            <span>Showing up to 100</span>
          </div>

          {error ? (
            <div className="admin-state admin-state--error">
              <h3>Enquiries could not be loaded</h3>
              <p>Check the Supabase configuration and try refreshing this page.</p>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="admin-state">
              <h3>No enquiries yet</h3>
              <p>New customer enquiries will appear here after they submit the website form.</p>
              <Link href="/#enquiry">Open enquiry form</Link>
            </div>
          ) : (
            <div className="enquiry-list">
              {enquiries.map((enquiry) => (
                <article className="enquiry-item" key={enquiry.id}>
                  <div className="enquiry-item__identity">
                    <span>{enquiry.subject}</span>
                    <h3>{enquiry.name}</h3>
                    <time dateTime={enquiry.created_at}>
                      {dateFormatter.format(new Date(enquiry.created_at))}
                    </time>
                  </div>

                  <p className="enquiry-item__message">{enquiry.message}</p>

                  <div className="enquiry-item__contact">
                    <a href={`tel:${enquiry.phone}`}>{enquiry.phone}</a>
                    {enquiry.email ? <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a> : null}
                  </div>

                  <EnquiryStatusSelect
                    enquiryId={enquiry.id}
                    initialStatus={enquiry.status}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}
