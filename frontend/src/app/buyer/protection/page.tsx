"use client";

import { useState } from "react";
import { ShieldCheck, Lock, Clock, Scale, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";

export default function BuyerProtectionPage() {
  const router = useRouter();
  const [itemCode, setItemCode] = useState("");

  const handleGoToCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = itemCode.trim();
    if (!cleaned) return;
    router.push(`/checkout/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Escrow Protection</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-4">
            <h2 className="text-sm font-bold text-blue-900 mb-1">
              How Safe-gebeya Protects Your Money
            </h2>
            <p className="text-xs text-blue-700 leading-relaxed">
              Your payment stays in our central escrow vault until you receive and inspect your item.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">1. Funds Locked Safely</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Sellers never receive cash upfront—they only see that funds are secured.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">2. 24-Hour Inspection Window</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Once delivered, you have 24 hours to confirm receipt or freeze the timer.
                </p>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">3. Fair Dispute Arbitration</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  If an item is damaged or wrong, freeze the order and our mediators step in.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleGoToCheckout}
            className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 space-y-2.5"
          >
            <label className="text-xs font-bold text-slate-900 block">
              Have a Seller Item Code?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={itemCode}
                onChange={(e) => setItemCode(e.target.value)}
                placeholder="Enter code (e.g. A1B2C3)"
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
              />
              <button
                type="submit"
                className="bg-[#0066FF] hover:bg-[#0052cc] text-white px-4 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Pay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        <BottomNav mode="buyer" />
      </main>
    </div>
  );
}
