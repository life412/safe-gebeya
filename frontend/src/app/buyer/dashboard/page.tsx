import { auth } from "@/auth";
import { ShieldCheck, LogOut, Package, ChevronRight } from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import { redirect } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function getBuyerTransactions(accessToken?: string) {
  if (!accessToken) return [];
  try {
    const res = await fetch(`${API_URL}/buyer/transactions`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.transactions) ? data.transactions : [];
  } catch {
    return [];
  }
}

function getOrderStatusStyle(status: string) {
  switch (status) {
    case "DELIVERED":
      return { label: "Inspection Active", className: "bg-blue-50 text-[#0066FF] border-blue-100" };
    case "RELEASED":
      return { label: "Released", className: "bg-emerald-50 text-emerald-600 border-emerald-100" };
    case "FUNDS_SECURED":
      return { label: "Funds Locked", className: "bg-amber-50 text-amber-600 border-amber-100" };
    case "DISPUTED":
      return { label: "Disputed", className: "bg-red-50 text-red-600 border-red-100" };
    case "REFUNDED":
      return { label: "Refunded", className: "bg-slate-100 text-slate-600 border-slate-200" };
    default:
      return { label: status || "Pending", className: "bg-slate-50 text-slate-600 border-slate-200" };
  }
}

export default async function BuyerDashboard() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const orders = await getBuyerTransactions(session.accessToken);

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 flex items-center justify-between border-b border-slate-100">
          <Link href="/buyer/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-base text-slate-900 tracking-tight">Safe-gebeya</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/buyer/profile"
              className="text-xs text-slate-500 hover:text-[#0066FF] font-medium transition-colors"
            >
              {session?.user?.phone || "Buyer"}
            </Link>
            <Link
              href="/api/auth/signout"
              className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {/* Protection Banner */}
          <Link
            href="/buyer/protection"
            className="bg-[#EFF6FF] hover:bg-blue-50 border border-blue-100 rounded-2xl p-3 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white text-[#0066FF] flex items-center justify-center shrink-0 shadow-2xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-blue-900">Escrow Vault Active</h3>
                <p className="text-[11px] text-blue-700">
                  Protected with 24h auto-inspection release.
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-blue-400 shrink-0" />
          </Link>

          {/* Orders Section */}
          <div>
            <div className="flex items-center justify-between mb-2 px-0.5">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                My Orders & Escrows
              </h2>
              <Link
                href="/buyer/orders"
                className="text-xs text-[#0066FF] font-semibold hover:underline"
              >
                View all ({orders.length})
              </Link>
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-5 text-center text-xs text-slate-500">
                You have no escrow orders yet. Open a seller product or checkout link to buy safely.
              </div>
            ) : (
              <div className="space-y-2">
                {orders.slice(0, 6).map((order: any) => {
                  const statusStyle = getOrderStatusStyle(order.status);
                  return (
                    <Link
                      key={order.id}
                      href={`/buyer/tracking/${order.id}`}
                      className="bg-[#F8FAFC] hover:bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 text-[#0066FF] flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">
                            Escrow Order
                          </h4>
                          <p className="text-[11px] text-slate-400 font-mono">
                            #{String(order.id).slice(0, 8)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="text-sm font-bold text-slate-900">
                          {Number(order.total_amount).toLocaleString()} {order.currency || "ETB"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusStyle.className}`}
                        >
                          {statusStyle.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <BottomNav mode="buyer" />
      </main>
    </div>
  );
}
