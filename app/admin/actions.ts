"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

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
  redirect("/admin/login");
}
