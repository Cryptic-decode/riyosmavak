"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { saveInventoryItem } from "@/app/admin/actions";
import {
  getInventoryStatus,
  type InventoryAvailability,
  type InventoryItem,
  type InventoryStatus,
} from "@/lib/inventory";

type SelectOption<T extends string> = {
  label: string;
  value: T;
};

const availabilityOptions: SelectOption<InventoryAvailability>[] = [
  { label: "Track stock", value: "tracked" },
  { label: "Available on request", value: "on_request" },
  { label: "Archived", value: "archived" },
];

const statusOptions: SelectOption<"all" | InventoryStatus>[] = [
  { label: "All statuses", value: "all" },
  { label: "In stock", value: "in_stock" },
  { label: "Low stock", value: "low_stock" },
  { label: "Out of stock", value: "out_of_stock" },
  { label: "On request", value: "on_request" },
  { label: "Archived", value: "archived" },
];

const statusLabels: Record<InventoryStatus, string> = {
  in_stock: "In stock",
  low_stock: "Low stock",
  out_of_stock: "Out of stock",
  on_request: "On request",
  archived: "Archived",
};

type InventoryManagerProps = {
  items: InventoryItem[];
  hasLoadError: boolean;
};

export function InventoryManager({ items, hasLoadError }: InventoryManagerProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statusOptions)[number]>(statusOptions[0]);
  const [availability, setAvailability] = useState<InventoryAvailability>("tracked");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredItems = items.filter((item) => {
    const itemStatus = getInventoryStatus(item);
    const matchesSearch = `${item.name} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (status.value === "all" || status.value === itemStatus);
  });

  function openDialog(item: InventoryItem | null = null) {
    setEditingItem(item);
    setAvailability(item?.availability ?? "tracked");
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
                    <th>Item</th>
                    <th>Category</th>
                    <th>Available</th>
                    <th>Threshold</th>
                    <th>Status</th>
                    <th><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item) => {
                    const itemStatus = getInventoryStatus(item);

                    return (
                      <tr key={item.id}>
                        <td><strong>{item.name}</strong><small>{item.description || "No description"}</small></td>
                        <td>{item.category}</td>
                        <td><strong>{item.quantity} {item.unit}</strong></td>
                        <td>{item.low_stock_threshold} {item.unit}</td>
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
          <input type="hidden" name="availability" value={availability} />
          <div className="inventory-form-grid">
            <label>Item name<input name="name" defaultValue={editingItem?.name ?? ""} required minLength={2} maxLength={100} /></label>
            <label>Category<input name="category" defaultValue={editingItem?.category ?? ""} required minLength={2} maxLength={80} /></label>
            <label>Unit<input name="unit" defaultValue={editingItem?.unit ?? ""} placeholder="bags, pieces, tonnes" required maxLength={30} /></label>
            <label>Available quantity<input name="quantity" type="number" min="0" step="0.01" defaultValue={editingItem?.quantity ?? 0} required /></label>
            <label>Low-stock threshold<input name="low_stock_threshold" type="number" min="0" step="0.01" defaultValue={editingItem?.low_stock_threshold ?? 0} required /></label>
            <label className="inventory-availability">
              Availability
              <Select
                inputId="inventory-availability"
                instanceId={`inventory-availability-${formKey}`}
                aria-label="Inventory availability"
                options={availabilityOptions}
                value={availabilityOptions.find((option) => option.value === availability)}
                onChange={(option) => option && setAvailability(option.value)}
                classNamePrefix="admin-select"
                isSearchable={false}
                unstyled
              />
            </label>
            <label className="inventory-description">Description<textarea name="description" rows={3} defaultValue={editingItem?.description ?? ""} maxLength={500} /></label>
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
