import { NextRequest, NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
  const occasionTag = request.nextUrl.searchParams.get("occasionTag");
  const occasionTagId = occasionTag ? Number(occasionTag) : null;

  if (!Number.isInteger(page) || page < 1 || query.length > 100 || (occasionTag && !Number.isInteger(occasionTagId))) {
    return NextResponse.json({ message: "Invalid recipe parameters" }, { status: 400 });
  }

  try {
    const client = getKronanClient();
    if (query || occasionTagId) {
      const { data, error, response } = await client.POST("/api/v1/recipes/search/", {
        body: {
          query,
          tags: [],
          ingredientTags: [],
          cuisineTags: [],
          occasionTags: occasionTagId ? [occasionTagId] : [],
          page,
          orderBy: "default",
        },
      });
      if (!response.ok || error || !data) {
        return NextResponse.json({ message: "Unable to load recipes" }, { status: response.ok ? 502 : response.status });
      }
      return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
    }

    const { data, error, response } = await client.GET("/api/v1/recipes/", {
      params: { query: { limit: 12, offset: (page - 1) * 12 } },
    });
    if (!response.ok || error || !data) {
      return NextResponse.json({ message: "Unable to load recipes" }, { status: response.ok ? 502 : response.status });
    }
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[Recipes]", error);
    return NextResponse.json({ message: "Unable to load recipes" }, { status: 500 });
  }
}
