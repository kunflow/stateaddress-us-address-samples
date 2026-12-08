# StateAddress — Census-Matched US Address Samples (19 States)

Ready-to-use CSV and JSON test fixtures containing **95 real, Census-matched US street addresses** (5 samples per state across **19 US states**, including all **5 no-sales-tax states**: OR, DE, MT, NH, AK).

Each record is sampled from the full **19-state / 74-ZIP / 760-address** pool powering **[StateAddress](https://stateaddress.com)** — a free, no-signup US address generator built for QA engineers, checkout testing, and form-validation fixtures.

## What is in this repository

- `data/states/<state>.csv` — 19 per-state CSV files (5 records each)
- `data/us-address-samples.json` — single merged JSON file containing all 95 records plus dataset metadata
- `examples/playwright-checkout.spec.ts` — Playwright checkout fixture example (including leading-zero ZIP handling)
- `examples/cypress-checkout.cy.js` — Cypress `cy.fixture()` example

## Field reference

| Field | Type | Description |
| :--- | :--- | :--- |
| `street` | `string` | House number and street name from OpenStreetMap, verified against the U.S. Census Bureau Geocoder (`Public_AR_Current`) |
| `city` | `string` | Census-matched city name |
| `state` | `string` | Two-letter USPS state abbreviation |
| `zip` | `string` | 5-digit ZIP code preserved as a string (keep as string to avoid dropping leading zeros in NH: `03101`, `03103`, `03104`) |
| `lat` | `number` | WGS84 latitude |
| `lng` | `number` | WGS84 longitude |
| `timezone` | `string` | IANA time zone identifier (e.g. `America/Los_Angeles`) |
| `area_codes` | `string` / `string[]` | Valid NANP area code(s) for that ZIP (`|`-delimited in CSV, array in JSON) |
| `acs_has_income` | `boolean` | Whether U.S. Census ACS 5-year Table B19013 (2024 release) publishes a median household income estimate for this ZIP |
| `acs_median_income` | `number \| null` | Published ACS median household income in USD, or `null` in JSON (empty string in CSV) when unpublished |
| `acs_year` | `number` | ACS release year (`2024`) |

## ZIP codes without published ACS income data

Matching the methodology documented on [stateaddress.com/about](https://stateaddress.com/about) and [stateaddress.com/tax-free](https://stateaddress.com/tax-free), StateAddress never invents income numbers for commercial, institutional, or campus-only ZIP codes where ACS Table B19013 publishes no estimate.

Across the 74 ZIP codes in the full site pool, **7 ZIP codes** have `acs_has_income: false` and `acs_median_income: null` (displayed as `Not available` in the web UI):

- `19716` (Newark, DE — University of Delaware campus)
- `28244` (Charlotte, NC)
- `28246` (Charlotte, NC)
- `30303` (Downtown Atlanta, GA)
- `75270` (Downtown Dallas, TX)
- `90071` (Downtown Los Angeles, CA)
- `97204` (Downtown Portland, OR)

Make sure your CSV/JSON parsers handle empty/`null` values on `acs_median_income` cleanly rather than coercing them to `0`.

## Covered states (19 states)

| Code | State | Sample CSV | Full-site ZIPs | State sales tax |
| :--- | :--- | :--- | ---: | :--- |
| AK | Alaska | `data/states/ak.csv` | 3 | 0% |
| AZ | Arizona | `data/states/az.csv` | 3 | 5.6% |
| CA | California | `data/states/ca.csv` | 7 | 7.25% |
| DE | Delaware | `data/states/de.csv` | 4 | 0% |
| FL | Florida | `data/states/fl.csv` | 4 | 6% |
| GA | Georgia | `data/states/ga.csv` | 3 | 4% |
| ID | Idaho | `data/states/id.csv` | 1 | 6% |
| IL | Illinois | `data/states/il.csv` | 6 | 6.25% |
| MT | Montana | `data/states/mt.csv` | 3 | 0% |
| NC | North Carolina | `data/states/nc.csv` | 5 | 4.75% |
| NH | New Hampshire | `data/states/nh.csv` | 3 | 0% |
| NM | New Mexico | `data/states/nm.csv` | 2 | GRT 4.875%+ |
| NV | Nevada | `data/states/nv.csv` | 6 | 6.85% |
| NY | New York | `data/states/ny.csv` | 7 | 4% |
| OH | Ohio | `data/states/oh.csv` | 3 | 5.75% |
| OR | Oregon | `data/states/or.csv` | 3 | 0% |
| TX | Texas | `data/states/tx.csv` | 5 | 6.25% |
| WA | Washington | `data/states/wa.csv` | 3 | 6.5% |
| WY | Wyoming | `data/states/wy.csv` | 3 | 4% |

## Quick usage with Playwright & Cypress

### Playwright (`examples/playwright-checkout.spec.ts`)

```ts
import { test, expect } from "@playwright/test";
import samples from "../data/us-address-samples.json";

const nhLeadingZero = samples.records.find(
  (r) => r.state === "NH" && r.zip.startsWith("0")
)!;

test("preserves leading-zero ZIP codes", async ({ page }) => {
  await page.goto("https://example.com/checkout");
  await page.getByLabel("Street address").fill(nhLeadingZero.street);
  await page.getByLabel("City").fill(nhLeadingZero.city);
  await page.getByLabel("State").selectOption(nhLeadingZero.state);
  await page.getByLabel("ZIP code").fill(nhLeadingZero.zip);
  await expect(page.getByLabel("ZIP code")).toHaveValue(/^0\d{4}$/);
});
```

### Cypress (`examples/cypress-checkout.cy.js`)

```js
cy.fixture("us-address-samples.json").then((dataset) => {
  const oregon = dataset.records.find((r) => r.state === "OR");
  cy.get('input[name="street"]').type(oregon.street);
  cy.get('input[name="city"]').type(oregon.city);
  cy.get('select[name="state"]').select(oregon.state);
  cy.get('input[name="zip"]').type(oregon.zip);
});
```

## Need interactive filtering or more records?

Use the full 760-address pool interactively (batch up to 10 addresses per click with matching NANP phone formats, state tax context, and instant CSV/JSON export, free and no signup) at **[https://stateaddress.com](https://stateaddress.com)**.

## Disclaimer & data sources

These samples are provided strictly for **software QA, form validation, checkout tax testing, and address-format education**. Do not use generated addresses for fraud, mail forwarding, billing misrepresentation, or E911 emergency service registration.

- Street addresses and coordinates: OpenStreetMap contributors (ODbL v1.0), batch-matched via the U.S. Census Bureau Geocoder (`Public_AR_Current`).
- Median income metadata: U.S. Census Bureau ACS 5-year estimates, Table B19013 (2024 release).
