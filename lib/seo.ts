const stripTrailingSlash = (url: string) => url.replace(/\/+$/, "");

export const siteUrl = stripTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000",
);

export const telephone = process.env.NEXT_PUBLIC_TELEPHONE || "+573133949697";
