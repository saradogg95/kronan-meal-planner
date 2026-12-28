
import "server-only";
import createClient from "openapi-fetch";
import type { paths } from "@/types/kronan";

export function getKronanClient() {
  const token = process.env.KRONAN_ACCESS_TOKEN;
  const baseUrl = process.env.KRONAN_API_URL;

  if (!token) {
    throw new Error("KRONAN_ACCESS_TOKEN is missing");
  }

  if (!baseUrl) {
    throw new Error("KRONAN_API_URL is missing");
  }

  return createClient<paths>({
    baseUrl,
    headers: {
      Authorization: `AccessToken ${token}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
}
