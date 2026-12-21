"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { EnquiryStatusSelect } from "@/components/admin/enquiry-status-select";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { enquiryStatuses, type AdminEnquiry, type EnquiryStatus } from "@/lib/enquiries";

type PortalView = "overview" | "enquiries";

type AdminPortalProps = {
  adminEmail: string;
  enquiries: AdminEnquiry[];
  hasLoadError: boolean;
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

function getInitials(email: string) {
  const name = email.split("@")[0] ?? "A";
  const parts = name.split(/[._-]/).filter(Boolean);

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

function Overview({ enquiries }: { enquiries: AdminEnquiry[] }) {
  const activity = getActivity(enquiries);
  const activityMaximum = Math.max(1, ...activity.map((day) => day.count));
  const metrics = [
    {
      label: "New enquiries",
      value: enquiries.filter((enquiry) => enquiry.status === "new").length,
      note: "Awaiting first response",
      highlighted: true,
    },
    {
      label: "Contacted",
      value: enquiries.filter((enquiry) => enquiry.status === "contacted").length,
      note: "Follow-up started",
    },
    {
      label: "Quotes sent",
      value: enquiries.filter((enquiry) => enquiry.status === "quoted").length,
      note: "Awaiting customer decision",
    },
    {
      label: "Closed",
      value: enquiries.filter((enquiry) => enquiry.status === "closed").length,
      note: "Completed conversations",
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
              <p>Follow-up queue</p>
              <h2>Enquiry status</h2>
            </div>
          </div>
          <div className="attention-list">
            {enquiryStatuses.map((status) => (
              <div className="attention-row" key={status}>
                <span className={`status-dot status-dot--${status}`} />
                <strong>{statusLabels[status]}</strong>
                <span>{enquiries.filter((enquiry) => enquiry.status === status).length}</span>
              </div>
            ))}
          </div>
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

export function AdminPortal({ adminEmail, enquiries, hasLoadError }: AdminPortalProps) {
  const [activeView, setActiveView] = useState<PortalView>("overview");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const newEnquiries = enquiries.filter((enquiry) => enquiry.status === "new").length;
  const today = todayFormatter.format(new Date());
  const titles: Record<PortalView, string> = {
    overview: "Business overview",
    enquiries: "Customer enquiries",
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
          <button type="button" disabled><span>Inventory</span><i>Soon</i></button>
          <button type="button" disabled><span>Orders</span><i>Soon</i></button>
          <button
            className={activeView === "enquiries" ? "active" : ""}
            type="button"
            aria-pressed={activeView === "enquiries"}
            onClick={() => selectView("enquiries")}
          >
            <span>Enquiries</span><i>{newEnquiries}</i>
          </button>
          <button type="button" disabled><span>Activity logs</span><i>Soon</i></button>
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
            <span>{getInitials(adminEmail)}</span>
            <div><strong>{adminEmail}</strong><small>Administrator</small></div>
          </div>
        </header>

        {hasLoadError ? (
          <div className="admin-state admin-state--error admin-panel">
            <h2>Enquiries could not be loaded</h2>
            <p>Check the Supabase configuration and refresh this page.</p>
          </div>
        ) : activeView === "overview" ? (
          <Overview enquiries={enquiries} />
        ) : (
          <EnquiryBoard enquiries={enquiries} />
        )}
      </div>
    </main>
  );
}
