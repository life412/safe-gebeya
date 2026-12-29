"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, Scale, ShieldCheck, UserX, AlertOctagon, Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/api";

type ResolutionAction = "REFUND_TO_BUYER" | "RELEASE_TO_SUPPLIER" | "SPLIT_RESOLUTION";

export default function DisputeResolutionPage() {
  const params = useParams();
  const disputeId = params?.id as string;

  const [loadingPage, setLoadingPage] = useState(true);
  const [dispute, setDispute] = useState<any>(null);
  const [tx, setTx] = useState<any>(null);
  const [buyerPhone, setBuyerPhone] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");

  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resolvedStatus, setResolvedStatus] = useState<ResolutionAction | null>(null);

  useEffect(() => {
    if (!disputeId) return;
    const fetchDispute = async () => {
      try {
        const res = await apiClient.get(`/admin/disputes/${disputeId}`);
        setDispute(res.data.dispute);
        setTx(res.data.transaction);
        setBuyerPhone(res.data.buyer_phone || "");
        setSellerPhone(res.data.seller_phone || "");
        if (res.data.dispute?.status === "RESOLVED") {
          setResolvedStatus(res.data.dispute.resolution_action);
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load dispute.");
      } finally {
        setLoadingPage(false);
      }
    };
    fetchDispute();
  }, [disputeId]);

  const handleResolve = async (action: ResolutionAction) => {
    if (!notes) {
      setError("Reasoning notes are mandatory for the audit log.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await apiClient.post(`/admin/disputes/${disputeId}/resolve`, {
        action,
        notes,
      });

      setResolvedStatus(action);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to resolve dispute.");
    } finally {
      setLoading(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#0F1E3A]" />
      </div>
    );
  }

  if (resolvedStatus) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Dispute Resolved</h2>
          <p className="text-sm text-slate-600 mb-6">
            Action taken:{" "}
            <strong className="text-slate-900">{resolvedStatus.replace(/_/g, " ")}</strong>
          </p>
          <Link
            href="/admin/dashboard"
            className="block w-full bg-[#0F1E3A] hover:bg-[#192F57] text-white py-3 rounded-lg text-sm font-semibold transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Top Bar */}
      <nav className="bg-[#0F1E3A] text-white border-b border-slate-800/40 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="p-2 bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors"
              aria-label="Back to Admin Dashboard"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-base font-semibold flex items-center gap-2 leading-tight">
                <Scale className="w-4 h-4 text-emerald-400" />
                Arbitration Case: <span className="font-mono">{disputeId.slice(0, 8)}</span>
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Transaction: <span className="font-mono">{tx?.id?.slice(0, 8) || "-"}</span> &middot; Amount:{" "}
                <strong className="text-white tabular-nums">
                  {Number(tx?.total_amount || 0).toLocaleString()} {tx?.currency || "ETB"}
                </strong>
              </p>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Evidence Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Seller Side */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F1E3A]" />
                <h2 className="font-semibold text-base text-slate-900">Seller Evidence</h2>
              </div>
              <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Supplier
              </span>
            </div>

            <div className="mb-4">
              <p className="text-xs text-slate-500">
                Seller Phone:{" "}
                <span className="text-slate-900 font-mono font-medium">
                  {sellerPhone || "N/A"}
                </span>
              </p>
            </div>

            {tx?.delivery_evidence_url ? (
              <div className="aspect-video bg-slate-50 rounded-lg overflow-hidden border border-slate-200">
                <img
                  src={tx.delivery_evidence_url}
                  alt="Seller Evidence"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video bg-slate-50 rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
                No delivery evidence URL provided
              </div>
            )}
          </div>

          {/* Buyer Side */}
          <div className="bg-white border border-rose-200/80 rounded-xl p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-rose-700" />
                <h2 className="font-semibold text-base text-slate-900">Buyer Dispute</h2>
              </div>
              <span className="text-[11px] font-medium text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">
                Claimant
              </span>
            </div>

            <div className="mb-4 space-y-2.5">
              <p className="text-xs text-slate-500">
                Buyer Phone:{" "}
                <span className="text-slate-900 font-mono font-medium">
                  {buyerPhone || "N/A"}
                </span>
              </p>
              <p className="text-xs text-rose-800 p-3 bg-rose-50/70 rounded-lg border border-rose-200 leading-relaxed">
                &ldquo;{dispute?.reason}&rdquo;
              </p>
            </div>

            {dispute?.dispute_evidence_url ? (
              <div className="aspect-video bg-slate-50 rounded-lg overflow-hidden border border-slate-200">
                <img
                  src={dispute.dispute_evidence_url}
                  alt="Buyer Evidence"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-video bg-slate-50 rounded-lg border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
                No dispute evidence URL provided
              </div>
            )}
          </div>
        </div>

        {/* Resolution Console */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-6 md:p-7 shadow-2xs">
          <div className="flex items-center gap-2 mb-5 pb-3.5 border-b border-slate-100">
            <Scale className="w-5 h-5 text-[#0F1E3A]" />
            <h2 className="text-base font-semibold text-slate-900">Resolution Console</h2>
          </div>

          <div className="space-y-2.5 mb-6">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 block">
              Arbitration Notes (Required for Audit Log)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Explain the reasoning for this resolution..."
              className="w-full bg-slate-50/60 border border-slate-200 rounded-lg p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F1E3A]/20 focus:border-[#0F1E3A] transition-all"
              rows={4}
            />
            {error && (
              <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 text-xs flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <button
              onClick={() => handleResolve("REFUND_TO_BUYER")}
              disabled={loading || !notes}
              className="bg-rose-50 hover:bg-rose-100 active:bg-rose-200/70 text-rose-800 border border-rose-200 font-semibold text-sm py-3.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-rose-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Refund Buyer
            </button>
            <button
              onClick={() => handleResolve("SPLIT_RESOLUTION")}
              disabled={loading || !notes}
              className="bg-amber-50 hover:bg-amber-100 active:bg-amber-200/70 text-amber-800 border border-amber-200 font-semibold text-sm py-3.5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Split (50/50)
            </button>
            <button
              onClick={() => handleResolve("RELEASE_TO_SUPPLIER")}
              disabled={loading || !notes}
              className="bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white border border-transparent font-semibold text-sm py-3.5 rounded-lg shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Release to Seller
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
