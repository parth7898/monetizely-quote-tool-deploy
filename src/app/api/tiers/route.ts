import { prisma } from "@/lib/prisma";
import { tierSchema } from "@/validations/tier";
import { NextResponse } from "next/server";
import { treeifyError } from "zod"

export async function GET() {
  const tiers = await prisma.tier.findMany({
    include: {
      product: true,
    },
  });

  return NextResponse.json(tiers);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const result = tierSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const tier = await prisma.tier.create({
      data: result.data,
      include: {
        product: true,
      },
    });

    return NextResponse.json(tier, {
      status: 201,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Internal Server Error",
      },
      { status: 500 }
    );
  }
}