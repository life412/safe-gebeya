import Link from "next/link";
import { ShieldCheck, Link2, Share2, Lock, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex justify-center sm:p-4 font-sans">
      <main className="w-full max-w-md bg-white h-full sm:rounded-3xl shadow-xl flex flex-col justify-between p-5 relative overflow-hidden">
        
        {/* Top Content */}
        <div className="pt-2 flex-1 flex flex-col justify-center">
          {/* Logo / Shield Icon */}
          <div className="flex justify-center mb-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EAF2FF] flex items-center justify-center text-[#0066FF] shadow-sm">
              <ShieldCheck className="w-8 h-8" />
            </div>
          </div>

          {/* Heading */}
          <div className="text-center mb-5">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-1.5">
              Welcome to Safe-gebeya!
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
              Start selling securely on Telegram and Instagram in 3 easy steps:
            </p>
          </div>

          {/* 3 Step Cards */}
          <div className="space-y-3">
            {/* Step 1 */}
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-4 transition-all hover:border-blue-200">
              <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center text-[#0066FF] shrink-0">
                <Link2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#0066FF] tracking-wider uppercase block mb-0.5">
                  STEP 1
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  Generate a custom escrow link for your item.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-4 transition-all hover:border-blue-200">
              <div className="w-12 h-12 rounded-xl bg-[#EAF2FF] flex items-center justify-center text-[#0066FF] shrink-0">
                <Share2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#0066FF] tracking-wider uppercase block mb-0.5">
                  STEP 2
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  Share the link with your buyer on any social app.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-4 transition-all hover:border-emerald-200">
              <div className="w-12 h-12 rounded-xl bg-[#ECFDF5] flex items-center justify-center text-[#10B981] shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-[#10B981] tracking-wider uppercase block mb-0.5">
                  STEP 3
                </span>
                <p className="text-xs text-slate-600 font-medium">
                  Funds are locked safely until you deliver.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pb-2 pt-4 space-y-2.5 shrink-0">
          <Link
            href="/seller/products/new"
            className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span>+ Generate Your First Link</span>
          </Link>

          <div className="flex items-center justify-between px-2 pt-1 text-xs">
            <Link
              href="/seller/dashboard"
              className="text-slate-500 hover:text-[#0066FF] font-medium"
            >
              Seller Dashboard
            </Link>
            <span className="text-slate-300">•</span>
            <Link
              href="/buyer/dashboard"
              className="text-slate-500 hover:text-[#0066FF] font-medium"
            >
              Buyer Dashboard
            </Link>
            <span className="text-slate-300">•</span>
            <Link
              href="/login"
              className="text-[#0066FF] font-semibold"
            >
              Log In
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
