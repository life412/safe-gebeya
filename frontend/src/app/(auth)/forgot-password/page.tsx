"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Lock,
  Loader2,
  ShieldCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import Link from "next/link";
import { apiClient } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.post("/forgot-password/request", { phone });
      if (res.data?.dev_otp) {
        setDevOtpHint(res.data.dev_otp);
      }
      setStep(2);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Could not find account. Make sure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await apiClient.post("/forgot-password/reset", {
        phone,
        otp,
        new_password: newPassword,
      });
      setStep(3);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F0F6FF] flex justify-center font-sans">
      <main className="w-full max-w-md bg-white h-full sm:shadow-xl flex flex-col justify-center px-6 overflow-hidden relative">
        <Link
          href="/login"
          className="absolute top-5 left-5 w-9 h-9 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors"
          aria-label="Back to login"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {step === 3 ? (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Password Updated!</h1>
              <p className="text-xs text-slate-500">
                Your password has been reset. You can now sign in with your new password.
              </p>
              <Link
                href="/login"
                className="block w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3.5 rounded-xl shadow-md shadow-blue-500/20 text-sm transition-all"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="flex justify-center mb-5">
                <div className="w-14 h-14 rounded-2xl bg-[#EAF2FF] flex items-center justify-center text-[#0066FF] shadow-sm">
                  <ShieldCheck className="w-8 h-8" />
                </div>
              </div>

              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-slate-900 mb-1">Reset Password</h1>
                <p className="text-xs text-slate-500">
                  {step === 1
                    ? "Enter your registered phone number to receive a reset code"
                    : `Enter the verification code sent to ${phone}`}
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs text-center">
                  {error}
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleRequestCode} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+251912345678"
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3.5 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center disabled:opacity-50 text-sm"
                  >
                    {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Send Reset Code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  {devOtpHint && (
                    <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-xl text-blue-700 text-xs text-center">
                      Dev verification code: <strong className="font-mono">{devOtpHint}</strong>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">Verification Code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="1234"
                        maxLength={4}
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-sm text-slate-900 tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        minLength={6}
                        className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl py-3 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3.5 rounded-xl shadow-md shadow-blue-500/20 transition-all flex items-center justify-center disabled:opacity-50 text-sm"
                  >
                    {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Update Password"}
                  </button>
                </form>
              )}
            </>
          )}
        </motion.div>
      </main>
    </div>
  );
}
