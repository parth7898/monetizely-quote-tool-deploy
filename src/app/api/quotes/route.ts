import { prisma } from "@/lib/prisma";
import { calculateQuote } from "@/lib/pricing";
import { quoteSchema } from "@/validations/quote";
import { NextResponse } from "next/server";
import { treeifyError } from "zod";

export async function GET() {
  const quotes = await prisma.quote.findMany({
    include: {
      product: true,
      tier: true,
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json(quotes);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const result = quoteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          errors: treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const data = result.data;

    // Fetch tier
    const tier = await prisma.tier.findUnique({
      where: {
        id: data.tierId,
      },
    });

    if (!tier) {
      return NextResponse.json(
        {
          error: "Tier not found",
        },
        { status: 404 }
      );
    }

    // Fetch selected add-ons
    const addonConfigs =
      await prisma.tierFeature.findMany({
        where: {
          id: {
            in: data.addons.map(
              (a) => a.tierFeatureId
            ),
          },
        },
        include: {
          feature: true,
        },
      });

    // Convert to pricing input
    const addons = addonConfigs.map(
      (addon) => ({
        name: addon.feature.name,
        pricingModel:
          addon.pricingModel as
            | "FIXED"
            | "PER_SEAT"
            | "PERCENTAGE",
        price: addon.price || 0,
      })
    );

    // Calculate pricing
    const pricing = calculateQuote({
      basePricePerSeat:
        tier.basePricePerSeat,
      seats: data.seats,
      term: data.term,
      discount: data.discount,
      addons,
    });

    // Save quote
    const quote =
      await prisma.quote.create({
        data: {
          name: data.name,
          productId: data.productId,
          tierId: data.tierId,
          seats: data.seats,
          term: data.term,
          discount: data.discount,
          subtotal:
            pricing.subtotal,
          total: pricing.total,

          items: {
            create:
              pricing.lineItems.map(
                (item) => ({
                  label:
                    item.label,
                  formula:
                    item.formula,
                  amount:
                    item.amount,
                })
              ),
          },
        },
        include: {
          product: true,
          tier: true,
          items: true,
        },
      });

    return NextResponse.json(
      {
        success: true,
        quoteId: quote.id,
        quote,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Internal Server Error",
      },
      {
        status: 500,
      }
    );
  }
}