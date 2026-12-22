import Link from "next/link";
import { Suspense } from "react";
import { AdminPortal } from "@/components/admin/admin-portal";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin, getAdminDisplayName } from "@/lib/admin-auth";
import type { AdminEnquiry } from "@/lib/enquiries";
import type { InventoryItem } from "@/lib/inventory";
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

  const [enquiryResult, inventoryResult] = supabase
    ? await Promise.all([
        supabase
          .from("enquiries")
          .select("id,name,phone,email,subject,message,status,created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("inventory")
          .select("id,product_name,brand_or_variant,category,unit,stock_quantity,reorder_level,selling_price,stocking_method,notes,created_at,updated_at")
          .order("product_name"),
      ])
    : [
        { data: null, error: new Error("Database configuration is missing.") },
        { data: null, error: new Error("Database configuration is missing.") },
      ];

  return (
    <AdminPortal
      adminName={getAdminDisplayName(admin)}
      adminEmail={admin.email ?? ""}
      enquiries={(enquiryResult.data ?? []) as AdminEnquiry[]}
      inventory={(inventoryResult.data ?? []) as InventoryItem[]}
      enquiryLoadError={Boolean(enquiryResult.error)}
      inventoryLoadError={Boolean(inventoryResult.error)}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}
