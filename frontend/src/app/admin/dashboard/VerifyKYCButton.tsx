"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import { CheckCircle2, Loader2 } from "lucide-react";

export function VerifyKYCButton({ kycId }: { kycId: string }) {
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    try {
      await apiClient.post(`/admin/kyc/${kycId}/verify`);
      setVerified(true);
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  };

  if (verified) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Verified
      </span>
    );
  }

  return (
    <button
      onClick={handleVerify}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F1E3A] hover:bg-[#192F57] active:bg-[#0A1428] text-white border border-transparent shadow-2xs transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F1E3A]/30 disabled:opacity-50"
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
      Approve KYC
    </button>
  );
}
