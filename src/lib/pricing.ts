type Addon = {
  name: string;
  pricingModel: "FIXED" | "PER_SEAT" | "PERCENTAGE";
  price: number;
  seats?: number;
};

type PricingInput = {
  basePricePerSeat: number;
  seats: number;
  term: "MONTHLY" | "ANNUAL" | "TWO_YEAR";
  addons: Addon[];
  discount?: number;
};

type QuoteLineItem = {
  label: string;
  formula: string;
  amount: number;
};

export function calculateQuote(
  input: PricingInput
) {
  const months =
    input.term === "MONTHLY"
      ? 1
      : input.term === "ANNUAL"
      ? 12
      : 24;

  const termDiscount =
    input.term === "ANNUAL"
      ? 0.15
      : input.term === "TWO_YEAR"
      ? 0.25
      : 0;

  const lineItems: QuoteLineItem[] = [];

  // Base price
  const baseAmount =
    input.basePricePerSeat *
    input.seats *
    months;

  const discountedBase =
    baseAmount * (1 - termDiscount);

  lineItems.push({
    label: "Base Product",
    formula: `$${input.basePricePerSeat} × ${input.seats} seats × ${months} months`,
    amount: discountedBase,
  });

  let subtotal = discountedBase;

  // Addons
  for (const addon of input.addons) {
    let amount = 0;

    switch (addon.pricingModel) {
      case "FIXED":
        amount = addon.price * months;
        break;

      case "PER_SEAT":
        amount =
          addon.price *
          (addon.seats || input.seats) *
          months;
        break;

      case "PERCENTAGE":
        amount =
          discountedBase *
          (addon.price / 100);
        break;
    }

    subtotal += amount;

    lineItems.push({
      label: addon.name,
      formula: `${addon.pricingModel} pricing`,
      amount,
    });
  }

  let total = subtotal;

  if (input.discount) {
    const discountAmount =
      subtotal *
      (input.discount / 100);

    total -= discountAmount;

    lineItems.push({
      label: "Quote Discount",
      formula: `${input.discount}% off`,
      amount: -discountAmount,
    });
  }

  return {
    subtotal: Number(
      subtotal.toFixed(2)
    ),
    total: Number(
      total.toFixed(2)
    ),
    lineItems,
  };
}