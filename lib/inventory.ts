export const inventoryCategories = [
  "Cement",
  "Concrete blocks",
  "Aggregates",
  "Steel and reinforcement",
  "Roofing materials",
  "Finishing materials",
  "Other building materials",
] as const;

export const inventoryStockingMethods = ["stocked", "order_only", "inactive"] as const;
export type InventoryStockingMethod = (typeof inventoryStockingMethods)[number];

export type InventoryItem = {
  id: string;
  product_name: string;
  brand_or_variant: string | null;
  category: string;
  unit: string;
  stock_quantity: number;
  reorder_level: number;
  selling_price: number | null;
  stocking_method: InventoryStockingMethod;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type InventoryStatus = "in_stock" | "low_stock" | "out_of_stock" | "order_only" | "inactive";

export function getInventoryStatus(item: Pick<InventoryItem, "stocking_method" | "stock_quantity" | "reorder_level">): InventoryStatus {
  if (item.stocking_method === "order_only" || item.stocking_method === "inactive") {
    return item.stocking_method;
  }

  if (item.stock_quantity === 0) {
    return "out_of_stock";
  }

  return item.stock_quantity <= item.reorder_level ? "low_stock" : "in_stock";
}
