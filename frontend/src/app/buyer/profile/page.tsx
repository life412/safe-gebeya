import { auth } from "@/auth";
import { User, Phone, ShieldCheck, LogOut, Receipt } from "lucide-react";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";
import { redirect } from "next/navigation";

export default async function BuyerProfilePage() {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
            <User className="w-4 h-4" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Buyer Profile</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div className="bg-gradient-to-br from-[#F8FAFC] to-[#F1F5F9] border border-slate-100 rounded-2xl p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#0066FF] text-white font-bold text-lg flex items-center justify-center shrink-0">
              {session.user?.phone ? session.user.phone.slice(-2) : "B"}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Safe-gebeya Buyer</h2>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-[#0066FF]" />
                <span>{session.user?.phone || "Authenticated User"}</span>
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full mt-2">
                <ShieldCheck className="w-3 h-3" /> Role: {session.user?.role || "BUYER"}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/buyer/orders"
              className="bg-[#F8FAFC] hover:bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                <Receipt className="w-5 h-5 text-[#0066FF]" />
                <span className="text-sm font-semibold text-slate-800">My Escrow Orders</span>
              </div>
              <span className="text-xs text-slate-400">View →</span>
            </Link>

            <Link
              href="/buyer/protection"
              className="bg-[#F8FAFC] hover:bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between transition-colors"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0066FF]" />
                <span className="text-sm font-semibold text-slate-800">Escrow Protection Guide</span>
              </div>
              <span className="text-xs text-slate-400">View →</span>
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/api/auth/signout"
              className="w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition-colors text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </Link>
          </div>
        </div>

        <BottomNav mode="buyer" />
      </main>
    </div>
  );
}
