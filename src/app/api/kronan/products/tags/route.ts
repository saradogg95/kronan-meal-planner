
import { NextResponse } from "next/server";
import { getKronanClient } from "@/lib/kronan/client";

export async function GET() {
  try {
    const client = getKronanClient();

    const { data, error, response } = await client.GET(
      "/api/v1/products/tags/"
    );

    if (!response.ok || error || !data) {
      return NextResponse.json(
        { message: "Unable to load product tags" },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to Krónan" },
      { status: 500 }
    );
  }
}
