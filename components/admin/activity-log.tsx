"use client";

import { useMemo, useState } from "react";
import type { ActivityEntityType, ActivityLog as ActivityLogEntry } from "@/lib/activity";

type ActivityLogProps = {
  activities: ActivityLogEntry[];
  hasLoadError: boolean;
};

type ActivityFilter = "all" | ActivityEntityType;

const filters: Array<{ value: ActivityFilter; label: string }> = [
  { value: "all", label: "All activity" },
  { value: "order_request", label: "Orders" },
  { value: "enquiry", label: "Enquiries" },
  { value: "inventory", label: "Inventory" },
];

const entityLabels: Record<ActivityEntityType, string> = {
  order_request: "Order request",
  enquiry: "Enquiry",
  inventory: "Inventory",
};

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

export function ActivityLog({ activities, hasLoadError }: ActivityLogProps) {
  const [filter, setFilter] = useState<ActivityFilter>("all");
  const [search, setSearch] = useState("");
  const filteredActivities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return activities.filter((activity) => {
      const matchesFilter = filter === "all" || activity.entity_type === filter;
      const matchesSearch = !query || [
        activity.actor_name,
        activity.summary,
        activity.action,
        entityLabels[activity.entity_type],
      ].join(" ").toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activities, filter, search]);

  return (
    <section className="portal-view" aria-labelledby="activity-heading">
      <div className="view-actions">
        <div>
          <h2 id="activity-heading">Activity logs</h2>
          <p>See recent customer submissions and important admin changes.</p>
        </div>
        <label className="admin-search">
          <span className="sr-only">Search activity</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search activity"
          />
        </label>
      </div>

      <div className="activity-filters" aria-label="Filter activity">
        {filters.map((item) => (
          <button
            className={filter === item.value ? "active" : ""}
            type="button"
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value)}
            key={item.value}
          >
            {item.label}
          </button>
        ))}
      </div>

      {hasLoadError ? (
        <div className="empty-state admin-panel">
          <h3>Activity logs are not ready</h3>
          <p>Apply the activity log migration, then refresh this page.</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No activity recorded yet</h3>
          <p>New customer submissions and admin updates will appear here.</p>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No matching activity</h3>
          <p>Try another search term or activity type.</p>
        </div>
      ) : (
        <div className="activity-list admin-panel">
          {filteredActivities.map((activity) => (
            <article className="activity-row" key={activity.id}>
              <span className={`activity-row__marker activity-row__marker--${activity.entity_type}`} aria-hidden="true" />
              <div className="activity-row__content">
                <div>
                  <strong>{activity.summary}</strong>
                  <span>{entityLabels[activity.entity_type]}</span>
                </div>
                <p>{activity.actor_name}</p>
              </div>
              <time dateTime={activity.created_at}>{dateFormatter.format(new Date(activity.created_at))}</time>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
