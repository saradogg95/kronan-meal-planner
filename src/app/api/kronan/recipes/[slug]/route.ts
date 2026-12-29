import { NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";

interface RouteContext { params: Promise<{ slug: string }> }

export async function GET(_: Request, { params }: RouteContext) {
  const { slug } = await params;
  if (!slug || slug.length > 200) {
    return NextResponse.json({ message: "Invalid recipe slug" }, { status: 400 });
  }

  try {
    const { data, error, response } = await getKronanClient().GET("/api/v1/recipes/{slug}/", {
      params: { path: { slug } },
    });
    if (!response.ok || error || !data) {
      return NextResponse.json({ message: "Unable to load recipe" }, { status: response.ok ? 502 : response.status });
    }
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[Recipe detail]", error);
    return NextResponse.json({ message: "Unable to load recipe" }, { status: 500 });
  }
}
