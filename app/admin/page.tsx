import Link from "next/link";
import { Suspense } from "react";
import { AdminPortal } from "@/components/admin/admin-portal";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/admin-auth";
import type { AdminEnquiry } from "@/lib/enquiries";
import { createAdminClient } from "@/lib/supabase/server";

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

  return <AdminPortal adminEmail={admin.email ?? "Administrator"} enquiries={(data ?? []) as AdminEnquiry[]} hasLoadError={Boolean(error)} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}
