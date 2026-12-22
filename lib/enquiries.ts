import { enquiryTypes } from "@/data/site";

export const enquiryStatuses = ["new", "contacted", "quoted", "closed"] as const;
export type EnquiryStatus = (typeof enquiryStatuses)[number];

export const enquiryStatusLabels: Record<EnquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  quoted: "Quoted",
  closed: "Closed",
};

export type AdminEnquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  status: EnquiryStatus;
  created_at: string;
};

export type EnquiryInput = {
  name: string;
  phone: string;
  email?: string;
  subject: string;
  message: string;
  company?: string;
};

type EnquiryValidationResult =
  | { success: true; data: Omit<EnquiryInput, "company"> }
  | { success: false; message: string };

const validSubjects = new Set<string>(enquiryTypes);

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function validateEnquiry(input: unknown): EnquiryValidationResult {
  if (!input || typeof input !== "object") {
    return { success: false, message: "Please complete the enquiry form." };
  }

  const values = input as Record<string, unknown>;
  const company = readString(values.company);

  if (company) {
    return { success: false, message: "We could not process this enquiry." };
  }

  const name = readString(values.name);
  const phone = readString(values.phone);
  const email = readString(values.email);
  const subject = readString(values.subject);
  const message = readString(values.message);

  if (name.length < 2 || name.length > 80) {
    return { success: false, message: "Enter a valid name." };
  }

  if (phone.length < 7 || phone.length > 30) {
    return { success: false, message: "Enter a valid phone number." };
  }

  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return { success: false, message: "Enter a valid email address." };
  }

  if (!validSubjects.has(subject)) {
    return { success: false, message: "Choose a valid enquiry type." };
  }

  if (message.length < 10 || message.length > 1500) {
    return {
      success: false,
      message: "Tell us a little more about what you need.",
    };
  }

  return {
    success: true,
    data: { name, phone, ...(email ? { email } : {}), subject, message },
  };
}
