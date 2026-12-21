export const inventoryAvailability = ["tracked", "on_request", "archived"] as const;
export type InventoryAvailability = (typeof inventoryAvailability)[number];

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  unit: string;
  quantity: number;
  low_stock_threshold: number;
  availability: InventoryAvailability;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type InventoryStatus = "in_stock" | "low_stock" | "out_of_stock" | "on_request" | "archived";

export function getInventoryStatus(item: Pick<InventoryItem, "availability" | "quantity" | "low_stock_threshold">): InventoryStatus {
  if (item.availability === "on_request" || item.availability === "archived") {
    return item.availability;
  }

  if (item.quantity === 0) {
    return "out_of_stock";
  }

  return item.quantity <= item.low_stock_threshold ? "low_stock" : "in_stock";
}
