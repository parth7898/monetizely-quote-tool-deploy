import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  req: Request,
  { params }: Props
) {
  const { id } = await params;

  const addons = await prisma.tierFeature.findMany({
    where: {
      tierId: id,
      availability: "ADDON",
    },
    include: {
      feature: true,
    },
  });

  return NextResponse.json(addons);
}