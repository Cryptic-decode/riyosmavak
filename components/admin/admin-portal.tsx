"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ActivityLog } from "@/components/admin/activity-log";
import { AdminSettings } from "@/components/admin/admin-settings";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { InventoryManager } from "@/components/admin/inventory-manager";
import { OrderBoard } from "@/components/admin/order-board";
import { PerformanceOverview } from "@/components/admin/performance-overview";
import { SignOutButton } from "@/components/admin/sign-out-button";
import type { ActivityLog as ActivityLogEntry } from "@/lib/activity";
import {
  enquiryStatuses,
  enquiryStatusLabels,
  type AdminEnquiry,
} from "@/lib/enquiries";
import type { InventoryItem } from "@/lib/inventory";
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
                  {enquiryStatusLabels[status]} <span>{items.length}</span>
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
          <PerformanceOverview
            enquiries={enquiries}
            inventory={inventory}
            orders={orders}
            inventoryLoadError={inventoryLoadError}
            orderLoadError={orderLoadError}
            onOpenInventory={() => selectView("inventory")}
            onOpenOrders={() => selectView("orders")}
          />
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
