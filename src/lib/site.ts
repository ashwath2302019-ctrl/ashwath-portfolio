/**
 * Centralized canonical site URL configuration.
 * Set NEXT_PUBLIC_SITE_URL in Vercel project environment variables
 * to override with your custom production domain.
 */
const RAW_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://ashwath-portfolio.vercel.app");

export const SITE_URL = RAW_SITE_URL.replace(/\/+$/, "");
