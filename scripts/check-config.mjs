import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");

function readLocalEnvironment() {
  if (!existsSync(envPath)) {
    return {};
  }

  return Object.fromEntries(
    readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        const key = line.slice(0, separator).trim();
        const value = line.slice(separator + 1).trim().replace(/^(['"])(.*)\1$/, "$2");
        return [key, value];
      }),
  );
}

const localEnvironment = readLocalEnvironment();
const environment = { ...localEnvironment, ...process.env };
const errors = [];

function requireValue(name) {
  const value = environment[name]?.trim();

  if (!value) {
    errors.push(`${name} is missing.`);
  }

  return value ?? "";
}

const supabaseUrl = requireValue("SUPABASE_URL");
const publishableKey = requireValue("SUPABASE_PUBLISHABLE_KEY");
const secretKey = environment.SUPABASE_SECRET_KEY?.trim()
  || environment.SUPABASE_SERVICE_ROLE_KEY?.trim()
  || "";
const adminEmails = requireValue("ADMIN_EMAILS");

if (!secretKey) {
  errors.push("SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY is missing.");
}

try {
  const url = new URL(supabaseUrl);
  if (url.protocol !== "https:") {
    errors.push("SUPABASE_URL must use HTTPS.");
  }
} catch {
  if (supabaseUrl) {
    errors.push("SUPABASE_URL is not a valid URL.");
  }
}

if (publishableKey && secretKey && publishableKey === secretKey) {
  errors.push("The publishable and secret Supabase keys must be different.");
}

if (secretKey.startsWith("sb_publishable_")) {
  errors.push("The server-only Supabase key cannot be a publishable key.");
}

const invalidAdminEmails = adminEmails
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean)
  .filter((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));

if (invalidAdminEmails.length) {
  errors.push("ADMIN_EMAILS contains an invalid email address.");
}

if (environment.GOOGLE_INVENTORY_SHEET_ID?.trim() && !environment.GOOGLE_INVENTORY_SHEET_RANGE?.trim()) {
  errors.push("GOOGLE_INVENTORY_SHEET_RANGE is required when a sheet ID is configured.");
}

if (errors.length) {
  console.error("Deployment configuration needs attention:");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log("Deployment configuration looks valid.");
}
