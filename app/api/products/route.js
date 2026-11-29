import { NextResponse } from "next/server";
import { getProducts } from "@/lib/api";

// The shop's browser asks here for the next page / a search; this asks the
// shop's Invento app from the server (so the store key never reaches the
// browser).
export async function GET(req) {
  const query = Object.fromEntries(new URL(req.url).searchParams);
  const data = await getProducts(query);
  return NextResponse.json(data, { status: data.error ? 502 : 200, headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=60" } });
}
