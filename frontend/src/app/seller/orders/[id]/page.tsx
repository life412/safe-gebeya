"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Info, Lock, PackageCheck, CheckCircle2, Loader2, Upload } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const txId = params?.id as string;

  const [tx, setTx] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);
  const [dispute, setDispute] = useState<any>(null);
  const [loadingPage, setLoadingPage] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!txId) return;
    const fetchOrder = async () => {
      try {
        const res = await apiClient.get(`/escrow/${txId}`);
        setTx(res.data.transaction);
        setProduct(res.data.product || null);
        setDispute(res.data.dispute || null);
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load order details.");
      } finally {
        setLoadingPage(false);
      }
    };
    fetchOrder();
  }, [txId]);

  const handleUploadEvidence = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiClient.post("/upload", formData);
      const baseOrigin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api").replace(/\/api$/, "");
      setEvidenceUrl(`${baseOrigin}${res.data.url}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to upload evidence.");
    }
  };

  const handleMarkDelivered = async () => {
    setSubmitting(true);
    setError("");
    try {
      await apiClient.post(`/escrow/${txId}/fulfill`, {
        delivery_evidence_url: evidenceUrl || "https://safe-gebeya.local/delivery-confirmed",
      });
      setTx((prev: any) => ({ ...prev, status: "DELIVERED" }));
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to mark order as delivered.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="min-h-screen bg-[#F0F6FF] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  const isDelivered = tx?.status === "DELIVERED" || tx?.status === "RELEASED";

  return (
    <div className="min-h-screen bg-[#F0F6FF] flex justify-center py-0 sm:py-8 font-sans">
      <main className="w-full max-w-md bg-white min-h-screen sm:min-h-[844px] sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 relative">
        <div>
          {/* Top Bar */}
          <div className="flex items-center gap-4 mb-5 pt-2">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-900">Order Details</h1>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-4">
              {error}
            </div>
          )}

          {/* Blue Info Banner */}
          <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-4 flex items-start gap-3 mb-5">
            <Info className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
            <p className="text-xs text-blue-900 leading-relaxed font-medium">
              Payment is held safely in vault. Dispatch the item and mark it as delivered below to start the 24-hour inspection period.
            </p>
          </div>

          {/* Transaction Summary Card */}
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 mb-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 mb-3">
              <span className="text-xs font-mono font-semibold text-slate-500">
                #{tx?.id?.slice(0, 8)}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#0066FF] border border-blue-100 flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" />
                <span>{tx?.status || "UNKNOWN"}</span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-slate-400">
                <PackageCheck className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-slate-900">
                  {product?.name || "Escrow Item"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {product?.category || "Escrow Order"}
                </p>
              </div>
              <div className="text-right">
                <span className="text-base font-extrabold text-slate-900">
                  {Number(tx?.total_amount || 0).toLocaleString()}
                </span>
                <span className="text-xs font-semibold text-slate-500 block">
                  {tx?.currency || "ETB"}
                </span>
              </div>
            </div>
          </div>

          {/* Dispute Alert for Seller */}
          {tx?.status === "DISPUTED" && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 space-y-2">
              <h3 className="text-xs font-bold text-red-700 uppercase tracking-wider">
                Buyer Reported an Issue (Timer Frozen)
              </h3>
              <p className="text-xs text-slate-800 bg-white border border-red-100 rounded-xl p-3">
                &ldquo;{dispute?.reason || "Buyer opened a dispute."}&rdquo;
              </p>
              <p className="text-[11px] text-red-700">
                An Admin mediator will review this case and decide the resolution.
              </p>
            </div>
          )}

          {/* Delivery Evidence Upload */}
          {tx?.status === "FUNDS_SECURED" && (
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Delivery Proof
              </h3>
              <label className="border-2 border-dashed border-slate-200 rounded-xl p-4 flex flex-col items-center justify-center text-xs text-slate-500 cursor-pointer hover:bg-slate-50">
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadEvidence} />
                <Upload className="w-5 h-5 mb-1 text-[#0066FF]" />
                <span>{evidenceUrl ? "Proof uploaded" : "Upload delivery receipt / photo (optional)"}</span>
              </label>
            </div>
          )}
        </div>

        {/* Bottom Button */}
        <div className="pb-6 pt-6">
          {isDelivered ? (
            <div className="w-full bg-[#ECFDF5] border border-emerald-200 text-[#10B981] font-semibold py-4 rounded-2xl flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {tx?.status === "RELEASED" ? "Funds Released" : "Marked as Delivered (24h Timer Active)"}
              </span>
            </div>
          ) : (
            <button
              onClick={handleMarkDelivered}
              disabled={submitting || tx?.status !== "FUNDS_SECURED"}
              className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <PackageCheck className="w-5 h-5" />
              <span>
                {submitting
                  ? "Updating..."
                  : tx?.status === "PENDING"
                  ? "Awaiting Buyer Payment"
                  : "Mark as Delivered"}
              </span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
