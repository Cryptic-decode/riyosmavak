"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { saveInventoryItem } from "@/app/admin/actions";
import {
  getInventoryStatus,
  inventoryCategories,
  type InventoryItem,
  type InventoryStockingMethod,
  type InventoryStatus,
} from "@/lib/inventory";

type SelectOption<T extends string> = {
  label: string;
  value: T;
};

const categoryOptions: SelectOption<string>[] = inventoryCategories.map((category) => ({
  label: category,
  value: category,
}));

const stockingMethodOptions: SelectOption<InventoryStockingMethod>[] = [
  { label: "Stocked item", value: "stocked" },
  { label: "Supplied on request", value: "order_only" },
  { label: "Inactive", value: "inactive" },
];

const statusOptions: SelectOption<"all" | InventoryStatus>[] = [
  { label: "All statuses", value: "all" },
  { label: "In stock", value: "in_stock" },
  { label: "Low stock", value: "low_stock" },
  { label: "Out of stock", value: "out_of_stock" },
  { label: "Supplied on request", value: "order_only" },
  { label: "Inactive", value: "inactive" },
];

const statusLabels: Record<InventoryStatus, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
  order_only: "On request",
  inactive: "Inactive",
};

const priceFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

type InventoryManagerProps = {
  items: InventoryItem[];
  hasLoadError: boolean;
};

export function InventoryManager({ items, hasLoadError }: InventoryManagerProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>(statusOptions[0]);
  const [category, setCategory] = useState<(typeof inventoryCategories)[number]>(inventoryCategories[0]);
  const [stockingMethod, setStockingMethod] = useState<InventoryStockingMethod>("stocked");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredItems = items.filter((item) => {
    const itemStatus = getInventoryStatus(item);
    const matchesSearch = `${item.product_name} ${item.brand_or_variant ?? ""} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (status.value === "all" || status.value === itemStatus);
  });

  function openDialog(item: InventoryItem | null = null) {
    setEditingItem(item);
    setCategory(
      item && inventoryCategories.includes(item.category as (typeof inventoryCategories)[number])
        ? item.category as (typeof inventoryCategories)[number]
        : inventoryCategories[0],
    );
    setStockingMethod(item?.stocking_method ?? "stocked");
    setMessage("");
    setFormKey((key) => key + 1);
    dialogRef.current?.showModal();
  }

  function closeDialog() {
    if (!isPending) {
      dialogRef.current?.close();
    }
  }

  function handleSubmit(formData: FormData) {
    setMessage("");

    startTransition(async () => {
      const result = await saveInventoryItem(formData);
      setMessage(result.message);

      if (result.success) {
        dialogRef.current?.close();
        router.refresh();
      }
    });
  }

  return (
    <section className="portal-view" aria-labelledby="inventory-heading">
      <div className="view-actions">
        <div>
          <h2 id="inventory-heading">Inventory</h2>
          <p>Track available materials and identify stock that needs attention.</p>
        </div>
        <button className="admin-primary-button" type="button" onClick={() => openDialog()}>
          Add inventory item
        </button>
      </div>

      {hasLoadError ? (
        <div className="admin-state admin-state--error admin-panel">
          <h3>Inventory could not be loaded</h3>
          <p>Apply the inventory database migration, then refresh this page.</p>
        </div>
      ) : (
        <article className="admin-panel inventory-panel">
          <div className="table-tools">
            <label className="admin-search">
              <span className="sr-only">Search inventory</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search inventory"
              />
            </label>
            <div className="inventory-filter">
              <Select
                inputId="inventory-status-filter"
                instanceId="inventory-status-filter"
                aria-label="Filter inventory by status"
                options={statusOptions}
                value={status}
                onChange={(option) => option && setStatus(option)}
                classNamePrefix="admin-select"
                isSearchable={false}
                unstyled
              />
            </div>
          </div>

          {filteredItems.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>In stock</th>
                    <th>Reorder at</th>
                    <th>Unit price</th>
                    <th>Status</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => {
                    const itemStatus = getInventoryStatus(item);

                    return (
                      <tr key={item.id}>
                        <td><strong>{item.product_name}</strong><small>{item.brand_or_variant || item.notes || "No variant specified"}</small></td>
                        <td>{item.category}</td>
                        <td><strong>{item.stock_quantity} {item.unit}</strong></td>
                        <td>{item.reorder_level} {item.unit}</td>
                        <td>{item.selling_price === null ? <span className="muted-value">Not set</span> : priceFormatter.format(item.selling_price)}</td>
                        <td><span className={`status-badge inventory-status--${itemStatus}`}>{statusLabels[itemStatus]}</span></td>
                        <td><button className="table-action" type="button" onClick={() => openDialog(item)}>Edit</button></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="compact-empty-state">
              {items.length ? "No inventory items match those filters." : "No inventory items have been added yet."}
            </div>
          )}
        </article>
      )}

      <dialog
        className="admin-dialog inventory-dialog"
        ref={dialogRef}
        aria-labelledby="inventory-dialog-title"
        onCancel={(event) => {
          if (isPending) event.preventDefault();
        }}
      >
        <form action={handleSubmit} key={formKey}>
          <div className="dialog-heading">
            <div>
              <p className="admin-kicker">Inventory</p>
              <h2 id="inventory-dialog-title">{editingItem ? "Edit item" : "Add item"}</h2>
            </div>
            <button type="button" className="dialog-close" aria-label="Close inventory form" onClick={closeDialog}>×</button>
          </div>
          <input type="hidden" name="id" value={editingItem?.id ?? ""} />
          <input type="hidden" name="category" value={category} />
          <input type="hidden" name="stocking_method" value={stockingMethod} />
          <div className="inventory-form-grid">
            <label>Product name<input name="product_name" defaultValue={editingItem?.product_name ?? ""} placeholder="Elephant Cement" required minLength={2} maxLength={100} /></label>
            <label><span>Brand or variant <small className="field-optional">Optional</small></span><input name="brand_or_variant" defaultValue={editingItem?.brand_or_variant ?? ""} placeholder="Lafarge, 9-inch hollow" maxLength={100} /></label>
            <label className="inventory-category">
              Category
              <Select
                inputId="inventory-category"
                instanceId={`inventory-category-${formKey}`}
                aria-label="Product category"
                options={categoryOptions}
                value={categoryOptions.find((option) => option.value === category)}
                onChange={(option) => option && setCategory(option.value as (typeof inventoryCategories)[number])}
                classNamePrefix="admin-select"
                isSearchable={false}
                unstyled
              />
            </label>
            <label>Unit<input name="unit" defaultValue={editingItem?.unit ?? ""} placeholder="bags, pieces, tonnes" required maxLength={30} /></label>
            <label>Quantity in stock<input name="stock_quantity" type="number" min="0" step="0.01" defaultValue={editingItem?.stock_quantity ?? 0} required /></label>
            <label>Reorder level<input name="reorder_level" type="number" min="0" step="0.01" defaultValue={editingItem?.reorder_level ?? 0} required /></label>
            <label><span>Selling price per unit <small className="field-optional">Optional</small></span><input name="selling_price" type="number" min="0" step="0.01" defaultValue={editingItem?.selling_price ?? ""} placeholder="0.00" /></label>
            <label className="inventory-stocking-method">
              Stocking method
              <Select
                inputId="inventory-stocking-method"
                instanceId={`inventory-stocking-method-${formKey}`}
                aria-label="Stocking method"
                options={stockingMethodOptions}
                value={stockingMethodOptions.find((option) => option.value === stockingMethod)}
                onChange={(option) => option && setStockingMethod(option.value)}
                classNamePrefix="admin-select"
                isSearchable={false}
                unstyled
              />
            </label>
            <label className="inventory-description"><span>Notes <small className="field-optional">Optional</small></span><textarea name="notes" rows={3} defaultValue={editingItem?.notes ?? ""} placeholder="Internal product or supply notes" maxLength={500} /></label>
          </div>
          <p className="inventory-form-message inventory-form-message--error" role="status" aria-live="polite">{message}</p>
          <div className="admin-dialog__actions">
            <button type="button" onClick={closeDialog} disabled={isPending}>Cancel</button>
            <button className="admin-dialog__confirm" type="submit" disabled={isPending}>{isPending ? "Saving…" : "Save item"}</button>
          </div>
        </form>
      </dialog>
    </section>
  );
}
