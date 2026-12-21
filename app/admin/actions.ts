"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isAllowedAdmin, requireAdmin } from "@/lib/admin-auth";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";
import { inventoryAvailability, type InventoryAvailability } from "@/lib/inventory";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export type LoginState = {
  message: string;
};

export type InventoryActionResult = {
  success: boolean;
  message: string;
};

function readFormValue(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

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

export async function saveInventoryItem(formData: FormData): Promise<InventoryActionResult> {
  await requireAdmin();

  const id = readFormValue(formData, "id");
  const name = readFormValue(formData, "name");
  const category = readFormValue(formData, "category");
  const unit = readFormValue(formData, "unit");
  const description = readFormValue(formData, "description");
  const availability = readFormValue(formData, "availability") as InventoryAvailability;
  const quantity = Number(readFormValue(formData, "quantity"));
  const lowStockThreshold = Number(readFormValue(formData, "low_stock_threshold"));

  if (name.length < 2 || name.length > 100 || category.length < 2 || category.length > 80 || unit.length < 1 || unit.length > 30) {
    return { success: false, message: "Enter a valid item name, category and unit." };
  }

  if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(lowStockThreshold) || lowStockThreshold < 0) {
    return { success: false, message: "Quantities must be valid numbers of zero or more." };
  }

  if (!inventoryAvailability.includes(availability) || description.length > 500) {
    return { success: false, message: "Review the availability and description fields." };
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return { success: false, message: "The database is not configured." };
  }

  const values = {
    name,
    category,
    unit,
    quantity,
    low_stock_threshold: lowStockThreshold,
    availability,
    description: description || null,
  };
  const query = id
    ? supabase.from("inventory").update(values).eq("id", id)
    : supabase.from("inventory").insert(values);
  const { error } = await query;

  if (error) {
    return { success: false, message: "The inventory item could not be saved." };
  }

  revalidatePath("/admin");
  return { success: true, message: id ? "Inventory item updated." : "Inventory item added." };
}

export async function signOutAdmin() {
  const supabase = await createAuthClient();
  await supabase?.auth.signOut();
  redirect("/admin");
}
