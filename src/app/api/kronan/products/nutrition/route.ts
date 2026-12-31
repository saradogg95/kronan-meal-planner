
import { NextRequest, NextResponse } from "next/server";

import {
  getProductNutrition,
} from "@/lib/kronan/nutrition-cache";
import { getUpstreamErrorStatus } from "@/lib/kronan/upstream-errors";

export async function POST(
  request: NextRequest
) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const skus =
    typeof body === "object" &&
    body !== null &&
    "skus" in body
      ? body.skus
      : null;

  if (
    !Array.isArray(skus) ||
    skus.length === 0 ||
    skus.length > 100 ||
    !skus.every(
      (sku): sku is string =>
        typeof sku === "string" &&
        sku.trim().length > 0 &&
        sku.length <= 40
    )
  ) {
    return NextResponse.json(
      { message: "Provide 1–100 valid SKUs" },
      { status: 400 }
    );
  }

  try {
    const nutrition =
      await getProductNutrition(skus);

    return NextResponse.json(nutrition, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[Product nutrition]", error);
    const status = getUpstreamErrorStatus(error) === 429 ? 429 : 502;

    return NextResponse.json(
      { message: status === 429 ? "Too many requests" : "Unable to load nutrition" },
      { status }
    );
  }
}
