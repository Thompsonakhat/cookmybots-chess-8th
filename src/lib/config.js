function cleanUrl(value) {
  return String(value || "").replace(/\/+$/, "");
}

function buildBaseUrl() {
  const explicitWebapp = cleanUrl(process.env.WEBAPP_URL || "");
  if (explicitWebapp) {
    return explicitWebapp.endsWith("/app") ? explicitWebapp.slice(0, -4) : explicitWebapp;
  }
  const base = cleanUrl(process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_BASE_URL || "");
  if (base) return base;
  const port = Number(process.env.PORT || 4000);
  return `http://localhost:${port}`;
}

const base = buildBaseUrl();
const explicitWebappUrl = cleanUrl(process.env.WEBAPP_URL || "");

export const cfg = {
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN || "",
  PORT: Number(process.env.PORT || 4000),
  PUBLIC_BASE_URL: cleanUrl(process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_BASE_URL || "") || base,
  WEBAPP_URL: explicitWebappUrl || `${base}/app`,
};
