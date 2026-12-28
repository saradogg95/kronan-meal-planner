
import { NextRequest, NextResponse } from "next/server";
import { getKronanClient } from "@/lib/kronan/client";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  const { slug } = await params;

  const page = Number(
    request.nextUrl.searchParams.get("page") ?? "1"
  );

  if (!slug || !Number.isInteger(page) || page < 1) {
    return NextResponse.json(
      { message: "Invalid tag or page number" },
      { status: 400 }
    );
  }

  try {
    const client = getKronanClient();

    const { data, error, response } = await client.GET(
      "/api/v1/products/by-tag/{slug}/",
      {
        params: {
          path: { slug },
          query: { page },
        },
      }
    );

    if (!response.ok || error || !data) {
      return NextResponse.json(
        { message: "Unable to load products by tag" },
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
      { message: "Unable to connect to Krónan" },
      { status: 500 }
    );
  }
}
