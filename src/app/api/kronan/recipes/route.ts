import { NextRequest, NextResponse } from "next/server";

import { getKronanClient } from "@/lib/kronan/client";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
  const occasionTag = request.nextUrl.searchParams.get("occasionTag");
  const occasionTagId = occasionTag ? Number(occasionTag) : null;
  const requestedOrderBy = request.nextUrl.searchParams.get("orderBy") ?? "default";
  const validOrderBy = ["default", "top", "cooking_time"] as const;

  if (!Number.isInteger(page) || page < 1 || query.length > 100 || !validOrderBy.includes(requestedOrderBy as typeof validOrderBy[number]) || (occasionTag && !Number.isInteger(occasionTagId))) {
    return NextResponse.json({ message: "Invalid recipe parameters" }, { status: 400 });
  }
  const orderBy = requestedOrderBy as typeof validOrderBy[number];

  try {
    const client = getKronanClient();
    if (query || occasionTagId || orderBy !== "default") {
      const { data, error, response } = await client.POST("/api/v1/recipes/search/", {
        body: {
          query,
          tags: [],
          ingredientTags: [],
          cuisineTags: [],
          occasionTags: occasionTagId ? [occasionTagId] : [],
          page,
          orderBy,
        },
      });
      if (!response.ok || error || !data) {
        if (response.status === 429) {
          return NextResponse.json({ message: "Too many requests" }, { status: 429 });
        }
        return NextResponse.json({ message: "Unable to load recipes" }, { status: response.ok ? 502 : response.status });
      }
      return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
    }

    const { data, error, response } = await client.GET("/api/v1/recipes/", {
      params: { query: { limit: 12, offset: (page - 1) * 12 } },
    });
    if (!response.ok || error || !data) {
      if (response.status === 429) {
        return NextResponse.json({ message: "Too many requests" }, { status: 429 });
      }
      return NextResponse.json({ message: "Unable to load recipes" }, { status: response.ok ? 502 : response.status });
    }
    return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[Recipes]", error);
    return NextResponse.json({ message: "Unable to load recipes" }, { status: 500 });
  }
}
