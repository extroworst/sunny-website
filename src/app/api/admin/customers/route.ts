import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/server/adminAuth";
import { listCustomers, getCustomer, customerOrders } from "@/lib/server/ops";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { error } = await requireAdmin(request);
  if (error) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email") ?? "";
  if (email) {
    const customer = await getCustomer(decodeURIComponent(email));
    if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    const orders = await customerOrders(customer.email);
    return NextResponse.json({ customer, orders });
  }
  const customers = await listCustomers({ q: searchParams.get("q") ?? undefined });
  return NextResponse.json({ customers });
}