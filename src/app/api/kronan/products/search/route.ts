
import { NextRequest, NextResponse } from "next/server";
import { getKronanClient } from "@/lib/kronan/client";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const page = Number(
    request.nextUrl.searchParams.get("page") ?? "1"
  );

  if (query.length < 2 || query.length > 64) {
    return NextResponse.json(
      { message: "Search must contain 2–64 characters" },
      { status: 400 }
    );
  }

  if (!Number.isInteger(page) || page < 1) {
    return NextResponse.json(
      { message: "Invalid page number" },
      { status: 400 }
    );
  }

  try {
    const client = getKronanClient();

    const { data, error, response } = await client.POST(
      "/api/v1/products/search/",
      {
        body: {
          query,
          page,
          pageSize: 24,
          withDetail: true,
          includePurchaseHistory: false,
        },
      }
    );

    if (!response.ok || error || !data) {
      return NextResponse.json(
        {
          message: "Krónan product search failed",
          status: response.status,
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to search Krónan products" },
      { status: 500 }
    );
  }
}
