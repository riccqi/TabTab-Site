// Where a visitor first came from, saved on their Polar order if they buy.
const KEY = "visit-source";
const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/**
 * The source of a page view as Polar checkout parameters, or null when it isn't an arrival
 * (moving around this site, or coming back from the checkout). Polar copies utm_* and
 * reference_id to the order; reference_id holds the first page seen.
 */
export function visitSource(href, referrer) {
  const url = new URL(href);
  const source = {};
  for (const name of UTM) {
    const value = url.searchParams.get(name)?.trim().slice(0, 100);
    if (value) source[name] = value;
  }
  if (!source.utm_source) {
    let host = "";
    try { host = new URL(referrer).hostname.replace(/^www\./, ""); } catch {}
    if (host === url.hostname.replace(/^www\./, "") || /(^|\.)polar\.sh$/.test(host)) return null;
    source.utm_source = host || "direct";
  }
  source.reference_id = url.pathname.slice(0, 100);
  return source;
}

/** Keeps the first known source: only a direct visit is replaced by a later one. */
export function rememberVisitSource() {
  try {
    const source = visitSource(location.href, document.referrer);
    const saved = savedVisitSource();
    if (source && (!saved || (saved.utm_source === "direct" && source.utm_source !== "direct"))) {
      localStorage.setItem(KEY, JSON.stringify(source));
    }
  } catch {} // Storage can be blocked; the checkout works without a source.
}

export function savedVisitSource() {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null"); } catch { return null; }
}

/** The checkout link with the saved source, or unchanged without one. */
export function withVisitSource(href, source = savedVisitSource()) {
  const url = new URL(href);
  for (const name of [...UTM, "reference_id"]) {
    if (typeof source?.[name] === "string" && source[name]) url.searchParams.set(name, source[name]);
  }
  return url.href;
}
