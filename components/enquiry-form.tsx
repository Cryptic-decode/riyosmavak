"use client";

import { FormEvent, useState } from "react";
import { enquiryTypes, siteConfig } from "@/data/site";

export function EnquiryForm() {
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error" | "">("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();

    const whatsappMessage = [
      "Hello Riyos Mavak, I would like to make an enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Enquiry: ${subject}`,
      `Details: ${message}`,
    ].join("\n");
    const nextWhatsappUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`;

    setStatus("");
    setStatusType("");
    setWhatsappUrl(nextWhatsappUrl);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, subject, message, company }),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || "We could not submit your enquiry.");
      }

      form.reset();
      setStatus("Your enquiry has been received. Our team will follow up with you.");
      setStatusType("success");
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `${error.message} You can still reach us on WhatsApp.`
          : "We could not submit your enquiry. You can still reach us on WhatsApp.",
      );
      setStatusType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit}>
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
        What do you need?
        <select name="subject" required defaultValue="">
          <option value="" disabled>
            Choose an enquiry type
          </option>
          {enquiryTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </label>

      <label>
        Tell us more
        <textarea
          name="message"
          rows={5}
          required
          placeholder="Include quantities, your location and preferred delivery date if available."
        />
      </label>

      <label className="form-honeypot" aria-hidden="true">
        Company website
        <input name="company" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      <button className="button button--dark" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Sending enquiry…" : "Send enquiry"}
      </button>
      {whatsappUrl ? (
        <a className="form-whatsapp-link" href={whatsappUrl} target="_blank" rel="noreferrer">
          Continue on WhatsApp <span aria-hidden="true">↗</span>
        </a>
      ) : null}
      <p className="form-note">No payment is required to make an enquiry.</p>
      <p
        className={`form-status${statusType ? ` form-status--${statusType}` : ""}`}
        role="status"
        aria-live="polite"
      >
        {status}
      </p>
    </form>
  );
}
