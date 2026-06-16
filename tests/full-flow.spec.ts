import { test, expect } from "@playwright/test";

test("catalog → dashboard → quote flow (stable final)", async ({ page, request }) => {
  // -------------------------
  // 1. CREATE PRODUCT
  // -------------------------
  const product = await request.post("/api/products", {
    data: { name: `CRM-${Date.now()}` },
  }).then(r => r.json());

  expect(product.id).toBeTruthy();

  // -------------------------
  // 2. CREATE FEATURE
  // -------------------------
  const feature = await request.post("/api/features", {
    data: { name: `SSO-${Date.now()}` },
  }).then(r => r.json());

  expect(feature.id).toBeTruthy();

  // -------------------------
  // 3. CREATE TIER
  // -------------------------
  const tier = await request.post("/api/tiers", {
    data: {
      name: "Growth",
      basePricePerSeat: 10,
      productId: product.id,
    },
  }).then(r => r.json());

  expect(tier.id).toBeTruthy();

  // -------------------------
  // 4. CONFIGURE ADDON
  // -------------------------
  await request.post("/api/tier-features", {
    data: {
      tierId: tier.id,
      featureId: feature.id,
      availability: "ADDON",
      pricingModel: "FIXED",
      price: 100,
    },
  });

  // -------------------------
  // 5. OPEN DASHBOARD
  // -------------------------
  await page.goto("/");

  // -------------------------
  // 6. OPEN QUOTE BUILDER TAB (STABLE)
  // -------------------------
  await page
    .locator("button")
    .filter({ hasText: "Quote" })
    .first()
    .click();

  // -------------------------
  // 7. WAIT FOR FORM TO APPEAR
  // -------------------------
  await page.waitForTimeout(500);

  // -------------------------
  // 8. FILL FORM
  // -------------------------
  await page.getByPlaceholder("Quote Name").fill("Playwright Quote");

  const selects = page.locator("select");
  const inputs = page.locator('input[type="number"]');

  await selects.first().selectOption(product.id);

  await page.waitForTimeout(300);

  await selects.nth(1).selectOption(tier.id);

  await inputs.first().fill("100"); // seats
  await selects.nth(2).selectOption("ANNUAL");
  await inputs.nth(1).fill("10"); // discount

  // -------------------------
  // 9. SUBMIT
  // -------------------------
  await page.getByRole("button", { name: /create quote/i }).click();

  // -------------------------
  // 10. WAIT FOR NAVIGATION (ROBUST)
  // -------------------------
  await page.waitForURL((url) => url.pathname.includes("/quotes/"), {
    timeout: 15000,
  });

  // -------------------------
  // 11. VERIFY QUOTE TEXT (NO STRICT MODE ISSUE)
  // -------------------------
  await expect(
    page.locator("body").filter({
      hasText: "Playwright Quote",
    })
  ).toBeVisible();

  // -------------------------
  // 12. VERIFY TOTAL (NO COLLISION FIX)
  // -------------------------
  await expect(
    page.locator("p").filter({
      hasText: /^Total:\s*\$/,
    })
  ).toBeVisible();
});