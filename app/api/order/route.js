import { NextResponse } from "next/server";
import { sendOrder } from "@/lib/api";

// The checkout posts here; this forwards the order to the shop's Invento app
// from the server (so the browser never needs to reach the app directly).
// Only product ids and quantities are sent - Invento sets the prices.
export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const c = body?.customer || {};
  const payload = {
    website: body?.website || "",
    customer: { name: String(c.name || ""), phone: String(c.phone || ""), address: String(c.address || ""), notes: String(c.notes || "") },
    items: (Array.isArray(body?.items) ? body.items : []).slice(0, 50).map((i) => ({ productId: String(i.productId || ""), quantity: Number(i.quantity) || 0 })),
  };
  try {
    const r = await sendOrder(payload);
    if (!r.ok) return NextResponse.json({ error: r.body?.error || "Something went wrong. Please try again." }, { status: r.status >= 500 ? 502 : r.status });
    return NextResponse.json(r.body, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 502 });
  }
}
