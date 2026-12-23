// Holiday Sale: 30% off the first month, the first year, or Lifetime.
// Keep the code, percentage and end time aligned with the discount in Polar (UTC).
// The site shows the sale only inside this window, so it ends without a deploy.
export const sale = Object.freeze({
  name: "Holiday Sale",
  code: "HOLIDAY30",
  percent: 30,
  startsAt: Date.parse("2026-12-23T00:00:00Z"),
  // When December 31 has ended in every time zone.
  endsAt: Date.parse("2027-01-01T12:00:00Z"),
  endsLabel: "December 31",
});

/** "24.49": what the first payment of a "34.99" plan costs during the sale. */
export function salePrice(price) {
  return (Math.round(Number(price) * (100 - sale.percent)) / 100).toFixed(2);
}

export function saleCheckoutUrl(checkout) {
  if (!checkout) return checkout;
  const url = new URL(checkout);
  url.searchParams.set("discount_code", sale.code);
  return url.href;
}
