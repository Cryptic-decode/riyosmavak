"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import {
  getOrderReference,
  type AdminOrderRequest,
  type OrderRequestStatus,
} from "@/lib/order-requests";

type OrderBoardProps = {
  orders: AdminOrderRequest[];
  hasLoadError: boolean;
};

const statusLabels: Record<OrderRequestStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  confirmed: "Confirmed",
  fulfilled: "Fulfilled",
  cancelled: "Cancelled",
};

const dateFormatter = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function OrderBoard({ orders, hasLoadError }: OrderBoardProps) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<OrderRequestStatus | "all">("all");
  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesStatus = status === "all" || order.status === status;
      const searchableText = [
        getOrderReference(order.id),
        order.customer_name,
        order.phone,
        order.email ?? "",
        order.delivery_address ?? "",
        ...order.order_request_items.map((item) => item.product_name),
      ].join(" ").toLowerCase();

      return matchesStatus && (!query || searchableText.includes(query));
    });
  }, [orders, search, status]);

  if (hasLoadError) {
    return (
      <section className="portal-view">
        <div className="admin-state admin-state--error admin-panel">
          <h2>Order requests are not available yet</h2>
          <p>Apply the order-request migration, then refresh this page.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="portal-view" aria-labelledby="orders-heading">
      <div className="view-actions">
        <div>
          <h2 id="orders-heading">Order requests</h2>
          <p>Review requested materials and track each customer follow-up.</p>
        </div>
        <label className="admin-search">
          <span className="sr-only">Search order requests</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search orders"
          />
        </label>
      </div>

      <div className="order-filters" aria-label="Filter order requests">
        <button className={status === "all" ? "active" : ""} type="button" onClick={() => setStatus("all")}>All</button>
        {(Object.keys(statusLabels) as OrderRequestStatus[]).map((value) => (
          <button
            className={status === value ? "active" : ""}
            type="button"
            key={value}
            onClick={() => setStatus(value)}
          >
            {statusLabels[value]}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No order requests yet</h3>
          <p>Customer requests will appear here after they submit the order form.</p>
          <Link href="/order-request" target="_blank" rel="noreferrer">Open order form</Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="empty-state admin-panel">
          <h3>No matching order requests</h3>
          <p>Try a different customer, reference, material or status.</p>
        </div>
      ) : (
        <div className="order-board">
          {filteredOrders.map((order) => {
            const reference = getOrderReference(order.id);
            const whatsappMessage = encodeURIComponent(
              `Hello ${order.customer_name}, we are following up on your Riyos Mavak order request ${reference}.`,
            );

            return (
              <article className="order-card admin-panel" key={order.id}>
                <div className="order-card__heading">
                  <div>
                    <span>{reference}</span>
                    <h3>{order.customer_name}</h3>
                  </div>
                  <span className={`status-badge status-badge--${order.status}`}>
                    {statusLabels[order.status]}
                  </span>
                </div>

                <div className="order-card__items">
                  {order.order_request_items.map((item) => (
                    <div key={item.id}>
                      <strong>{item.product_name}</strong>
                      <span>{item.quantity} {item.unit}</span>
                    </div>
                  ))}
                </div>

                <dl className="order-card__details">
                  <div><dt>Requested</dt><dd>{dateFormatter.format(new Date(order.created_at))}</dd></div>
                  <div><dt>Fulfilment</dt><dd>{order.fulfillment_method === "delivery" ? "Delivery" : "Pickup"}</dd></div>
                  {order.delivery_address ? <div><dt>Location</dt><dd>{order.delivery_address}</dd></div> : null}
                  {order.preferred_delivery_date ? <div><dt>Preferred date</dt><dd>{dateFormatter.format(new Date(`${order.preferred_delivery_date}T00:00:00`))}</dd></div> : null}
                  {order.notes ? <div><dt>Notes</dt><dd>{order.notes}</dd></div> : null}
                </dl>

                <div className="order-card__contact">
                  <a href={`tel:${order.phone}`}>Call customer</a>
                  <a href={`https://wa.me/${order.phone.replace(/\D/g, "").replace(/^0/, "234")}?text=${whatsappMessage}`} target="_blank" rel="noreferrer">WhatsApp</a>
                  {order.email ? <a href={`mailto:${order.email}`}>Email</a> : null}
                </div>

                <OrderStatusSelect orderId={order.id} initialStatus={order.status} />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
