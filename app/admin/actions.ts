"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminDisplayName, isAllowedAdmin, requireAdmin } from "@/lib/admin-auth";
import { recordActivity } from "@/lib/activity";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";
import { inventoryCategories, inventoryStockingMethods, type InventoryStockingMethod } from "@/lib/inventory";
import { orderRequestStatuses, type OrderRequestStatus } from "@/lib/order-requests";
import { createAdminClient, createAuthClient } from "@/lib/supabase/server";

export type LoginState = {
  message: string;
};

export type InventoryActionResult = {
  success: boolean;
  message: string;
};

export type AdminProfileState = {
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

export async function updateAdminProfile(
  _state: AdminProfileState,
  formData: FormData,
): Promise<AdminProfileState> {
  const admin = await requireAdmin();
  const displayName = readFormValue(formData, "display_name");

  if (displayName.length < 2 || displayName.length > 80) {
    return { success: false, message: "Enter a name between 2 and 80 characters." };
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return { success: false, message: "The database is not configured." };
  }

  const { error } = await supabase.auth.admin.updateUserById(admin.id, {
    user_metadata: {
      ...admin.user_metadata,
      display_name: displayName,
    },
  });

  if (error) {
    return { success: false, message: "Your display name could not be updated." };
  }

  revalidatePath("/admin");
  return { success: true, message: "Display name updated." };
}

export async function updateEnquiryStatus(id: string, status: EnquiryStatus) {
  const admin = await requireAdmin();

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

  await recordActivity(supabase, {
    actorType: "admin",
    actorName: getAdminDisplayName(admin),
    actorId: admin.id,
    action: "enquiry.status_updated",
    entityType: "enquiry",
    entityId: id,
    summary: `Enquiry marked as ${status}.`,
    metadata: { status },
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function updateOrderRequestStatus(id: string, status: OrderRequestStatus) {
  const admin = await requireAdmin();

  if (!id || !orderRequestStatuses.includes(status)) {
    return { success: false, message: "Choose a valid order status." };
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return { success: false, message: "The database is not configured." };
  }

  const { error } = await supabase.from("order_requests").update({ status }).eq("id", id);

  if (error) {
    return { success: false, message: "The order status could not be updated." };
  }

  await recordActivity(supabase, {
    actorType: "admin",
    actorName: getAdminDisplayName(admin),
    actorId: admin.id,
    action: "order_request.status_updated",
    entityType: "order_request",
    entityId: id,
    summary: `Order request marked as ${status}.`,
    metadata: { status },
  });

  revalidatePath("/admin");
  return { success: true };
}

export async function saveInventoryItem(formData: FormData): Promise<InventoryActionResult> {
  const admin = await requireAdmin();

  const id = readFormValue(formData, "id");
  const productName = readFormValue(formData, "product_name");
  const brandOrVariant = readFormValue(formData, "brand_or_variant");
  const category = readFormValue(formData, "category");
  const unit = readFormValue(formData, "unit");
  const notes = readFormValue(formData, "notes");
  const stockingMethod = readFormValue(formData, "stocking_method") as InventoryStockingMethod;
  const stockQuantity = Number(readFormValue(formData, "stock_quantity"));
  const reorderLevel = Number(readFormValue(formData, "reorder_level"));
  const sellingPriceValue = readFormValue(formData, "selling_price");
  const sellingPrice = sellingPriceValue ? Number(sellingPriceValue) : null;

  if (productName.length < 2 || productName.length > 100 || brandOrVariant.length > 100 || !inventoryCategories.includes(category as (typeof inventoryCategories)[number]) || unit.length < 1 || unit.length > 30) {
    return { success: false, message: "Enter a valid product, category and unit." };
  }

  if (!Number.isFinite(stockQuantity) || stockQuantity < 0 || !Number.isFinite(reorderLevel) || reorderLevel < 0) {
    return { success: false, message: "Quantities must be valid numbers of zero or more." };
  }

  if ((sellingPrice !== null && (!Number.isFinite(sellingPrice) || sellingPrice < 0)) || !inventoryStockingMethods.includes(stockingMethod) || notes.length > 500) {
    return { success: false, message: "Review the price, stocking method and notes." };
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return { success: false, message: "The database is not configured." };
  }

  const values = {
    product_name: productName,
    brand_or_variant: brandOrVariant || null,
    category,
    unit,
    stock_quantity: stockQuantity,
    reorder_level: reorderLevel,
    selling_price: sellingPrice,
    stocking_method: stockingMethod,
    notes: notes || null,
  };
  const query = id
    ? supabase.from("inventory").update(values).eq("id", id).select("id").single()
    : supabase.from("inventory").insert(values).select("id").single();
  const { data: savedItem, error } = await query;

  if (error) {
    return { success: false, message: "The inventory item could not be saved." };
  }

  await recordActivity(supabase, {
    actorType: "admin",
    actorName: getAdminDisplayName(admin),
    actorId: admin.id,
    action: id ? "inventory.updated" : "inventory.created",
    entityType: "inventory",
    entityId: savedItem.id,
    summary: `${productName} was ${id ? "updated" : "added"} in inventory.`,
  });

  revalidatePath("/admin");
  return { success: true, message: id ? "Inventory item updated." : "Inventory item added." };
}

export async function signOutAdmin() {
  const supabase = await createAuthClient();
  await supabase?.auth.signOut();
  redirect("/admin");
}
