import { NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";

export async function GET() {
  try {
    const client = getKronanClient();
    const { data, error, response } = await client.GET(
      "/api/v1/categories/"
    );

    if (!response.ok || error || !data) {
      return NextResponse.json(
        { message: "Unable to load Krónan categories" },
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
