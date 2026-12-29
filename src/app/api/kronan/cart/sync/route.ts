import { NextRequest, NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";

interface CartSyncItem {
  sku: string;
  quantity: number;
}

function isCartSyncItem(value: unknown): value is CartSyncItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.sku === "string" &&
    item.sku.length > 0 &&
    item.sku.length <= 40 &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= 500
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid cart payload" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !Array.isArray((body as Record<string, unknown>).items)) {
    return NextResponse.json({ message: "Cart items are required" }, { status: 400 });
  }

  const rawItems = (body as { items: unknown[] }).items;
  if (rawItems.length > 100 || !rawItems.every(isCartSyncItem)) {
    return NextResponse.json({ message: "Invalid cart items" }, { status: 400 });
  }

  const items = rawItems as CartSyncItem[];
  const skus = new Set<string>();
  if (items.some((item) => skus.has(item.sku) || !skus.add(item.sku))) {
    return NextResponse.json({ message: "Duplicate cart SKUs are not allowed" }, { status: 400 });
  }

  try {
    const client = getKronanClient();
    const { data, error, response } = await client.POST("/api/v1/checkout/lines/", {
      body: {
        lines: items,
        replace: true,
      },
    });

    if (!response.ok || error || !data) {
      return NextResponse.json(
        { message: "Unable to update the Krónan cart", status: response.status },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json({
      lineCount: data.lines.length,
      total: data.total,
    });
  } catch (error) {
    console.error("[Cart sync]", error);
    return NextResponse.json({ message: "Unable to update the Krónan cart" }, { status: 500 });
  }
}
