import Link from "next/link";
import { Suspense } from "react";
import { AdminPortal } from "@/components/admin/admin-portal";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/admin/login-form";
import type { ActivityLog } from "@/lib/activity";
import { getAdmin, getAdminDisplayName } from "@/lib/admin-auth";
import type { AdminEnquiry } from "@/lib/enquiries";
import type { InventoryItem } from "@/lib/inventory";
import type { AdminOrderRequest } from "@/lib/order-requests";
import { createAdminClient } from "@/lib/supabase/server";

function DashboardSkeleton() {
  return (
    <main className="admin-shell">
      <div className="admin-page-loader">Loading workspace…</div>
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
          <h1>Manage daily operations in one place.</h1>
          <p>Review customer requests, maintain inventory and keep every follow-up current.</p>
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

  const [enquiryResult, inventoryResult, orderResult, activityResult] = supabase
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
        supabase
          .from("order_requests")
          .select("id,customer_name,phone,email,fulfillment_method,delivery_address,preferred_delivery_date,notes,status,created_at,order_request_items(id,inventory_id,product_name,quantity,unit)")
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("activity_logs")
          .select("id,actor_type,actor_name,action,entity_type,entity_id,summary,metadata,created_at")
          .order("created_at", { ascending: false })
          .limit(200),
      ])
    : [
        { data: null, error: new Error("Database configuration is missing.") },
        { data: null, error: new Error("Database configuration is missing.") },
        { data: null, error: new Error("Database configuration is missing.") },
        { data: null, error: new Error("Database configuration is missing.") },
      ];

  return (
    <AdminPortal
      adminName={getAdminDisplayName(admin)}
      adminEmail={admin.email ?? ""}
      enquiries={(enquiryResult.data ?? []) as AdminEnquiry[]}
      inventory={(inventoryResult.data ?? []) as InventoryItem[]}
      orders={(orderResult.data ?? []) as AdminOrderRequest[]}
      activities={(activityResult.data ?? []) as ActivityLog[]}
      enquiryLoadError={Boolean(enquiryResult.error)}
      inventoryLoadError={Boolean(inventoryResult.error)}
      orderLoadError={Boolean(orderResult.error)}
      activityLoadError={Boolean(activityResult.error)}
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
