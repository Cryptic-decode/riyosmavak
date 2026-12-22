"use client";

import { FormEvent, useState } from "react";
import Select from "react-select";
import { enquiryTypes } from "@/data/site";
import { readApiMessage } from "@/lib/public-api";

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

    setStatus("");
    setStatusType("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email, subject, message, company }),
      });

      const result = await readApiMessage(response);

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
          ? `${error.message} Please try again or contact us by phone or email.`
          : "We could not submit your enquiry. Please try again or contact us by phone or email.",
      );
      setStatusType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="enquiry-form" onSubmit={handleSubmit} aria-labelledby="enquiry-form-title">
      <div className="enquiry-form__header">
        <h3 id="enquiry-form-title">Send an enquiry</h3>
        <p>Share the key details so our team can respond with the right information.</p>
      </div>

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

      <div className="enquiry-form__actions">
        <button className="button button--dark" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending enquiry…" : "Send enquiry"}
        </button>
        <p className="form-note">Our team will follow up using the contact details provided.</p>
      </div>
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
