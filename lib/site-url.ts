import "server-only";

const localUrl = "http://localhost:3000";

export function getSiteUrl() {
  const configuredUrl = process.env.SITE_URL?.trim();
  const vercelProductionUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const value = configuredUrl || vercelProductionUrl || localUrl;
  const absoluteValue = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    return new URL(absoluteValue).origin;
  } catch {
    return localUrl;
  }
}
