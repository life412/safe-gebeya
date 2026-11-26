"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import { Loader2, UploadCloud, CheckCircle2, AlertCircle, User, LogOut, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import BottomNav from "@/components/BottomNav";

export default function SellerKYCPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [kycStatus, setKycStatus] = useState<"NONE" | "PENDING" | "VERIFIED" | "REJECTED">("NONE");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    bank_account_name: "",
    bank_account_number: "",
    bank_code: "CBE",
    document_url: "",
  });

  useEffect(() => {
    fetchKYC();
  }, []);

  const fetchKYC = async () => {
    try {
      const res = await apiClient.get("/seller/kyc");
      const kyc = res.data?.kyc ?? res.data;
      if (kyc?.status) {
        setKycStatus(kyc.status);
      }
    } catch (err: any) {
      if (err.response?.status === 404) {
        setKycStatus("NONE");
      } else {
        setError("Failed to load KYC status.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.document_url) {
      setError("Please upload an Identity Document.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await apiClient.post("/seller/kyc", form);
      setKycStatus("PENDING");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to submit KYC details.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-[#0066FF]" />
      </div>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <header className="shrink-0 px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
              <User className="w-4 h-4" />
            </div>
            <h1 className="text-base font-bold text-slate-900">Seller Profile & KYC</h1>
          </div>

          <Link
            href="/api/auth/signout"
            className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-500 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </Link>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {kycStatus === "PENDING" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center"
            >
              <div className="mx-auto w-14 h-14 bg-amber-100 text-amber-600 flex items-center justify-center rounded-full mb-3">
                <Loader2 className="h-7 w-7 animate-spin" />
              </div>
              <h2 className="text-lg font-bold text-amber-700 mb-1">Verification Pending</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your identity and bank details are currently being reviewed by an admin.
              </p>
            </motion.div>
          )}

          {kycStatus === "VERIFIED" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center"
            >
              <div className="mx-auto w-14 h-14 bg-emerald-100 text-emerald-600 flex items-center justify-center rounded-full mb-3">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-bold text-emerald-700 mb-1">Verified Seller</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your account is fully verified. You can receive and withdraw escrow funds securely.
              </p>
            </motion.div>
          )}

          {kycStatus === "NONE" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4"
            >
              <div className="mb-4 flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#0066FF]" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Submit Identity Details</h2>
                  <p className="text-[11px] text-slate-500">Required to remit escrow funds to your bank.</p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-600 text-xs">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Bank Name</label>
                  <select
                    value={form.bank_code}
                    onChange={(e) => setForm({ ...form, bank_code: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                  >
                    <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                    <option value="AWASH">Awash Bank</option>
                    <option value="DASHEN">Dashen Bank</option>
                    <option value="BOA">Bank of Abyssinia</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Account Name</label>
                  <input
                    type="text"
                    required
                    value={form.bank_account_name}
                    onChange={(e) => setForm({ ...form, bank_account_name: e.target.value })}
                    placeholder="Abebe Kebede"
                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Account Number</label>
                  <input
                    type="text"
                    required
                    value={form.bank_account_number}
                    onChange={(e) => setForm({ ...form, bank_account_number: e.target.value })}
                    placeholder="100012345678"
                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Identity Document</label>
                  <label
                    className={`block border-2 border-dashed rounded-xl p-5 text-center transition-colors cursor-pointer ${
                      form.document_url
                        ? "border-emerald-400 bg-emerald-50/50"
                        : "border-slate-200 hover:border-[#0066FF] bg-white"
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingDoc(true);
                        setError("");
                        try {
                          const formData = new FormData();
                          formData.append("file", file);
                          const res = await apiClient.post("/upload", formData);
                          const baseOrigin = (
                            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api"
                          ).replace(/\/api$/, "");
                          setForm({ ...form, document_url: `${baseOrigin}${res.data.url}` });
                        } catch (err: any) {
                          setError(
                            err.response?.data?.error ||
                              "Failed to upload document. Make sure the backend server is running on port 8080."
                          );
                        } finally {
                          setUploadingDoc(false);
                        }
                      }}
                    />
                    {uploadingDoc ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="h-6 w-6 animate-spin text-[#0066FF] mb-1" />
                        <span className="text-slate-600 text-xs">Uploading document...</span>
                      </div>
                    ) : form.document_url ? (
                      <div className="flex flex-col items-center">
                        <CheckCircle2 className="h-6 w-6 text-emerald-600 mb-1" />
                        <span className="text-emerald-700 text-xs font-medium">
                          Document Uploaded Successfully
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <UploadCloud className="h-6 w-6 text-slate-400 mb-1" />
                        <span className="text-slate-500 text-xs">Click to upload ID document</span>
                      </div>
                    )}
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center disabled:opacity-50 text-sm shadow-md shadow-blue-500/20"
                >
                  {submitting ? <Loader2 className="animate-spin h-4 w-4" /> : "Submit for Verification"}
                </button>
              </form>
            </motion.div>
          )}
        </div>

        <BottomNav mode="seller" />
      </main>
    </div>
  );
}
