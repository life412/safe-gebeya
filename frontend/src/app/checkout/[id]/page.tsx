"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Smartphone,
  Building2,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api";

export default function CheckoutPage() {
  const params = useParams();
  const router = useRouter();
  const productIdOrCode = params?.id as string;

  const [step, setStep] = useState<"onboarding" | "checkout" | "securing" | "success">("checkout");
  const [product, setProduct] = useState<any>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [error, setError] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("telebirr");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [checkoutResult, setCheckoutResult] = useState<{ transaction_id: string; payment_url: string } | null>(null);
  const [simulatingPayment, setSimulatingPayment] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  useEffect(() => {
    if (!productIdOrCode) return;
    const fetchProduct = async () => {
      try {
        const res = await apiClient.get(`/products/${productIdOrCode}`);
        setProduct(res.data?.product ?? res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || "Product not found.");
      } finally {
        setLoadingProduct(false);
      }
    };
    fetchProduct();
  }, [productIdOrCode]);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product?.id) return;

    setStep("securing");
    setError("");

    try {
      const res = await apiClient.post("/escrow/checkout", {
        product_id: product.id,
      });
      setCheckoutResult(res.data);
      setStep("success");
    } catch (err: any) {
      setError(err.response?.data?.error || "Checkout failed. Please ensure you are logged in as a Buyer.");
      setStep("checkout");
    }
  };

  if (loadingProduct) {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#0066FF]" />
      </div>
    );
  }

  if (step === "onboarding") {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex justify-center sm:p-4 font-sans">
        <main className="w-full max-w-md bg-white h-full sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 overflow-hidden">
          <div className="pt-8">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-[#EAF2FF] flex items-center justify-center text-[#0066FF] shadow-sm">
                <ShieldCheck className="w-9 h-9" />
              </div>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">
                How Safe-gebeya Protects You
              </h1>
              <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
                You are about to make a secure payment. Here is how your money is protected:
              </p>
            </div>

            <div className="space-y-4">
              <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center font-bold text-sm shrink-0">
                  1
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Lock Funds</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Your money is held safely in our central vault, not sent to the seller.
                  </p>
                </div>
              </div>

              <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center font-bold text-sm shrink-0">
                  2
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Seller Delivers</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    You inspect the item during the 24-hour window before funds are released.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setStep("checkout")}
            className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 transition-all"
          >
            Continue to Checkout
          </button>
        </main>
      </div>
    );
  }

  if (step === "securing") {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-xl">
          <Loader2 className="w-12 h-12 animate-spin text-[#0066FF] mx-auto mb-4" />
          <h2 className="text-lg font-bold text-slate-900">Initiating Escrow Vault...</h2>
          <p className="text-xs text-slate-500 mt-1">Connecting to StarPay payment gateway</p>
        </div>
      </div>
    );
  }

  if (step === "success" && checkoutResult) {
    return (
      <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex justify-center sm:p-4 font-sans">
        <main className="w-full max-w-md bg-white h-full sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 overflow-hidden">
          <div className="pt-12 text-center">
            <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center mx-auto mb-5 shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900 mb-2">Escrow Order Created!</h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed mb-6">
              Transaction <span className="font-mono font-semibold">{checkoutResult.transaction_id.slice(0, 8)}</span> is ready for payment.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-4 text-left">
                {error}
              </div>
            )}

            {checkoutResult.payment_url && (
              <div className="space-y-3 mb-4">
                {checkoutResult.payment_url.includes("mock.starpay.com") ? (
                  !paymentConfirmed ? (
                    <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 space-y-3">
                      <p className="text-xs text-blue-800">
                        Local mock payment mode is active. Click below to confirm payment and lock funds in escrow:
                      </p>
                      <button
                        type="button"
                        disabled={simulatingPayment}
                        onClick={async () => {
                          setSimulatingPayment(true);
                          setError("");
                          try {
                            await apiClient.post(
                              "/webhooks/starpay",
                              {
                                transaction_id: checkoutResult.transaction_id,
                                payment_status: "SUCCESS",
                                amount: Number(product?.price ?? 0),
                                event_id: `mock-evt-${checkoutResult.transaction_id}`,
                              },
                              { headers: { "x-starpay-signature": "mock-sig" } }
                            );
                            setPaymentConfirmed(true);
                          } catch (err: any) {
                            setError(err.response?.data?.error || "Failed to simulate payment webhook.");
                          } finally {
                            setSimulatingPayment(false);
                          }
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl text-xs transition-all disabled:opacity-50"
                      >
                        {simulatingPayment
                          ? "Confirming Payment..."
                          : "Simulate Mock StarPay Payment (Lock Funds)"}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl p-3 font-medium">
                      Payment confirmed! Funds are now locked in escrow (`FUNDS_SECURED`).
                    </div>
                  )
                ) : (
                  <a
                    href={checkoutResult.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs text-[#0066FF] underline break-all"
                  >
                    Open Payment Gateway
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="space-y-3 pb-6">
            <Link
              href={`/buyer/tracking/${checkoutResult.transaction_id}`}
              className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center transition-all"
            >
              Track Escrow Order
            </Link>
            <Link
              href="/buyer/dashboard"
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3.5 rounded-2xl flex items-center justify-center transition-all text-sm"
            >
              Go to Buyer Dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const itemPrice = Number(product?.price ?? 0);
  const itemName = product?.name || "Escrow Item";

  return (
    <div className="h-dvh overflow-hidden bg-[#F0F6FF] flex justify-center sm:p-4 font-sans">
      <main className="w-full max-w-md bg-white h-full sm:rounded-3xl shadow-xl flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-5 pt-2">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.back()}
                className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold text-slate-900">Checkout</h1>
            </div>

            <button
              onClick={() => setStep("onboarding")}
              className="text-xs text-[#0066FF] font-semibold hover:underline"
            >
              How it works
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl p-3 mb-4">
              {error}
            </div>
          )}

          {/* Product Summary Card */}
          <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-4 mb-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900">{itemName}</h3>
              <span className="text-base font-extrabold text-[#0066FF]">
                {itemPrice.toLocaleString()} ETB
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#0066FF]" />
              <span>Escrow protection activates once you complete payment</span>
            </div>
          </div>

          <form onSubmit={handlePay} className="space-y-4">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Delivery Details
              </h3>

              <input
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Full Name"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
              />

              <input
                type="tel"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="Phone Number (+251)"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
              />

              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Delivery Address (e.g. Bole, Addis Ababa)"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Select Payment
              </h3>

              <label
                onClick={() => setPaymentMethod("telebirr")}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === "telebirr"
                    ? "border-[#0066FF] bg-blue-50/40"
                    : "border-slate-200 bg-[#F8FAFC] hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-[#0066FF] flex items-center justify-center">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Telebirr</span>
                    <span className="text-[10px] text-slate-400">Instant Escrow Lock</span>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "telebirr" ? "border-[#0066FF]" : "border-slate-300"
                  }`}
                >
                  {paymentMethod === "telebirr" && <div className="w-2.5 h-2.5 bg-[#0066FF] rounded-full" />}
                </div>
              </label>

              <label
                onClick={() => setPaymentMethod("cbe")}
                className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === "cbe"
                    ? "border-[#0066FF] bg-blue-50/40"
                    : "border-slate-200 bg-[#F8FAFC] hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 text-purple-600 flex items-center justify-center">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Commercial Bank of Ethiopia (CBE)</span>
                    <span className="text-[10px] text-slate-400">Direct StarPay Gateway</span>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === "cbe" ? "border-[#0066FF]" : "border-slate-300"
                  }`}
                >
                  {paymentMethod === "cbe" && <div className="w-2.5 h-2.5 bg-[#0066FF] rounded-full" />}
                </div>
              </label>
            </div>

            <div className="pt-4 pb-4">
              <button
                type="submit"
                disabled={!product?.id}
                className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                <span>Pay {itemPrice.toLocaleString()} ETB</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
