import { describe, it, expect } from "vitest";
import { calculateQuote } from "./pricing";

describe("calculateQuote", () => {
  it("calculates annual pricing correctly", () => {
    const result = calculateQuote({
      basePricePerSeat: 20,
      seats: 100,
      term: "ANNUAL",
      addons: [],
      discount: 0,
    });

    // 20 × 100 × 12 = 24000
    // 15% annual discount => 20400

    expect(result.subtotal).toBe(20400);
    expect(result.total).toBe(20400);
  });

  it("calculates fixed addon correctly", () => {
    const result = calculateQuote({
      basePricePerSeat: 20,
      seats: 100,
      term: "MONTHLY",
      addons: [
        {
          name: "SSO",
          pricingModel: "FIXED",
          price: 200,
        },
      ],
      discount: 0,
    });

    // base = 20 × 100 × 1 = 2000
    // addon = 200
    // total = 2200

    expect(result.total).toBe(2200);
  });

  it("applies quote discount correctly", () => {
    const result = calculateQuote({
      basePricePerSeat: 10,
      seats: 100,
      term: "MONTHLY",
      addons: [],
      discount: 10,
    });

    // subtotal = 1000
    // 10% off = 900

    expect(result.total).toBe(900);
  });
});