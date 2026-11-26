"use client";

import { useState, useEffect } from "react";
import { Link2, Check, Copy } from "lucide-react";

export default function CopyLinkButton({ sellerId }: { sellerId: string }) {
  const [copied, setCopied] = useState(false);
  const [storeUrl, setStoreUrl] = useState("");

  useEffect(() => {
    // Dynamically get the base URL based on where the app is running
    setStoreUrl(`${window.location.origin}/store/${sellerId}`);
  }, [sellerId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!storeUrl) return null;

  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4 flex items-center justify-between gap-4 mt-4">
      <div className="flex items-center gap-3 overflow-hidden">
        <Link2 className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <span className="text-gray-300 truncate font-mono text-sm">{storeUrl}</span>
      </div>
      <button
        onClick={handleCopy}
        className="flex-shrink-0 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors flex items-center gap-2"
      >
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span className="text-sm font-medium">{copied ? "Copied!" : "Copy"}</span>
      </button>
    </div>
  );
}
