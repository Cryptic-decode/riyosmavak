"use server";

import { redirect } from "next/navigation";
import { isAllowedAdmin } from "@/lib/admin-auth";
import { createAuthClient } from "@/lib/supabase/server";

export type LoginState = {
  message: string;
};

export async function loginAdmin(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { message: "Enter your email address and password." };
  }

  const supabase = await createAuthClient();

  if (!supabase) {
    return { message: "Admin sign-in is not configured yet." };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user || !isAllowedAdmin(data.user.email)) {
    if (data.user) {
      await supabase.auth.signOut();
    }

    return { message: "Those sign-in details could not be verified." };
  }

  redirect("/admin");
}
