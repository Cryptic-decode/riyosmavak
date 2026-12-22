"use client";

import { FormEvent, useMemo, useState } from "react";
import Select from "react-select";
import { siteConfig } from "@/data/site";
import type { FulfillmentMethod, OrderCatalogItem } from "@/lib/order-requests";

type CatalogOption = OrderCatalogItem & {
  label: string;
  value: string;
};

type FulfillmentOption = {
  label: string;
  value: FulfillmentMethod;
};

type OrderLine = {
  key: string;
  material: CatalogOption | null;
  quantity: string;
};

type OrderRequestFormProps = {
  catalog: OrderCatalogItem[];
};

const fulfillmentOptions: FulfillmentOption[] = [
  { label: "Delivery to my location", value: "delivery" },
  { label: "Pickup", value: "pickup" },
];

function createOrderLine(key = crypto.randomUUID()): OrderLine {
  return {
    key,
    material: null,
    quantity: "",
  };
}

export function OrderRequestForm({ catalog }: OrderRequestFormProps) {
  const options = useMemo<CatalogOption[]>(() => catalog.map((item, index) => ({
    ...item,
    label: [item.productName, item.brandOrVariant].filter(Boolean).join(" · "),
    value: item.id ?? `catalog-${index}`,
  })), [catalog]);
  const [lines, setLines] = useState<OrderLine[]>(() => [createOrderLine("initial")]);
  const [fulfillment, setFulfillment] = useState<FulfillmentOption | null>(null);
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error" | "">("");
  const [reference, setReference] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [minimumDate] = useState(() => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date()));

  function updateLine(key: string, values: Partial<OrderLine>) {
    setLines((current) => current.map((line) =>
      line.key === key ? { ...line, ...values } : line,
    ));
  }

  function removeLine(key: string) {
    setLines((current) => current.filter((line) => line.key !== key));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const deliveryAddress = String(data.get("delivery_address") ?? "").trim();
    const preferredDeliveryDate = String(data.get("preferred_delivery_date") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const items = lines
      .filter((line) => line.material)
      .map((line) => ({
        inventoryId: line.material?.id ?? undefined,
        productName: line.material?.productName ?? "",
        quantity: Number(line.quantity),
        unit: line.material?.unit ?? "",
      }));

    setStatus("");
    setStatusType("");
    setReference("");
    setWhatsappUrl("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/order-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          fulfillmentMethod: fulfillment?.value ?? "",
          deliveryAddress,
          preferredDeliveryDate,
          notes,
          company,
          items,
        }),
      });
      const result = (await response.json()) as { message?: string; reference?: string };

      if (!response.ok || !result.reference) {
        throw new Error(result.message || "We could not submit your order request.");
      }

      const whatsappMessage = [
        "Hello Riyos Mavak, I just submitted an order request.",
        `Reference: ${result.reference}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
      ].join("\n");

      form.reset();
      setLines([createOrderLine("initial")]);
      setFulfillment(null);
      setReference(result.reference);
      setWhatsappUrl(`https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`);
      setStatus("Your order request has been received. Our team will confirm availability, pricing and the next step.");
      setStatusType("success");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `${error.message} You can still reach us directly on WhatsApp.`
          : "We could not submit your request. You can still reach us directly on WhatsApp.",
      );
      setWhatsappUrl(`https://wa.me/${siteConfig.whatsapp}`);
      setStatusType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="order-request-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>Materials</legend>
        <p>Select what you need and provide an estimated quantity.</p>
        <div className="order-lines">
          {lines.map((line, index) => {
            const selectedValues = new Set(lines
              .filter((otherLine) => otherLine.key !== line.key)
              .map((otherLine) => otherLine.material?.value)
              .filter(Boolean));

            return (
              <div className="order-line" key={line.key}>
                <div className="form-field order-line__material">
                  <label htmlFor={`material-${line.key}`}>Material {index + 1}</label>
                  <Select<CatalogOption, false>
                    inputId={`material-${line.key}`}
                    instanceId={`material-${line.key}`}
                    options={options.filter((option) => !selectedValues.has(option.value))}
                    value={line.material}
                    onChange={(material) => updateLine(line.key, { material })}
                    placeholder="Choose a material"
                    classNamePrefix="form-select"
                    isDisabled={isSubmitting}
                    isSearchable={options.length > 6}
                    required
                    unstyled
                  />
                </div>
                <label className="order-line__quantity">
                  Quantity
                  <span className="quantity-input">
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      value={line.quantity}
                      onChange={(event) => updateLine(line.key, { quantity: event.target.value })}
                      required
                      disabled={isSubmitting}
                      placeholder="0"
                      aria-label={`Quantity for material ${index + 1}`}
                    />
                    <small>{line.material?.unit ?? "unit"}</small>
                  </span>
                </label>
                {lines.length > 1 ? (
                  <button
                    className="order-line__remove"
                    type="button"
                    onClick={() => removeLine(line.key)}
                    disabled={isSubmitting}
                    aria-label={`Remove material ${index + 1}`}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        {lines.length < Math.min(options.length, 10) ? (
          <button
            className="order-add-item"
            type="button"
            onClick={() => setLines((current) => [...current, createOrderLine()])}
            disabled={isSubmitting}
          >
            Add another material
          </button>
        ) : null}
      </fieldset>

      <fieldset>
        <legend>Contact and fulfilment</legend>
        <p>We will use these details to confirm the request with you.</p>
        <div className="field-row">
          <label>
            Full name
            <input name="name" type="text" required autoComplete="name" placeholder="Your name" />
          </label>
          <label>
            Phone number
            <input
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              placeholder="0800 000 0000"
            />
          </label>
        </div>
        <label>
          <span className="field-label">Email address <small>Optional</small></span>
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </label>
        <div className="form-field">
          <label htmlFor="fulfillment-method">How would you like to receive the materials?</label>
          <Select<FulfillmentOption, false>
            inputId="fulfillment-method"
            instanceId="fulfillment-method"
            options={fulfillmentOptions}
            value={fulfillment}
            onChange={setFulfillment}
            placeholder="Choose delivery or pickup"
            classNamePrefix="form-select"
            isDisabled={isSubmitting}
            isSearchable={false}
            required
            unstyled
          />
        </div>
        {fulfillment?.value === "delivery" ? (
          <label>
            Delivery location
            <textarea
              name="delivery_address"
              rows={3}
              required
              autoComplete="street-address"
              placeholder="Street, area and city"
            />
          </label>
        ) : null}
        <label>
          <span className="field-label">Preferred date <small>Optional</small></span>
          <input name="preferred_delivery_date" type="date" min={minimumDate} />
        </label>
        <label>
          <span className="field-label">Additional information <small>Optional</small></span>
          <textarea
            name="notes"
            rows={4}
            placeholder="Add any site access, timing or material details we should know."
          />
        </label>
      </fieldset>

      <label className="form-honeypot" aria-hidden="true">
        Company website
        <input name="company" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      <div className="order-form__submit">
        <button className="button button--dark" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting request…" : "Submit order request"}
        </button>
        <p>Submitting this request does not confirm the order. Our team will follow up with pricing and payment details.</p>
      </div>

      {reference ? <p className="order-reference">Reference: <strong>{reference}</strong></p> : null}
      <p
        className={`form-status${statusType ? ` form-status--${statusType}` : ""}`}
        role="status"
        aria-live="polite"
      >
        {status}
      </p>
      {whatsappUrl ? (
        <a className="form-whatsapp-link" href={whatsappUrl} target="_blank" rel="noreferrer">
          Continue on WhatsApp <span aria-hidden="true">↗</span>
        </a>
      ) : null}
    </form>
  );
}
