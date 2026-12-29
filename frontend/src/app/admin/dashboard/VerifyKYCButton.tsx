"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import { Clock, Loader2 } from "lucide-react";

export function VerifyKYCButton({ kycId }: { kycId: string }) {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    setLoading(true);
    setError("");
    try {
      await apiClient.post(`/admin/kyc/${kycId}/verify`);
      setSubmitted(true);
    } catch (err: any) {
      setError(err.response?.data?.error || "Already pending");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
        <Clock className="h-3.5 w-3.5" />
        Pending Checker
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        onClick={handleVerify}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-[#162742] hover:bg-[#1E3458] active:bg-[#0F1B2E] text-white shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-[#162742]/30 disabled:opacity-50"
      >
        {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        Propose Approval
      </button>
      {error && <span className="text-[10px] text-rose-700">{error}</span>}
    </div>
  );
}
