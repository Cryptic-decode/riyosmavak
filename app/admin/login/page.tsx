import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/admin-auth";

async function LoginScreen() {
  const admin = await getAdmin();

  if (admin) {
    redirect("/admin");
  }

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

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="admin-page-loader">Preparing sign-in…</div>}>
      <LoginScreen />
    </Suspense>
  );
}
