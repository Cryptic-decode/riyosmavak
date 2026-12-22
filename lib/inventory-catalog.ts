import "server-only";

import type { OrderCatalogItem } from "@/lib/order-requests";
import { createAdminClient } from "@/lib/supabase/server";

const fallbackCatalog: OrderCatalogItem[] = [
  { id: null, productName: "Cement", brandOrVariant: null, unit: "bag" },
  { id: null, productName: "Concrete blocks", brandOrVariant: null, unit: "block" },
];

type InventoryCatalogProvider = {
  listOrderableItems: () => Promise<OrderCatalogItem[]>;
};

const supabaseCatalogProvider: InventoryCatalogProvider = {
  async listOrderableItems() {
    const supabase = createAdminClient();

    if (!supabase) {
      return fallbackCatalog;
    }

    const { data, error } = await supabase
      .from("inventory")
      .select("id,product_name,brand_or_variant,unit")
      .neq("stocking_method", "inactive")
      .order("product_name");

    if (error || !data?.length) {
      return fallbackCatalog;
    }

    return data.map((item) => ({
      id: item.id,
      productName: item.product_name,
      brandOrVariant: item.brand_or_variant,
      unit: item.unit,
    }));
  },
};

export async function getOrderCatalog() {
  return supabaseCatalogProvider.listOrderableItems();
}
