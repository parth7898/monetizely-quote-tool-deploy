import { prisma } from "@/lib/prisma";
import { productSchema } from "@/validations/product";
import { NextResponse } from "next/server";
import { treeifyError } from "zod";


export async function GET() {
  const products = await prisma.product.findMany();

  return NextResponse.json(products);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const result = productSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          message: "Validation failed",
          errors: treeifyError(result.error),
        },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: result.data,
    });

    return NextResponse.json(product, {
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