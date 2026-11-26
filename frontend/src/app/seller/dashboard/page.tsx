import { auth } from "@/auth";
import { Bell, Plus, Package } from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import { redirect } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function getSellerDashboardData(accessToken?: string) {
  if (!accessToken) {
    return { availableBalance: 0, pendingBalance: 0, transactions: [] };
  }

  const headers = { Authorization: `Bearer ${accessToken}` };

  try {
    const [profileRes, txRes] = await Promise.all([
      fetch(`${API_URL}/profile`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/seller/transactions`, { headers, cache: "no-store" }),
    ]);

    const profileData = profileRes.ok ? await profileRes.json() : null;
    const txData = txRes.ok ? await txRes.json() : null;

    return {
      availableBalance: Number(profileData?.user?.wallet?.available_balance ?? 0),
      pendingBalance: Number(profileData?.user?.wallet?.pending_balance ?? 0),
      transactions: Array.isArray(txData?.transactions) ? txData.transactions : [],
    };
  } catch {
    return { availableBalance: 0, pendingBalance: 0, transactions: [] };
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "RELEASED":
      return { label: "Released", className: "bg-emerald-50 text-emerald-600 border-emerald-100" };
    case "DELIVERED":
      return { label: "Delivered", className: "bg-blue-50 text-[#0066FF] border-blue-100" };
    case "FUNDS_SECURED":
      return { label: "Locked", className: "bg-amber-50 text-amber-600 border-amber-100" };
    case "DISPUTED":
      return { label: "Disputed", className: "bg-red-50 text-red-600 border-red-100" };
    case "REFUNDED":
      return { label: "Refunded", className: "bg-slate-100 text-slate-600 border-slate-200" };
    default:
      return { label: status || "Pending", className: "bg-slate-50 text-slate-600 border-slate-200" };
  }
}

export default async function SellerDashboard() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  const { availableBalance, pendingBalance, transactions } = await getSellerDashboardData(
    session.accessToken
  );

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <Link
              href="/seller/kyc"
              className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white font-semibold flex items-center justify-center text-xs shadow-sm ring-2 ring-blue-100"
            >
              {session?.user?.phone ? session.user.phone.slice(-2) : "S"}
            </Link>
            <div>
              <h1 className="text-sm font-bold text-slate-900 leading-tight">Good morning, Seller</h1>
              <p className="text-[11px] text-slate-400">
                {session?.user?.phone || "Verified Safe-gebeya Merchant"}
              </p>
            </div>
          </div>

          <Link
            href="/seller/kyc"
            className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-100 flex items-center justify-center text-slate-600 transition-colors"
            title="KYC Verification"
          >
            <Bell className="w-4 h-4 text-blue-600" />
          </Link>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {/* Total Earnings Card */}
          <div className="bg-gradient-to-br from-[#F8FAFC] to-[#F1F5F9] border border-slate-100 rounded-2xl p-4 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
              AVAILABLE BALANCE
            </span>
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {availableBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}{" "}
                <span className="text-xs font-semibold text-slate-500">ETB</span>
              </h2>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-slate-200/60 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">Pending Escrow Funds</span>
              <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
                {pendingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} ETB
              </span>
            </div>
          </div>

          {/* Active Transactions Section */}
          <div id="orders">
            <div className="flex items-center justify-between mb-2 px-0.5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Recent Transactions
              </h3>
              <Link
                href="/seller/wallet"
                className="text-xs text-[#0066FF] font-semibold hover:underline"
              >
                Wallet
              </Link>
            </div>

            {transactions.length === 0 ? (
              <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-5 text-center text-xs text-slate-500">
                No escrow transactions yet. Create a listing or payment link to get started.
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx: any) => {
                  const badge = getStatusBadge(tx.status);
                  return (
                    <Link
                      key={tx.id}
                      href={`/seller/orders/${tx.id}`}
                      className="bg-[#F8FAFC] hover:bg-slate-50 border border-slate-100 rounded-2xl p-3 flex items-center justify-between transition-all active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 text-[#0066FF] flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 leading-snug">
                            Escrow Order
                          </h4>
                          <p className="text-[11px] text-slate-400 font-mono">
                            #{String(tx.id).slice(0, 8)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end gap-1">
                        <span className="text-sm font-bold text-slate-900">
                          {Number(tx.total_amount).toLocaleString()} {tx.currency || "ETB"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Action Button: + New Listing */}
        <div className="shrink-0 px-4 py-2 border-t border-slate-100 bg-white">
          <Link
            href="/seller/products/new"
            className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-2.5 rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Listing</span>
          </Link>
        </div>

        {/* Bottom Navigation */}
        <BottomNav mode="seller" />
      </main>
    </div>
  );
}
