import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { tierFeatureSchema } from "@/validations/tierFeature";
import { treeifyError } from "zod";

export async function GET() {
  const tierFeatures = await prisma.tierFeature.findMany({
    include: {
      tier: true,
      feature: true,
    },
  });

  return NextResponse.json(tierFeatures);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // 1. Validate input
    const result = tierFeatureSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const tierFeature = await prisma.tierFeature.create({
      data: {
        tierId: result.data.tierId,
        featureId: result.data.featureId,
        availability: result.data.availability,
        pricingModel: result.data.pricingModel || null,
        price: result.data.price ?? null,
      },
      include: {
        tier: true,
        feature: true,
      },
    });

    return NextResponse.json(tierFeature, {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}