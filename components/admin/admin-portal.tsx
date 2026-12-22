"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ActivityLog } from "@/components/admin/activity-log";
import { AdminSettings } from "@/components/admin/admin-settings";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { InventoryManager } from "@/components/admin/inventory-manager";
import { OrderBoard } from "@/components/admin/order-board";
import { SignOutButton } from "@/components/admin/sign-out-button";
import type { ActivityLog as ActivityLogEntry } from "@/lib/activity";
import { enquiryStatuses, type AdminEnquiry, type EnquiryStatus } from "@/lib/enquiries";
import { getInventoryStatus, type InventoryItem } from "@/lib/inventory";
import type { AdminOrderRequest } from "@/lib/order-requests";

type PortalView = "overview" | "inventory" | "orders" | "enquiries" | "activity" | "settings";

type AdminPortalProps = {
  adminName: string;
  adminEmail: string;
  enquiries: AdminEnquiry[];
  inventory: InventoryItem[];
  orders: AdminOrderRequest[];
  activities: ActivityLogEntry[];
  enquiryLoadError: boolean;
  inventoryLoadError: boolean;
  orderLoadError: boolean;
  activityLoadError: boolean;
};

const statusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const todayFormatter = new Intl.DateTimeFormat("en-NG", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Lagos",
});

function getReference(id: string) {
  return `ENQ-${id.replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

function getInitials(value: string) {
  const name = value.includes("@") ? value.split("@")[0] ?? "A" : value;
  const parts = name.split(/[\s._-]+/).filter(Boolean);

  return (parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2)).toUpperCase();
}

function getActivity(enquiries: AdminEnquiry[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);
    const count = enquiries.filter((enquiry) => {
      const createdAt = new Date(enquiry.created_at);
      return createdAt >= date && createdAt < nextDate;
    }).length;

    return {
      label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      count,
    };
  });
}

function Overview({ enquiries, inventory, orders, inventoryLoadError, orderLoadError, onOpenInventory }: { enquiries: AdminEnquiry[]; inventory: InventoryItem[]; orders: AdminOrderRequest[]; inventoryLoadError: boolean; orderLoadError: boolean; onOpenInventory: () => void }) {
  const activity = getActivity(enquiries);
  const activityMaximum = Math.max(1, ...activity.map((day) => day.count));
  const activeInventory = inventory.filter((item) => item.stocking_method !== "inactive");
  const inventoryAlerts = activeInventory.filter((item) => ["low_stock", "out_of_stock"].includes(getInventoryStatus(item)));
  const metrics = [
    {
      label: "New order requests",
      value: orderLoadError ? "—" : orders.filter((order) => order.status === "new").length,
      note: orderLoadError ? "Setup required" : "Awaiting first response",
      highlighted: true,
    },
    {
      label: "New enquiries",
      value: enquiries.filter((enquiry) => enquiry.status === "new").length,
      note: "Awaiting first response",
    },
    {
      label: "Inventory items",
      value: inventoryLoadError ? "—" : activeInventory.length,
      note: inventoryLoadError ? "Setup required" : "Active catalogue items",
    },
    {
      label: "Stock alerts",
      value: inventoryLoadError ? "—" : inventoryAlerts.length,
      note: inventoryLoadError ? "Inventory unavailable" : inventoryAlerts.length ? "Review recommended" : "All levels healthy",
    },
  ];

  return (
    <section className="portal-view" aria-labelledby="overview-heading">
      <h2 className="sr-only" id="overview-heading">Business overview</h2>

      <div className="metric-grid">
        {metrics.map((metric) => (
          <article className={`metric-card${metric.highlighted ? " metric-card--highlight" : ""}`} key={metric.label}>
            <p>{metric.label}</p>
            <strong>{metric.value}</strong>
            <small>{metric.note}</small>
          </article>
        ))}
      </div>

      <div className="overview-grid">
        <article className="admin-panel chart-panel">
          <div className="panel-heading">
            <div>
              <p>Operations pulse</p>
              <h2>Enquiry activity</h2>
            </div>
            <small>Last 7 days</small>
          </div>
          <div className="bar-chart" aria-label="Enquiries received during the last seven days">
            {activity.map((day) => (
              <div className="bar-item" key={day.label}>
                <div className="bar-track">
                  <i
                    className="bar-fill"
                    style={{ height: `${Math.max(3, (day.count / activityMaximum) * 100)}%` }}
                    title={`${day.count} enquiries`}
                  />
                </div>
                <span>{day.label}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-panel attention-panel">
          <div className="panel-heading">
            <div>
              <p>Stock attention</p>
              <h2>Inventory status</h2>
            </div>
          </div>
          <div className="attention-list">
            {inventoryLoadError ? <p className="attention-empty">Apply the inventory migration to begin tracking stock.</p> : activeInventory.length ? [...activeInventory]
              .sort((a, b) => (a.stock_quantity / Math.max(a.reorder_level, 1)) - (b.stock_quantity / Math.max(b.reorder_level, 1)))
              .slice(0, 4)
              .map((item) => (
                <div className="attention-row" key={item.id}>
                  <span className={`status-dot inventory-dot--${getInventoryStatus(item)}`} />
                  <strong>{item.product_name}</strong>
                  <span>{item.stock_quantity} {item.unit}</span>
                </div>
              )) : <p className="attention-empty">No inventory items yet.</p>}
          </div>
          <button className="panel-text-button" type="button" onClick={onOpenInventory}>Review inventory →</button>
        </article>
      </div>

      <article className="admin-panel recent-panel">
        <div className="panel-heading">
          <div>
            <p>Customer activity</p>
            <h2>Recent enquiries</h2>
          </div>
        </div>
        {enquiries.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Request</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.slice(0, 6).map((enquiry) => (
                  <tr key={enquiry.id}>
                    <td><strong>{getReference(enquiry.id)}</strong></td>
                    <td><strong>{enquiry.name}</strong><small>{enquiry.phone}</small></td>
                    <td>{enquiry.subject}</td>
                    <td>{dateFormatter.format(new Date(enquiry.created_at))}</td>
                    <td><span className={`status-badge status-badge--${enquiry.status}`}>{statusLabels[enquiry.status]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="compact-empty-state">No recent customer enquiries.</div>
        )}
      </article>
    </section>
  );
}

function EnquiryBoard({ enquiries }: { enquiries: AdminEnquiry[] }) {
  const [search, setSearch] = useState("");
  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return enquiries;
    }

    return enquiries.filter((enquiry) =>
      [enquiry.name, enquiry.phone, enquiry.email ?? "", enquiry.subject, enquiry.message]
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [enquiries, search]);

  return (
    <section className="portal-view" aria-labelledby="enquiries-heading">
      <div className="view-actions">
        <div>
          <h2 id="enquiries-heading">Enquiries</h2>
          <p>Review incoming requests and keep every follow-up current.</p>
        </div>
        <label className="admin-search">
          <span className="sr-only">Search enquiries</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search enquiries"
          />
        </label>
      </div>

      {enquiries.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No enquiries yet</h3>
          <p>New customer enquiries will appear here after they submit the website form.</p>
          <Link href="/#enquiry">Open enquiry form</Link>
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No matching enquiries</h3>
          <p>Try a customer name, phone number, email address or enquiry type.</p>
        </div>
      ) : (
        <div className="enquiry-board">
          {enquiryStatuses.map((status) => {
            const items = filteredEnquiries.filter((enquiry) => enquiry.status === status);

            return (
              <section className="enquiry-column" key={status} aria-labelledby={`column-${status}`}>
                <h3 id={`column-${status}`}>
                  {statusLabels[status]} <span>{items.length}</span>
                </h3>
                <div className="enquiry-column__cards">
                  {items.length ? items.map((enquiry) => (
                    <article className="enquiry-card" key={enquiry.id}>
                      <div className="enquiry-card__meta">
                        <span>{getReference(enquiry.id)}</span>
                        <time dateTime={enquiry.created_at}>{dateFormatter.format(new Date(enquiry.created_at))}</time>
                      </div>
                      <h4>{enquiry.name}</h4>
                      <div className="enquiry-card__contact">
                        <a href={`tel:${enquiry.phone}`}>{enquiry.phone}</a>
                        {enquiry.email ? <a href={`mailto:${enquiry.email}`}>{enquiry.email}</a> : null}
                      </div>
                      <p><strong>{enquiry.subject}</strong>{enquiry.message}</p>
                      <EnquiryStatusSelect enquiryId={enquiry.id} initialStatus={enquiry.status} />
                    </article>
                  )) : <p className="enquiry-column__empty">No enquiries</p>}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function AdminPortal({ adminName, adminEmail, enquiries, inventory, orders, activities, enquiryLoadError, inventoryLoadError, orderLoadError, activityLoadError }: AdminPortalProps) {
  const [activeView, setActiveView] = useState<PortalView>("overview");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const newEnquiries = enquiries.filter((enquiry) => enquiry.status === "new").length;
  const newOrders = orders.filter((order) => order.status === "new").length;
  const today = todayFormatter.format(new Date());
  const titles: Record<PortalView, string> = {
    overview: "Business overview",
    inventory: "Inventory management",
    orders: "Customer order requests",
    enquiries: "Customer enquiries",
    activity: "Activity logs",
    settings: "Settings",
  };

  function selectView(view: PortalView) {
    setActiveView(view);
    setIsMenuOpen(false);
  }

  return (
    <main className="admin-app">
      <button
        className={`admin-sidebar-scrim${isMenuOpen ? " admin-sidebar-scrim--visible" : ""}`}
        type="button"
        aria-label="Close portal menu"
        onClick={() => setIsMenuOpen(false)}
      />
      <aside className={`admin-sidebar${isMenuOpen ? " admin-sidebar--open" : ""}`}>
        <Link className="admin-brand" href="/" aria-label="Open the Riyos Mavak website">
          <BrandLogo inverse />
        </Link>
        <nav className="admin-nav" aria-label="Portal navigation">
          <button
            className={activeView === "overview" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "overview"}
            onClick={() => selectView("overview")}
          >
            <span>Overview</span>
          </button>
          <button
            className={activeView === "inventory" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "inventory"}
            onClick={() => selectView("inventory")}
          >
            <span>Inventory</span><i>{inventory.filter((item) => item.stocking_method !== "inactive").length}</i>
          </button>
          <button
            className={activeView === "orders" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "orders"}
            onClick={() => selectView("orders")}
          >
            <span>Order requests</span><i>{orderLoadError ? "—" : newOrders}</i>
          </button>
          <button
            className={activeView === "enquiries" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "enquiries"}
            onClick={() => selectView("enquiries")}
          >
            <span>Enquiries</span><i>{newEnquiries}</i>
          </button>
          <button
            className={activeView === "activity" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "activity"}
            onClick={() => selectView("activity")}
          >
            <span>Activity logs</span>
          </button>
          <button
            className={activeView === "settings" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "settings"}
            onClick={() => selectView("settings")}
          >
            <span>Settings</span>
          </button>
        </nav>
        <div className="admin-sidebar__footer">
          <Link href="/" target="_blank" rel="noreferrer">Open customer website ↗</Link>
          <SignOutButton />
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-menu"
            type="button"
            aria-label="Open portal menu"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen(true)}
          >
            Menu
          </button>
          <div className="admin-topbar__title">
            <p>{today}</p>
            <h1>{titles[activeView]}</h1>
          </div>
          <div className="admin-user">
            <span>{getInitials(adminName)}</span>
            <div><strong>{adminName}</strong><small>{adminEmail || "Administrator"}</small></div>
          </div>
        </header>

        {activeView === "overview" && enquiryLoadError ? (
          <div className="admin-state admin-state--error admin-panel">
            <h2>Enquiries could not be loaded</h2>
            <p>Check the Supabase configuration and refresh this page.</p>
          </div>
        ) : activeView === "overview" ? (
          <Overview enquiries={enquiries} inventory={inventory} orders={orders} inventoryLoadError={inventoryLoadError} orderLoadError={orderLoadError} onOpenInventory={() => selectView("inventory")} />
        ) : activeView === "inventory" ? (
          <InventoryManager items={inventory} hasLoadError={inventoryLoadError} />
        ) : activeView === "orders" ? (
          <OrderBoard orders={orders} hasLoadError={orderLoadError} />
        ) : activeView === "enquiries" ? (
          <EnquiryBoard enquiries={enquiries} />
        ) : activeView === "activity" ? (
          <ActivityLog activities={activities} hasLoadError={activityLoadError} />
        ) : (
          <AdminSettings adminName={adminName} adminEmail={adminEmail} />
        )}
      </div>
    </main>
  );
}
