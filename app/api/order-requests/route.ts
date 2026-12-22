import { recordActivity } from "@/lib/activity";
import { getOrderReference, validateOrderRequest } from "@/lib/order-requests";
import { publicApiResponse, readPublicJson } from "@/lib/public-api";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const payload = await readPublicJson(request);

  if (!payload.success) {
    return publicApiResponse({ message: payload.message }, payload.status);
  }

  const result = validateOrderRequest(payload.data);

  if (!result.success) {
    return publicApiResponse({ message: result.message }, 400);
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return publicApiResponse({ message: "Online order requests are temporarily unavailable." }, 503);
  }

  const inventoryIds = result.data.items
    .map((item) => item.inventoryId)
    .filter((id): id is string => Boolean(id));
  const inventoryById = new Map<string, {
    product_name: string;
    brand_or_variant: string | null;
    unit: string;
  }>();

  if (inventoryIds.length) {
    const { data: inventory, error } = await supabase
      .from("inventory")
      .select("id,product_name,brand_or_variant,unit")
      .in("id", inventoryIds)
      .neq("stocking_method", "inactive");

    if (error || !inventory || inventory.length !== new Set(inventoryIds).size) {
      return publicApiResponse({ message: "One of the selected materials is no longer available." }, 400);
    }

    inventory.forEach((item) => inventoryById.set(item.id, item));
  }

  const items = result.data.items.map((item) => {
    const inventoryItem = item.inventoryId ? inventoryById.get(item.inventoryId) : null;
    const productName = inventoryItem
      ? [inventoryItem.product_name, inventoryItem.brand_or_variant].filter(Boolean).join(" · ")
      : item.productName;

    return {
      inventory_id: item.inventoryId ?? null,
      product_name: productName,
      quantity: item.quantity,
      unit: inventoryItem?.unit ?? item.unit,
    };
  });

  const { data: orderId, error } = await supabase.rpc("create_order_request", {
    p_customer_name: result.data.name,
    p_phone: result.data.phone,
    p_email: result.data.email ?? "",
    p_fulfillment_method: result.data.fulfillmentMethod,
    p_delivery_address: result.data.deliveryAddress ?? "",
    p_preferred_delivery_date: result.data.preferredDeliveryDate || null,
    p_notes: result.data.notes ?? "",
    p_source: "website",
    p_items: items,
  });

  if (error || typeof orderId !== "string") {
    console.error("Unable to save order request:", error?.code);
    return publicApiResponse({ message: "We could not save your order request right now." }, 500);
  }

  const reference = getOrderReference(orderId);

  await recordActivity(supabase, {
    actorType: "customer",
    actorName: result.data.name,
    action: "order_request.created",
    entityType: "order_request",
    entityId: orderId,
    summary: `New order request ${reference} received.`,
    metadata: { itemCount: items.length },
  });

  return publicApiResponse({ success: true, reference }, 201);
}
