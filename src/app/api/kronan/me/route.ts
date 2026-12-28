
import { NextResponse } from "next/server";
import { getKronanClient } from "@/lib/kronan/client";

export async function GET() {
  try {
    const client = getKronanClient();

    const { data, error, response } = await client.GET(
      "/api/v1/me/"
    );

    if (!response.ok || error || !data) {
      return NextResponse.json(
        {
          success: false,
          message: "Krónan API request failed",
          status: response.status,
        },
        { status: response.ok ? 502 : response.status }
      );
    }

    return NextResponse.json({
      success: true,
      data,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to Krónan",
      },
      { status: 500 }
    );
  }
}
