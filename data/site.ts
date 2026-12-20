export const siteConfig = {
  name: "Riyos Mavak Limited",
  shortName: "Riyos Mavak",
  description:
    "Riyos Mavak Limited supplies cement, concrete blocks and essential building materials in Lagos, Nigeria.",
  email: "riyosmavak@gmail.com",
  phones: ["+234 803 307 7131", "+234 812 223 2272"],
  phoneLinks: ["+2348033077131", "+2348122232272"],
  whatsapp: "2348033077131",
  address: {
    street: "23 Unity Estate, Unity Street",
    area: "Awoyaya, Ibeju-Lekki",
    city: "Lagos",
    country: "Nigeria",
  },
} as const;

export const navigation = [
  { label: "Materials", href: "#materials" },
  { label: "What we do", href: "#services" },
  { label: "Company", href: "#company" },
] as const;

export const services = [
  {
    title: "Building materials supply",
    description:
      "Cement and essential construction materials for individual builders, contractors and active sites.",
    className: "service-card--wide",
  },
  {
    title: "Block production",
    description:
      "Concrete blocks prepared for common residential and commercial building requirements.",
    className: "service-card--tall",
  },
  {
    title: "Property services",
    description:
      "Property enquiries and practical support for buyers, investors and developers.",
    className: "",
  },
  {
    title: "Import and export",
    description:
      "Commercial sourcing and cross-border trade enquiries handled directly by our team.",
    className: "",
  },
  {
    title: "Project-based supply",
    description:
      "Share your schedule and expected quantities so we can plan around your project.",
    className: "service-card--accent",
  },
] as const;

export const enquiryTypes = [
  "Cement supply",
  "Concrete blocks",
  "Other building materials",
  "Property enquiry",
  "Import or export",
  "General enquiry",
] as const;
