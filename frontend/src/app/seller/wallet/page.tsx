"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, Building2, Clock, Check, Loader2 } from "lucide-react";
import BottomNav from "@/components/BottomNav";
import { apiClient } from "@/lib/api";

export default function SellerWalletPage() {
  const [balance, setBalance] = useState(0);
  const [pendingBalance, setPendingBalance] = useState(0);
  const [amount, setAmount] = useState("");
  const [bankLabel, setBankLabel] = useState("No verified bank linked");
  const [settlements, setSettlements] = useState<any[]>([]);
  const [loadingPage, setLoadingPage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const res = await apiClient.get("/seller/wallet");
        setBalance(Number(res.data?.wallet?.available_balance ?? 0));
        setPendingBalance(Number(res.data?.wallet?.pending_balance ?? 0));
        setSettlements(Array.isArray(res.data?.withdrawals) ? res.data.withdrawals : []);
        if (res.data?.kyc) {
          setBankLabel(`${res.data.kyc.bank_code} - ${res.data.kyc.bank_account_number}`);
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load wallet.");
      } finally {
        setLoadingPage(false);
      }
    };
    fetchWallet();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);
    if (!numericAmount || numericAmount <= 0) return;

    setLoading(true);
    setError("");

    try {
      const res = await apiClient.post("/seller/wallet/withdraw", {
        amount: numericAmount,
        payout_label: bankLabel,
      });
      setBalance(Number(res.data?.wallet?.available_balance ?? Math.max(0, balance - numericAmount)));
      if (res.data?.withdrawal) {
        setSettlements((prev) => [res.data.withdrawal, ...prev]);
      }
      setSuccess(true);
      setAmount("");
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || "Withdrawal failed.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-bold text-base text-slate-900 tracking-tight">Seller Wallet</span>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {/* Solid Blue Available Balance Card */}
          <div className="bg-[#0066FF] rounded-2xl p-5 text-white shadow-lg shadow-blue-500/20">
            <span className="text-[11px] font-bold tracking-wider uppercase opacity-85 block mb-1">
              AVAILABLE TO WITHDRAW
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight">
              {balance.toLocaleString()} ETB
            </h2>
            <p className="text-xs opacity-80 mt-2">
              Pending in Escrow: {pendingBalance.toLocaleString()} ETB
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-4">
              {error}
            </div>
          )}

          {/* Withdraw Funds Form */}
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-5 mb-6">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">
              Withdraw Funds
            </h3>

            <form onSubmit={handleWithdraw} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Amount (ETB)</label>
                <input
                  type="number"
                  min="1"
                  max={balance}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700">Payout Method</label>
                <div className="w-full bg-white border border-slate-200 rounded-xl py-3 px-4 text-xs text-slate-800">
                  {bankLabel}
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Estimated arrival: 1-2 business days</span>
              </div>

              <button
                type="submit"
                disabled={loading || balance <= 0}
                className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3.5 rounded-xl shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 text-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : success ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Withdrawal Initiated!</span>
                  </>
                ) : (
                  <>
                    <Building2 className="w-4 h-4" />
                    <span>Confirm Withdrawal</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Recent Settlements */}
          <div>
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Recent Settlements
              </h3>
            </div>

            {settlements.length === 0 ? (
              <p className="text-xs text-slate-400 px-1">No withdrawals recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {settlements.map((item: any) => (
                  <div
                    key={item.id}
                    className="bg-[#F8FAFC] border border-slate-100 rounded-xl p-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">
                          {new Date(item.created_at).toLocaleDateString()}
                        </p>
                        <p className="text-[10px] text-slate-400">{item.payout_label}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {Number(item.amount).toLocaleString()} ETB
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Navigation */}
        <BottomNav mode="seller" />
      </main>
    </div>
  );
}
