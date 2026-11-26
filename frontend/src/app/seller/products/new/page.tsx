"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import { 
  ArrowLeft, 
  Image as ImageIcon, 
  ShieldCheck, 
  CheckCircle2, 
  Copy, 
  Check, 
  Loader2 
} from "lucide-react";
import Link from "next/link";

export default function CreatePaymentLinkPage() {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [condition, setCondition] = useState("Brand New");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) {
      setError("Please fill in Item Name and Price.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const payload = {
        name,
        category,
        price: parseFloat(price),
        description: `Condition: ${condition}`,
        specifications: { condition },
        image_urls: imageUrl ? [imageUrl] : ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80"],
      };

      const res = await apiClient.post("/products", payload);
      setGeneratedLink(res.data.product);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
          "Failed to create product link. Make sure the backend server is running and you are logged in as a Seller."
      );
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedLink) return;
    const url = `${window.location.origin}/checkout/${generatedLink.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Figma Screen 3: Link Generated Successfully
  if (generatedLink) {
    const shareUrl = typeof window !== "undefined" 
      ? `${window.location.host}/pay/${generatedLink.id}` 
      : `safe-gebeya.com/pay/${generatedLink.id}`;

    return (
      <div className="min-h-screen bg-[#F0F6FF] flex justify-center py-0 sm:py-8 font-sans">
        <main className="w-full max-w-md bg-white min-h-screen sm:min-h-[844px] sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 relative">
          
          <div className="pt-6">
            {/* Header / Logo */}
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-xl bg-[#0066FF] flex items-center justify-center text-white">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">Safe-gebeya</span>
            </div>

            {/* Success Check Icon */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                Link Generated Successfully!
              </h1>
              <p className="text-xs text-slate-500">
                Your secure escrow link is ready to share.
              </p>
            </div>

            {/* Transaction Summary Card */}
            <div className="bg-[#F8FAFC] border border-slate-100 rounded-2xl p-5 mb-6">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase block mb-3">
                TRANSACTION SUMMARY
              </span>
              <div className="flex justify-between items-center text-sm py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Item</span>
                <span className="font-semibold text-slate-900">{generatedLink.name}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2">
                <span className="text-slate-500">Price</span>
                <span className="font-bold text-[#0066FF]">{Number(generatedLink.price).toLocaleString()} ETB</span>
              </div>
            </div>

            {/* Escrow Link Box with Copy Button */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700">Escrow Link</label>
              <div className="flex items-center bg-[#F8FAFC] border border-slate-200 rounded-2xl p-1.5 pl-4 gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="bg-transparent text-xs text-slate-700 font-medium w-full outline-none"
                />
                <button
                  onClick={copyToClipboard}
                  className="bg-[#0066FF] hover:bg-[#0052cc] text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Button */}
          <div className="pb-6 pt-8">
            <Link
              href="/seller/dashboard"
              className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center transition-all active:scale-[0.98]"
            >
              <span>Back to dashboard</span>
            </Link>
          </div>

        </main>
      </div>
    );
  }

  // Figma Screen 2: Generate Secure Payment Link
  return (
    <div className="min-h-screen bg-[#F0F6FF] flex justify-center py-0 sm:py-8 font-sans">
      <main className="w-full max-w-md bg-white min-h-screen sm:min-h-[844px] sm:rounded-3xl shadow-xl flex flex-col justify-between p-6 relative">
        
        <div>
          {/* Header */}
          <div className="flex items-center gap-4 mb-6 pt-2">
            <Link
              href="/seller/dashboard"
              className="w-10 h-10 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold text-slate-900">Create Payment Link</h1>
          </div>

          {error && (
            <div className="p-3 mb-4 bg-red-50 text-red-600 rounded-xl text-xs font-medium border border-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Item Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Item Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Vintage Leather Jacket"
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent transition-all"
              />
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Price</label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="1"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="ETB 0.00"
                  className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Photos upload box */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Photos</label>
              <div
                onClick={() => setImageUrl(imageUrl ? "" : "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80")}
                className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[#F8FAFC] flex flex-col items-center justify-center gap-2"
              >
                {imageUrl ? (
                  <div className="flex flex-col items-center">
                    <img src={imageUrl} alt="Item" className="w-20 h-20 object-cover rounded-xl shadow-sm mb-1" />
                    <span className="text-xs text-[#0066FF] font-semibold">Photo added (Click to change)</span>
                  </div>
                ) : (
                  <>
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-[#0066FF] flex items-center justify-center">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">+ Add Photos</span>
                    <span className="text-[11px] text-slate-400">&lt;5 MB per file</span>
                  </>
                )}
              </div>
            </div>

            {/* Item Details */}
            <div className="pt-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">Item Details</h2>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent transition-all"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion & Clothing</option>
                    <option value="Shoes">Shoes & Sneakers</option>
                    <option value="Collectibles">Collectibles</option>
                    <option value="Generic">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700">Condition</label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0066FF] focus:border-transparent transition-all"
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Like New">Like New</option>
                    <option value="Gently Used">Gently Used</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Safety banner */}
            <div className="bg-[#EFF6FF] border border-blue-100 rounded-2xl p-3.5 flex items-start gap-3 mt-4">
              <ShieldCheck className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
              <p className="text-xs text-blue-900 leading-relaxed font-medium">
                Payments are held securely in escrow until delivery is confirmed.
              </p>
            </div>

            {/* Submit Button */}
            <div className="pt-4 pb-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span>Generate Secure Link</span>
                )}
              </button>
            </div>
          </form>
        </div>

      </main>
    </div>
  );
}
