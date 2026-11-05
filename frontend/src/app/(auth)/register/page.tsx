"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Lock, Loader2, User, CheckCircle2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { apiClient } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Form State
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("BUYER");
  const [otp, setOtp] = useState("");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10 || password.length < 6) {
      setError("Please enter a valid phone number and a password of at least 6 characters.");
      return;
    }
    setError("");
    setStep(2); // Move to Mock OTP step
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 4) {
      setError("Please enter the 4-digit code (any 4 digits work for now).");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. Call Backend to Register
      const res = await apiClient.post("/register", {
        phone,
        password,
        role,
      });

      // 2. Automatically log them in via AuthJS
      const signInRes = await signIn("credentials", {
        phone,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        setError("Registration successful but automatic login failed.");
        setLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to register account.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 p-4">
      <div className="w-full max-w-md bg-gray-900/50 backdrop-blur-xl border border-gray-800 rounded-2xl shadow-2xl overflow-hidden relative min-h-[500px]">
        
        {/* Step Indicator */}
        <div className="flex px-8 pt-8">
          <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-800'} transition-colors duration-300`}></div>
          <div className="w-2"></div>
          <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-800'} transition-colors duration-300`}></div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Create Account</h1>
                <p className="text-gray-400">Join the secure escrow network</p>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-5">
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm text-center">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Account Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRole("BUYER")}
                      className={`py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                        role === "BUYER" ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600"
                      }`}
                    >
                      <User className="h-4 w-4" /> Buyer
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("SELLER")}
                      className={`py-3 rounded-xl border flex items-center justify-center gap-2 transition-all ${
                        role === "SELLER" ? "border-blue-500 bg-blue-500/10 text-blue-400" : "border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600"
                      }`}
                    >
                      <User className="h-4 w-4" /> Seller
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251912345678"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 pl-10 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-gray-800/50 border border-gray-700 rounded-xl py-3 pl-10 pr-10 text-white placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all"
                >
                  Continue
                </button>
              </form>

              <div className="mt-6 text-center text-gray-400 text-sm">
                Already have an account?{" "}
                <Link href="/login" className="text-blue-500 hover:text-blue-400 transition-colors">
                  Sign in
                </Link>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-8"
            >
              <div className="text-center mb-8">
                <div className="mx-auto w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-6 w-6 text-blue-500" />
                </div>
                <h1 className="text-3xl font-bold text-white mb-2">Verify Phone</h1>
                <p className="text-gray-400">
                  Enter the 4-digit mock OTP sent to <span className="text-white">{phone}</span>
                </p>
              </div>

              <form onSubmit={handleVerifyAndRegister} className="space-y-6">
                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-500 text-sm text-center">
                    {error}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-center gap-3">
                    {/* Simple single input for mock purposes instead of 4 separate boxes to keep it clean */}
                    <input
                      type="text"
                      maxLength={4}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-40 text-center tracking-widest text-3xl font-mono bg-gray-800/50 border border-gray-700 rounded-xl py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="0000"
                      required
                    />
                  </div>
                  <p className="text-xs text-center text-gray-500 mt-2">
                    (Mock step: Backend does not currently verify OTP. Any 4 digits will work).
                  </p>
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    disabled={loading}
                    className="w-1/3 bg-gray-800 hover:bg-gray-700 text-white font-medium py-3 rounded-xl transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || otp.length !== 4}
                    className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-all flex items-center justify-center disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Verify & Register"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
