"use client";

import { FormEvent, useState } from "react";
import Select from "react-select";
import { enquiryTypes, siteConfig } from "@/data/site";

type EnquiryOption = {
  label: string;
  value: string;
};

const enquiryOptions: EnquiryOption[] = enquiryTypes.map((type) => ({
  label: type,
  value: type,
}));

export function EnquiryForm() {
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState<"success" | "error" | "">("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<EnquiryOption | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const subject = selectedSubject?.value ?? "";
    const message = String(data.get("message") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();

    const whatsappMessage = [
      "Hello Riyos Mavak, I would like to make an enquiry.",
      `Name: ${name}`,
      `Phone: ${phone}`,
      ...(email ? [`Email: ${email}`] : []),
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
        body: JSON.stringify({ name, phone, email, subject, message, company }),
      });

      const result = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(result.message || "We could not submit your enquiry.");
      }

      form.reset();
      setSelectedSubject(null);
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
        <span className="field-label">
          Email address <small>Optional</small>
        </span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
      </label>

      <div className="form-field">
        <label htmlFor="enquiry-subject">What do you need?</label>
        <Select<EnquiryOption, false>
          inputId="enquiry-subject"
          instanceId="enquiry-subject"
          name="subject"
          options={enquiryOptions}
          value={selectedSubject}
          onChange={setSelectedSubject}
          placeholder="Choose an enquiry type"
          classNamePrefix="form-select"
          isDisabled={isSubmitting}
          isSearchable={false}
          required
          unstyled
        />
      </div>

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
      <p className="form-note">Our team will follow up after receiving your enquiry.</p>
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
