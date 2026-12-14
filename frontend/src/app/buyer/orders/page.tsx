import { auth } from "@/auth";
import { ArrowLeft, Package, ShieldCheck, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import { redirect } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function getBuyerOrders(accessToken?: string) {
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

function getStatusMeta(status: string) {
  switch (status) {
    case "DELIVERED":
      return {
        label: "Inspection Active",
        className: "bg-blue-50 text-[#0066FF] border-blue-100",
        Icon: Clock,
      };
    case "RELEASED":
      return {
        label: "Released",
        className: "bg-emerald-50 text-emerald-600 border-emerald-100",
        Icon: CheckCircle2,
      };
    case "FUNDS_SECURED":
      return {
        label: "Funds Locked",
        className: "bg-amber-50 text-amber-600 border-amber-100",
        Icon: ShieldCheck,
      };
    case "DISPUTED":
      return {
        label: "Disputed",
        className: "bg-red-50 text-red-600 border-red-100",
        Icon: AlertTriangle,
      };
    default:
      return {
        label: status || "Pending",
        className: "bg-slate-50 text-slate-600 border-slate-200",
        Icon: Package,
      };
  }
}

export default async function BuyerOrdersPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const orders = await getBuyerOrders(session.accessToken);

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/buyer/dashboard"
              className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <h1 className="text-lg font-bold text-slate-900">All Orders</h1>
          </div>
          <span className="text-xs font-semibold text-[#0066FF] bg-blue-50 px-2.5 py-1 rounded-full">
            {orders.length} orders
          </span>
        </header>

        {/* Scrollable list inside fixed-height frame */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
          {orders.length === 0 ? (
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-8 text-center">
              <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-700">No orders yet</p>
              <p className="text-xs text-slate-400 mt-1">
                When you pay through a Safe-gebeya link, your orders will appear here.
              </p>
            </div>
          ) : (
            orders.map((order: any) => {
              const meta = getStatusMeta(order.status);
              const StatusIcon = meta.Icon;
              return (
                <Link
                  key={order.id}
                  href={`/buyer/tracking/${order.id}`}
                  className="bg-[#F8FAFC] hover:bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white border border-slate-100 text-[#0066FF] flex items-center justify-center shrink-0">
                      <StatusIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">Escrow Order</h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        #{String(order.id).slice(0, 8)} •{" "}
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="text-sm font-bold text-slate-900">
                      {Number(order.total_amount).toLocaleString()} {order.currency || "ETB"}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.className}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                </Link>
              );
            })
          )}
        </div>

        <BottomNav mode="buyer" />
      </main>
    </div>
  );
}
