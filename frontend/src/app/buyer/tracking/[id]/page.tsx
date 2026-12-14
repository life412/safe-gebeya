"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Clock,
  AlertTriangle,
  CheckCircle2,
  MoreVertical,
  Lock,
  Loader2,
  Package,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { apiClient } from "@/lib/api";

export default function BuyerTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const txId = params?.id as string;

  const [tx, setTx] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [dispute, setDispute] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [isFreezeModalOpen, setIsFreezeModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [freezeReason, setFreezeReason] = useState("");
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    if (!txId) return;
    const fetchOrder = async () => {
      try {
        const res = await apiClient.get(`/escrow/${txId}`);
        setTx(res.data.transaction);
        setProduct(res.data.product || null);
        setDispute(res.data.dispute || null);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load transaction.");
      } finally {
        setLoadingPage(false);
      }
    };
    fetchOrder();
  }, [txId]);

  useEffect(() => {
    if (!tx?.auto_release_date) return;

    const computeTimeLeft = (referenceMs: number) => {
      const diff = Math.max(0, new Date(tx.auto_release_date).getTime() - referenceMs);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    if (tx?.status === "DISPUTED") {
      const frozenAt = tx?.updated_at ? new Date(tx.updated_at).getTime() : Date.now();
      computeTimeLeft(frozenAt);
      return;
    }

    if (tx?.status !== "DELIVERED") return;

    computeTimeLeft(Date.now());
    const interval = setInterval(() => computeTimeLeft(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [tx?.auto_release_date, tx?.status, tx?.updated_at]);

  const handleReleaseFunds = async () => {
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post(`/escrow/${txId}/confirm`);
      setTx((prev: any) => ({ ...prev, status: "RELEASED" }));
      setIsConfirmModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to confirm receipt.");
      setIsConfirmModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleFreezeTransaction = async () => {
    if (!freezeReason.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post(`/escrow/${txId}/dispute`, {
        reason: freezeReason,
        dispute_evidence_url: evidenceUrl || "https://safe-gebeya.local/buyer-dispute",
      });
      setTx((prev: any) => ({ ...prev, status: "DISPUTED", updated_at: new Date().toISOString() }));
      setDispute({ reason: freezeReason, status: "OPEN" });
      setIsFreezeModalOpen(false);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to open dispute.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  const isFrozen = tx?.status === "DISPUTED";
  const isReleased = tx?.status === "RELEASED";

  if (isReleased) {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex justify-center sm:p-4 font-sans">
        <main className="w-full max-w-md bg-white h-full sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 overflow-hidden">
          <div className="pt-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto mb-5 shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">
              Funds Released Successfully!
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              The escrow transaction is now complete. The funds have been safely released to the seller. Thank you for using Safe-gebeya!
            </p>
          </div>

          <div className="pb-2">
            <Link
              href="/buyer/dashboard"
              className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center transition-all active:scale-[0.98]"
            >
              <span>Back to dashboard</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">Order Status</h1>
          </div>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
            aria-label="Order options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-6 top-14 z-30 w-44 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 text-xs">
              <Link
                href="/buyer/orders"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium"
              >
                All Orders
              </Link>
              <Link
                href="/buyer/protection"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium"
              >
                Escrow Protection
              </Link>
              <Link
                href="/buyer/profile"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-slate-700 hover:bg-slate-50 font-medium"
              >
                Buyer Profile
              </Link>
            </div>
          )}
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3">
              {error}
            </div>
          )}

          {/* Live Auto-Release Timer Card */}
          <div
            className={`border rounded-2xl p-4 text-center transition-colors ${
              isFrozen ? "bg-red-50/70 border-red-200" : "bg-blue-50/50 border-blue-100"
            }`}
          >
            <div className="flex items-center justify-center gap-1.5 mb-1.5">
              <Clock className={`w-4 h-4 ${isFrozen ? "text-red-500" : "text-[#0066FF]"}`} />
              <span
                className={`text-[11px] font-bold tracking-wider uppercase ${
                  isFrozen ? "text-red-600" : "text-[#0066FF]"
                }`}
              >
                {isFrozen
                  ? "TIMER FROZEN (UNDER REVIEW)"
                  : tx?.status === "DELIVERED"
                  ? "LIVE AUTO-RELEASE TIMER"
                  : `STATUS: ${tx?.status || "PENDING"}`}
              </span>
            </div>

            <h2 className="text-2xl font-mono font-extrabold text-slate-900 tracking-wider mb-1.5">
              {String(timeLeft.days).padStart(2, "0")} d : {String(timeLeft.hours).padStart(2, "0")} h :{" "}
              {String(timeLeft.minutes).padStart(2, "0")} m
            </h2>

            <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed">
              {isFrozen
                ? "The timer has been halted. Safe-gebeya dispute mediators are reviewing this transaction."
                : tx?.status === "DELIVERED"
                ? "Funds will be automatically released to the seller once the timer expires unless an issue is reported."
                : "Your funds are secured. The 24h inspection countdown starts once the seller marks the item as delivered."}
            </p>
          </div>

          {/* Product & Order Details Card */}
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-[#0066FF]">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {product?.name || "Escrow Item"}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    #{String(tx?.id || "").slice(0, 8)}
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-[#0066FF]">
                {Number(tx?.total_amount || 0).toLocaleString()} {tx?.currency || "ETB"}
              </span>
            </div>
          </div>

          {/* Dispute Reason & Next Steps (when DISPUTED) */}
          {isFrozen && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-red-700 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Reported Issue</span>
              </div>
              <p className="text-xs text-slate-800 bg-white border border-red-100 rounded-xl p-3">
                &ldquo;{dispute?.reason || "Dispute submitted for review."}&rdquo;
              </p>
              <p className="text-[11px] text-red-700 leading-relaxed">
                <strong>Next step:</strong> An Admin mediator will review both sides&apos; evidence and resolve the escrow (Refund Buyer, Split 50/50, or Release to Seller).
              </p>
            </div>
          )}

          {/* Action Buttons (only active when DELIVERED) */}
          {tx?.status === "DELIVERED" && (
            <div className="space-y-2.5">
              <button
                onClick={() => setIsConfirmModalOpen(true)}
                className="w-full bg-[#10B981] hover:bg-[#059669] text-white font-semibold py-3.5 rounded-2xl shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <CheckCircle2 className="w-5 h-5" />
                <span>Release Funds</span>
              </button>

              <button
                onClick={() => setIsFreezeModalOpen(true)}
                className="w-full bg-[#EF4444] hover:bg-[#dc2626] text-white font-semibold py-3.5 rounded-2xl shadow-md shadow-red-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <AlertTriangle className="w-5 h-5" />
                <span>Freeze / Report Issue</span>
              </button>
            </div>
          )}

          {/* Security footnote */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
            <Lock className="w-3.5 h-3.5 text-[#0066FF]" />
            <span>Your funds are held securely in escrow until you confirm receipt.</span>
          </div>
        </div>

        <BottomNav mode="buyer" />

        {/* --- MODAL 1: Freeze Transaction (Dispute) --- */}
        {isFreezeModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#EF4444] flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 text-center mb-1">
                Freeze Transaction
              </h3>
              <p className="text-xs text-slate-500 text-center mb-4 leading-relaxed">
                Is there an issue with your delivery? Freeze the timer to stop the funds from releasing to seller.
              </p>

              <div className="mb-4">
                <label className="text-[11px] font-bold text-slate-700 block mb-1.5">
                  Describe the issue
                </label>
                <textarea
                  rows={3}
                  value={freezeReason}
                  onChange={(e) => setFreezeReason(e.target.value)}
                  placeholder="e.g. Item is damaged, wrong product received..."
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="mb-5">
                <input
                  type="file"
                  accept="image/*"
                  className="text-xs text-slate-500"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const formData = new FormData();
                    formData.append("file", file);
                    const res = await apiClient.post("/upload", formData);
                    const baseOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api").replace(/\/api$/, "");
                    setEvidenceUrl(`${baseOrigin}${res.data.url}`);
                  }}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsFreezeModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleFreezeTransaction}
                  disabled={submitting || !freezeReason.trim()}
                  className="flex-1 bg-[#EF4444] hover:bg-[#dc2626] text-white font-semibold py-3 rounded-xl text-xs transition-colors disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Freeze & Alert Seller"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- MODAL 2: Release Confirmation --- */}
        {isConfirmModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-slate-900 text-center mb-1">
                Release Funds to Seller?
              </h3>
              <p className="text-xs text-slate-500 text-center mb-6 leading-relaxed">
                Are you sure you want to release{" "}
                <strong>{Number(tx?.total_amount || 0).toLocaleString()} ETB</strong>? You are confirming that you have received the item in good condition. This action cannot be reversed.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setIsConfirmModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-xl text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReleaseFunds}
                  disabled={submitting}
                  className="flex-1 bg-[#10B981] hover:bg-[#059669] text-white font-semibold py-3 rounded-xl text-xs transition-colors disabled:opacity-50"
                >
                  {submitting ? "Releasing..." : "Yes, Release Funds"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
