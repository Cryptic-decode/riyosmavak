import "server-only";

import type { User } from "@supabase/supabase-js";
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

export function getAdminDisplayName(user: User) {
  const metadata = user.user_metadata && typeof user.user_metadata === "object"
    ? user.user_metadata as Record<string, unknown>
    : {};
  const value = metadata.display_name ?? metadata.full_name ?? metadata.name;

  return typeof value === "string" && value.trim() ? value.trim() : user.email ?? "Administrator";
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
    redirect("/admin");
  }

  return admin;
}
