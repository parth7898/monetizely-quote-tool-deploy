import { prisma } from "@/lib/prisma";
import { featureSchema } from "@/validations/feature";
import { NextResponse } from "next/server";
import { treeifyError } from "zod"

export async function GET() {
  const features = await prisma.feature.findMany();

  return NextResponse.json(features);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const result = featureSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const feature = await prisma.feature.create({
      data: result.data,
    });

    return NextResponse.json(feature, {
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