export const orderRequestStatuses = [
  "new",
  "contacted",
  "quoted",
  "confirmed",
  "fulfilled",
  "cancelled",
] as const;

export type OrderRequestStatus = (typeof orderRequestStatuses)[number];
export type FulfillmentMethod = "delivery" | "pickup";

export const orderRequestStatusLabels: Record<OrderRequestStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  confirmed: "Confirmed",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

export type OrderCatalogItem = {
  id: string | null;
  productName: string;
  brandOrVariant: string | null;
  unit: string;
};

export type AdminOrderRequestItem = {
  id: string;
  inventory_id: string | null;
  product_name: string;
  quantity: number;
  unit: string;
};

export type AdminOrderRequest = {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  fulfillment_method: FulfillmentMethod;
  delivery_address: string | null;
  preferred_delivery_date: string | null;
  notes: string | null;
  status: OrderRequestStatus;
  created_at: string;
  order_request_items: AdminOrderRequestItem[];
};

export type OrderRequestInput = {
  name: string;
  phone: string;
  email?: string;
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress?: string;
  preferredDeliveryDate?: string;
  notes?: string;
  company?: string;
  items: Array<{
    inventoryId?: string;
    productName: string;
    quantity: number;
    unit: string;
  }>;
};

type OrderRequestValidationResult =
  | { success: true; data: Omit<OrderRequestInput, "company"> }
  | { success: false; message: string };

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function getOrderReference(id: string) {
  return `ORD-${id.replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

export function validateOrderRequest(input: unknown): OrderRequestValidationResult {
  if (!input || typeof input !== "object") {
    return { success: false, message: "Please complete the order request form." };
  }

  const values = input as Record<string, unknown>;

  if (readString(values.company)) {
    return { success: false, message: "We could not process this order request." };
  }

  const name = readString(values.name);
  const phone = readString(values.phone);
  const email = readString(values.email);
  const fulfillmentMethod = readString(values.fulfillmentMethod) as FulfillmentMethod;
  const deliveryAddress = readString(values.deliveryAddress);
  const preferredDeliveryDate = readString(values.preferredDeliveryDate);
  const notes = readString(values.notes);
  const rawItems = Array.isArray(values.items) ? values.items : [];

  if (name.length < 2 || name.length > 80) {
    return { success: false, message: "Enter a valid name." };
  }

  if (phone.length < 7 || phone.length > 30) {
    return { success: false, message: "Enter a valid phone number." };
  }

  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { success: false, message: "Enter a valid email address." };
  }

  if (!(["delivery", "pickup"] as const).includes(fulfillmentMethod)) {
    return { success: false, message: "Choose delivery or pickup." };
  }

  if (fulfillmentMethod === "delivery" && (deliveryAddress.length < 5 || deliveryAddress.length > 300)) {
    return { success: false, message: "Enter a valid delivery location." };
  }

  if (preferredDeliveryDate) {
    const parsedDate = new Date(`${preferredDeliveryDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(parsedDate.getTime()) || parsedDate < today) {
      return { success: false, message: "Choose a valid future delivery date." };
    }
  }

  if (notes.length > 1000) {
    return { success: false, message: "Keep the additional information under 1,000 characters." };
  }

  if (rawItems.length < 1 || rawItems.length > 10) {
    return { success: false, message: "Add between one and ten materials." };
  }

  const items = rawItems.map((rawItem) => {
    const item = rawItem && typeof rawItem === "object"
      ? rawItem as Record<string, unknown>
      : {};

    return {
      inventoryId: readString(item.inventoryId),
      productName: readString(item.productName),
      quantity: Number(item.quantity),
      unit: readString(item.unit),
    };
  });

  if (items.some((item) =>
    item.productName.length < 2
    || item.productName.length > 140
    || item.unit.length < 1
    || item.unit.length > 30
    || !Number.isFinite(item.quantity)
    || item.quantity <= 0
  )) {
    return { success: false, message: "Review the selected materials and quantities." };
  }

  return {
    success: true,
    data: {
      name,
      phone,
      ...(email ? { email } : {}),
      fulfillmentMethod,
      ...(deliveryAddress ? { deliveryAddress } : {}),
      ...(preferredDeliveryDate ? { preferredDeliveryDate } : {}),
      ...(notes ? { notes } : {}),
      items: items.map((item) => ({
        ...(item.inventoryId ? { inventoryId: item.inventoryId } : {}),
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
      })),
    },
  };
}
