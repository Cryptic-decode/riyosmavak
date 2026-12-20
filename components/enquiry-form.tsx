"use client";

import { FormEvent, useState } from "react";
import { enquiryTypes, siteConfig } from "@/data/site";

export function EnquiryForm() {
  const [status, setStatus] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const subject = String(data.get("subject") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const whatsappMessage = [
      "Hello Riyos Mavak, I would like to make an enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Enquiry: ${subject}`,
      `Details: ${message}`,
    ].join("\n");

    window.open(
      `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`,
      "_blank",
      "noopener,noreferrer",
    );
    setStatus("Your enquiry has been prepared in WhatsApp. Send it there to reach our team.");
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

      <button className="button button--dark" type="submit">
        Continue on WhatsApp
      </button>
      <p className="form-note">No payment is required to make an enquiry.</p>
      <p className="form-status" role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
