"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAllowedAdmin, requireAdmin } from "@/lib/admin-auth";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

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

export async function updateEnquiryStatus(id: string, status: EnquiryStatus) {
  await requireAdmin();

  if (!id || !enquiryStatuses.includes(status)) {
    return { success: false, message: "Choose a valid enquiry status." };
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return { success: false, message: "The database is not configured." };
  }

  const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);

  if (error) {
    return { success: false, message: "The status could not be updated." };
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function signOutAdmin() {
  const supabase = await createAuthClient();
  await supabase?.auth.signOut();
  redirect("/admin");
}
