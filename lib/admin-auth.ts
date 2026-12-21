import "server-only";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";

function getAllowedAdminEmails() {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdmin(email: string | undefined) {
  if (!email) {
    return false;
  }

  return getAllowedAdminEmails().includes(email.toLowerCase());
}

export async function getAdmin() {
  const supabase = await createAuthClient();

  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAllowedAdmin(user.email)) {
    return null;
  }

  return user;
}

export async function requireAdmin() {
  const admin = await getAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}
