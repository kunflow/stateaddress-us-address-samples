import { test, expect } from "@playwright/test";
import samples from "../data/us-address-samples.json";

type AddressRecord = (typeof samples.records)[number];

// Keep ZIP codes as strings so leading-zero ZIPs (e.g. "03101" in NH) are never stripped.
const nhLeadingZero = samples.records.find(
  (r: AddressRecord) => r.state === "NH" && r.zip.startsWith("0")
)!;

const noSalesTaxStates = samples.records.filter((r: AddressRecord) =>
  ["OR", "DE", "MT", "NH", "AK"].includes(r.state)
);

test("shipping form accepts leading-zero New Hampshire ZIP code", async ({ page }) => {
  await page.goto("https://example.com/checkout");
  await page.getByLabel("Street address").fill(nhLeadingZero.street);
  await page.getByLabel("City").fill(nhLeadingZero.city);
  await page.getByLabel("State").selectOption(nhLeadingZero.state);
  await page.getByLabel("ZIP code").fill(nhLeadingZero.zip);

  await expect(page.getByLabel("ZIP code")).toHaveValue(/^0\d{4}$/);
  expect(noSalesTaxStates.length).toBe(25);
});
