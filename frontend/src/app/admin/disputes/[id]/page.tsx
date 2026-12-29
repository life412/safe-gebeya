"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  AlertTriangle,
  AlertOctagon,
  Loader2,
  CheckCircle2,
  LogOut,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiClient } from "@/lib/api";

type ResolutionAction = "REFUND_TO_BUYER" | "RELEASE_TO_SUPPLIER" | "SPLIT_RESOLUTION";

export default function DisputeResolutionPage() {
  const params = useParams();
  const disputeId = params?.id as string;

  const [loadingPage, setLoadingPage] = useState(true);
  const [adminPhone, setAdminPhone] = useState("");
  const [userRole, setUserRole] = useState("");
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
    const fetchData = async () => {
      try {
        const [disputeRes, profileRes] = await Promise.all([
          apiClient.get(`/admin/disputes/${disputeId}`),
          apiClient.get("/profile").catch(() => null),
        ]);
        setDispute(disputeRes.data.dispute);
        setTx(disputeRes.data.transaction);
        setBuyerPhone(disputeRes.data.buyer_phone || "");
        setSellerPhone(disputeRes.data.seller_phone || "");
        if (profileRes?.data?.user?.phone) {
          setAdminPhone(profileRes.data.user.phone);
        }
        if (profileRes?.data?.user?.role) {
          setUserRole(profileRes.data.user.role);
        }
        if (disputeRes.data.dispute?.status === "RESOLVED") {
          setResolvedStatus(disputeRes.data.dispute.resolution_action);
        }
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to load dispute.");
      } finally {
        setLoadingPage(false);
      }
    };
    fetchData();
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
        <Loader2 className="w-7 h-7 animate-spin text-[#162742]" />
      </div>
    );
  }

  if (resolvedStatus) {
    return (
      <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-lg p-8 text-center shadow-2xs">
          <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 mb-1.5">
            Proposal Submitted for Checker Approval
          </h2>
          <p className="text-xs text-slate-600 mb-6">
            Proposed action:{" "}
            <strong className="text-slate-900">{resolvedStatus.replace(/_/g, " ")}</strong>. A
            Super Admin Checker must approve this request in the Maker-Checker Queue before funds move.
          </p>
          <Link
            href="/admin/dashboard"
            className="block w-full bg-[#162742] hover:bg-[#1E3458] text-white py-2.5 rounded-md text-xs font-semibold transition-colors"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Top Navbar */}
      <nav className="bg-[#162742] text-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-md bg-white/10 border border-white/15 flex items-center justify-center">
              <ShieldCheck className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-sm tracking-tight">Safe-gebeya Admin</span>
          </div>

          <div className="flex items-center gap-4">
            {adminPhone && (
              <div className="flex items-center gap-1.5 text-xs text-slate-200 font-mono">
                <Phone className="h-3.5 w-3.5 text-slate-300" />
                <span>{adminPhone}</span>
              </div>
            )}
            <Link
              href="/api/auth/signout"
              title="Sign Out"
              className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Sub-header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Admin Dashboard</span>
            </Link>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-slate-900 tracking-tight">
                Dispute Review — <span className="font-mono">{disputeId.slice(0, 8).toUpperCase()}</span>
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                {dispute?.status === "OPEN" ? "Open" : dispute?.status || "Open"}
              </span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-lg px-4 py-2.5 shadow-2xs text-left sm:text-right">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
              AMOUNT IN ESCROW
            </span>
            <span className="text-base font-bold text-slate-900 tabular-nums">
              {Number(tx?.total_amount || 0).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {tx?.currency || "ETB"}
            </span>
          </div>
        </div>

        {/* Evidence Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Seller Evidence */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Truck className="w-4 h-4 text-slate-600" />
              <h2 className="font-semibold text-sm text-slate-900">Seller Evidence</h2>
            </div>

            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                SELLER PHONE NUMBER
              </span>
              <span className="text-xs font-mono font-medium text-slate-800">
                {sellerPhone || "N/A"}
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                DELIVERY PHOTO
              </span>
              {tx?.delivery_evidence_url ? (
                <div className="aspect-[4/3] bg-slate-50 rounded-md overflow-hidden border border-slate-200">
                  <img
                    src={tx.delivery_evidence_url}
                    alt="Seller Evidence"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] bg-slate-50 rounded-md border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
                  No delivery photo provided
                </div>
              )}
            </div>
          </div>

          {/* Buyer Dispute */}
          <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <AlertTriangle className="w-4 h-4 text-rose-700" />
              <h2 className="font-semibold text-sm text-slate-900">Buyer Dispute</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  BUYER PHONE NUMBER
                </span>
                <span className="text-xs font-mono font-medium text-slate-800">
                  {buyerPhone || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  DISPUTE REASON
                </span>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {dispute?.reason || "No reason provided."}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                DEFECT PHOTO
              </span>
              {dispute?.dispute_evidence_url ? (
                <div className="aspect-[4/3] bg-slate-50 rounded-md overflow-hidden border border-slate-200">
                  <img
                    src={dispute.dispute_evidence_url}
                    alt="Buyer Evidence"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[4/3] bg-slate-50 rounded-md border border-dashed border-slate-200 flex items-center justify-center text-xs text-slate-400">
                  No defect photo provided
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Arbitration Decision (Maker controls for CSO, Oversight notice for Super Admin) */}
        {userRole === "SUPER_ADMIN" || userRole === "ADMIN" ? (
          <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Super Admin Checker Mode
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                CSO staff submit resolution proposals here. Approve or reject pending proposals in your Checker Approval Queue.
              </p>
            </div>
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center justify-center bg-[#162742] hover:bg-[#1E3458] text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors shrink-0"
            >
              Go to Checker Queue
            </Link>
          </div>
        ) : (
          <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-3">
              Arbitration Decision
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-700 block">Arbitration Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Document evidence findings and rationale for the escrow decision..."
                className="w-full bg-white border border-slate-200 rounded-md p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#162742]/20 focus:border-[#162742] transition-all"
                rows={3}
              />
              {error && (
                <div className="text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2 text-xs flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                onClick={() => handleResolve("REFUND_TO_BUYER")}
                disabled={loading || !notes}
                className="bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold px-4 py-2 rounded-md shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-rose-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Refund Buyer
              </button>
              <button
                onClick={() => handleResolve("SPLIT_RESOLUTION")}
                disabled={loading || !notes}
                className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-semibold px-4 py-2 rounded-md shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Split (50/50)
              </button>
              <button
                onClick={() => handleResolve("RELEASE_TO_SUPPLIER")}
                disabled={loading || !notes}
                className="bg-[#047857] hover:bg-[#065F46] text-white text-xs font-semibold px-4 py-2 rounded-md shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Release to Seller
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
