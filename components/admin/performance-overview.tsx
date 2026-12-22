import {
  enquiryStatusLabels,
  type AdminEnquiry,
  type EnquiryStatus,
} from "@/lib/enquiries";
import { getInventoryStatus, type InventoryItem } from "@/lib/inventory";
import {
  getOrderReference,
  orderRequestStatusLabels,
  type AdminOrderRequest,
  type OrderRequestStatus,
} from "@/lib/order-requests";

type PerformanceOverviewProps = {
  enquiries: AdminEnquiry[];
  inventory: InventoryItem[];
  orders: AdminOrderRequest[];
  inventoryLoadError: boolean;
  orderLoadError: boolean;
  onOpenInventory: () => void;
  onOpenOrders: () => void;
};

type CustomerActivity = {
  id: string;
  type: "Enquiry" | "Order";
  reference: string;
  customer: string;
  detail: string;
  status: EnquiryStatus | OrderRequestStatus;
  createdAt: string;
};

const pipelineStatuses: OrderRequestStatus[] = ["new", "contacted", "quoted", "confirmed", "fulfilled"];

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function getEnquiryReference(id: string) {
  return `ENQ-${id.replaceAll("-", "").slice(0, 6).toUpperCase()}`;
}

function getWeeklyActivity(enquiries: AdminEnquiry[], orders: AdminOrderRequest[]) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const nextDate = new Date(date);
    nextDate.setDate(date.getDate() + 1);
    const isWithinDay = (createdAt: string) => {
      const value = new Date(createdAt);
      return value >= date && value < nextDate;
    };

    return {
      label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
      enquiries: enquiries.filter((enquiry) => isWithinDay(enquiry.created_at)).length,
      orders: orders.filter((order) => isWithinDay(order.created_at)).length,
    };
  });
}

function getRecentActivity(enquiries: AdminEnquiry[], orders: AdminOrderRequest[]) {
  const enquiryActivity: CustomerActivity[] = enquiries.map((enquiry) => ({
    id: `enquiry-${enquiry.id}`,
    type: "Enquiry",
    reference: getEnquiryReference(enquiry.id),
    customer: enquiry.name,
    detail: enquiry.subject,
    status: enquiry.status,
    createdAt: enquiry.created_at,
  }));
  const orderActivity: CustomerActivity[] = orders.map((order) => ({
    id: `order-${order.id}`,
    type: "Order",
    reference: getOrderReference(order.id),
    customer: order.customer_name,
    detail: order.order_request_items.map((item) => item.product_name).join(", ") || "Material request",
    status: order.status,
    createdAt: order.created_at,
  }));

  return [...enquiryActivity, ...orderActivity]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 7);
}

export function PerformanceOverview({
  enquiries,
  inventory,
  orders,
  inventoryLoadError,
  orderLoadError,
  onOpenInventory,
  onOpenOrders,
}: PerformanceOverviewProps) {
  const weeklyActivity = getWeeklyActivity(enquiries, orders);
  const activityMaximum = Math.max(
    1,
    ...weeklyActivity.flatMap((day) => [day.enquiries, day.orders]),
  );
  const activeInventory = inventory.filter((item) => item.stocking_method !== "inactive");
  const inventoryAlerts = activeInventory.filter((item) =>
    ["low_stock", "out_of_stock"].includes(getInventoryStatus(item)),
  );
  const activeFollowUps = enquiries.filter((enquiry) => ["contacted", "quoted"].includes(enquiry.status)).length
    + orders.filter((order) => ["contacted", "quoted", "confirmed"].includes(order.status)).length;
  const recentActivity = getRecentActivity(enquiries, orders);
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
      label: "Active follow-ups",
      value: orderLoadError ? "—" : activeFollowUps,
      note: orderLoadError ? "Order data unavailable" : "Contacted, quoted or confirmed",
    },
    {
      label: "Stock alerts",
      value: inventoryLoadError ? "—" : inventoryAlerts.length,
      note: inventoryLoadError ? "Inventory unavailable" : inventoryAlerts.length ? "Review recommended" : "All levels healthy",
    },
  ];

  return (
    <section className="portal-view" aria-labelledby="overview-heading">
      <h2 className="sr-only" id="overview-heading">Business performance overview</h2>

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
              <h2>Incoming customer requests</h2>
            </div>
            <small>Last 7 days</small>
          </div>
          <div className="chart-legend" aria-hidden="true">
            <span><i className="chart-key chart-key--enquiry" /> Enquiries</span>
            <span><i className="chart-key chart-key--order" /> Order requests</span>
          </div>
          <div className="bar-chart" aria-label="Enquiries and order requests received during the last seven days">
            {weeklyActivity.map((day) => (
              <div className="bar-item" key={day.label}>
                <div className="bar-track">
                  <i
                    className={`bar-fill bar-fill--enquiry${day.enquiries === 0 ? " bar-fill--empty" : ""}`}
                    style={{ height: `${Math.max(3, (day.enquiries / activityMaximum) * 100)}%` }}
                    title={`${day.enquiries} enquiries`}
                  />
                  <i
                    className={`bar-fill bar-fill--order${day.orders === 0 ? " bar-fill--empty" : ""}`}
                    style={{ height: `${Math.max(3, (day.orders / activityMaximum) * 100)}%` }}
                    title={`${day.orders} order requests`}
                  />
                </div>
                <span aria-hidden="true">{day.label}</span>
                <span className="sr-only">{day.label}: {day.enquiries} enquiries and {day.orders} order requests.</span>
              </div>
            ))}
          </div>
        </article>

        <article className="admin-panel pipeline-panel">
          <div className="panel-heading">
            <div>
              <p>Order handling</p>
              <h2>Request pipeline</h2>
            </div>
          </div>
          {orderLoadError ? (
            <p className="attention-empty">Order request data is currently unavailable.</p>
          ) : orders.length ? (
            <div className="pipeline-list">
              {pipelineStatuses.map((status) => (
                <div className="pipeline-row" key={status}>
                  <span className={`status-dot status-dot--${status}`} />
                  <span>{orderRequestStatusLabels[status]}</span>
                  <strong>{orders.filter((order) => order.status === status).length}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="attention-empty">No order requests have been received yet.</p>
          )}
          <button className="panel-text-button" type="button" onClick={onOpenOrders}>Review order requests →</button>
        </article>
      </div>

      <article className="admin-panel attention-panel overview-stock-panel">
        <div className="panel-heading">
          <div>
            <p>Stock attention</p>
            <h2>Inventory status</h2>
          </div>
          {!inventoryLoadError ? <small>{activeInventory.length} active items</small> : null}
        </div>
        <div className="attention-list attention-list--horizontal">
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

      <article className="admin-panel recent-panel">
        <div className="panel-heading">
          <div>
            <p>Customer activity</p>
            <h2>Recent requests</h2>
          </div>
        </div>
        {recentActivity.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Request</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((activity) => (
                  <tr key={activity.id}>
                    <td><strong>{activity.reference}</strong></td>
                    <td><strong>{activity.customer}</strong></td>
                    <td><span className={`request-type request-type--${activity.type.toLowerCase()}`}>{activity.type}</span></td>
                    <td className="request-detail">{activity.detail}</td>
                    <td>{dateFormatter.format(new Date(activity.createdAt))}</td>
                    <td><span className={`status-badge status-badge--${activity.status}`}>{activity.type === "Order" ? orderRequestStatusLabels[activity.status as OrderRequestStatus] : enquiryStatusLabels[activity.status as EnquiryStatus]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="compact-empty-state">No recent customer requests.</div>
        )}
      </article>
    </section>
  );
}
