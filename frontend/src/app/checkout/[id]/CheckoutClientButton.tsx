"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import { Loader2, ArrowRight } from "lucide-react";

export default function CheckoutClientButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckout = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await apiClient.post("/escrow/checkout", { product_id: productId });
      
      const paymentUrl = res.data.payment_url;
      if (paymentUrl) {
        // Redirect the user to the StarPay payment gateway
        window.location.href = paymentUrl;
      } else {
        setError("Failed to generate payment link. Please try again.");
        setLoading(false);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred during checkout.");
      setLoading(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 text-sm text-center">
          {error}
        </div>
      )}
      
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin h-5 w-5" /> Processing...
          </>
        ) : (
          <>
            Confirm & Pay <ArrowRight className="h-5 w-5" />
          </>
        )}
      </button>
    </>
  );
}
