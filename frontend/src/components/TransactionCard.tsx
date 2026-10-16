"use client";

import { useState } from "react";
import { PackageCheck, UploadCloud, Loader2, Truck, CheckCircle2, AlertOctagon, Info } from "lucide-react";
import { apiClient } from "@/lib/api";

type TransactionStatus = "PENDING" | "FUNDS_SECURED" | "DELIVERED" | "RELEASED" | "DISPUTED";

interface TransactionProps {
  id: string;
  item_name: string;
  price: number;
  status: TransactionStatus;
  role: "BUYER" | "SELLER";
  onActionComplete?: () => void;
}

export default function TransactionCard({ id, item_name, price, status: initialStatus, role, onActionComplete }: TransactionProps) {
  const [status, setStatus] = useState<TransactionStatus>(initialStatus);
  const [loading, setLoading] = useState(false);
  const [showEvidenceUpload, setShowEvidenceUpload] = useState(false);
  const [evidenceUrl, setEvidenceUrl] = useState("");

  const statusColors = {
    PENDING: "bg-gray-500/10 text-gray-400 border-gray-500/20",
    FUNDS_SECURED: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    DELIVERED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    RELEASED: "bg-green-500/10 text-green-400 border-green-500/20",
    DISPUTED: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const statusLabels = {
    PENDING: "Pending Payment",
    FUNDS_SECURED: "Funds Secured",
    DELIVERED: "Item Delivered",
    RELEASED: "Funds Released",
    DISPUTED: "Disputed",
  };

  const handleMarkDelivered = async () => {
    if (!evidenceUrl) return;
    setLoading(true);
    try {
      await apiClient.post(`/escrow/${id}/fulfill`, { delivery_evidence_url: evidenceUrl });
      setStatus("DELIVERED");
      setShowEvidenceUpload(false);
      onActionComplete?.();
    } catch (error) {
      console.error("Failed to mark delivered", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReceipt = async () => {
    setLoading(true);
    try {
      await apiClient.post(`/escrow/${id}/confirm`);
      setStatus("RELEASED");
      onActionComplete?.();
    } catch (error) {
      console.error("Failed to confirm receipt", error);
    } finally {
      setLoading(false);
    }
  };

  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeEvidence, setDisputeEvidence] = useState("");

  const handleDispute = async () => {
    if (!disputeReason || !disputeEvidence) return;
    setLoading(true);
    try {
      await apiClient.post(`/escrow/${id}/dispute`, { reason: disputeReason });
      setStatus("DISPUTED");
      setShowDisputeForm(false);
      onActionComplete?.();
    } catch (error) {
      console.error("Failed to open dispute", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 transition-all hover:border-gray-700">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">{item_name}</h3>
          <p className="text-sm font-mono text-gray-500">TXN: {id.split("-")[0].toUpperCase()}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[status]}`}>
          {statusLabels[status]}
        </div>
      </div>

      <div className="flex justify-between items-end mb-6 pb-6 border-b border-gray-800">
        <div>
          <span className="text-sm text-gray-500 block mb-1">Amount</span>
          <span className="text-2xl font-bold text-white">{price.toLocaleString()} ETB</span>
        </div>
        
        {/* Progress Dots */}
        <div className="flex gap-2 items-center">
          <div className={`h-2 w-2 rounded-full ${status === 'PENDING' ? 'bg-gray-400' : 'bg-green-500'}`} />
          <div className={`h-0.5 w-4 ${['FUNDS_SECURED', 'DELIVERED', 'RELEASED', 'DISPUTED'].includes(status) ? 'bg-green-500' : 'bg-gray-800'}`} />
          <div className={`h-2 w-2 rounded-full ${['FUNDS_SECURED', 'DELIVERED', 'RELEASED', 'DISPUTED'].includes(status) ? (status === 'DISPUTED' ? 'bg-red-500' : 'bg-green-500') : 'bg-gray-800'}`} />
          <div className={`h-0.5 w-4 ${['DELIVERED', 'RELEASED', 'DISPUTED'].includes(status) ? (status === 'DISPUTED' ? 'bg-red-500' : 'bg-green-500') : 'bg-gray-800'}`} />
          <div className={`h-2 w-2 rounded-full ${['DELIVERED', 'RELEASED', 'DISPUTED'].includes(status) ? (status === 'DISPUTED' ? 'bg-red-500' : 'bg-green-500') : 'bg-gray-800'}`} />
          <div className={`h-0.5 w-4 ${['RELEASED', 'DISPUTED'].includes(status) ? (status === 'DISPUTED' ? 'bg-red-500' : 'bg-green-500') : 'bg-gray-800'}`} />
          <div className={`h-2 w-2 rounded-full ${['RELEASED', 'DISPUTED'].includes(status) ? (status === 'DISPUTED' ? 'bg-red-500' : 'bg-green-500') : 'bg-gray-800'}`} />
        </div>
      </div>

      {/* Action Area */}
      <div className="min-h-[60px] flex items-center justify-between">
        
        {/* Seller Actions */}
        {role === "SELLER" && status === "FUNDS_SECURED" && !showEvidenceUpload && (
          <div className="flex items-center justify-between w-full">
            <span className="text-sm text-blue-400 flex items-center gap-2">
              <Info className="h-4 w-4" /> Ready to ship
            </span>
            <button 
              onClick={() => setShowEvidenceUpload(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Mark as Delivered
            </button>
          </div>
        )}

        {role === "SELLER" && showEvidenceUpload && status === "FUNDS_SECURED" && (
          <div className="w-full bg-gray-950 p-4 rounded-xl border border-gray-800">
            <p className="text-sm text-gray-400 mb-3">Upload delivery evidence (Mock)</p>
            <div 
              className={`border border-dashed rounded-lg p-4 text-center transition-colors mb-4 ${evidenceUrl ? 'border-green-500 bg-green-500/10' : 'border-gray-700 cursor-pointer hover:border-gray-500'}`}
              onClick={() => setEvidenceUrl("https://example.com/mock-receipt.jpg")}
            >
              {evidenceUrl ? (
                <span className="text-green-500 text-sm font-medium flex items-center justify-center gap-2"><CheckCircle2 className="h-4 w-4"/> Uploaded</span>
              ) : (
                <span className="text-gray-500 text-sm flex items-center justify-center gap-2"><UploadCloud className="h-4 w-4"/> Click to mock upload</span>
              )}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowEvidenceUpload(false)} className="flex-1 bg-gray-800 text-white text-sm py-2 rounded-lg">Cancel</button>
              <button 
                onClick={handleMarkDelivered} 
                disabled={!evidenceUrl || loading}
                className="flex-1 bg-blue-600 text-white text-sm py-2 rounded-lg flex justify-center items-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit"}
              </button>
            </div>
          </div>
        )}

        {/* Buyer Actions */}
        {role === "BUYER" && status === "DELIVERED" && !showDisputeForm && (
          <div className="flex flex-col w-full gap-3">
            <p className="text-sm text-yellow-400 flex items-center gap-2">
              <Truck className="h-4 w-4" /> Seller marked as delivered.
            </p>
            <div className="flex gap-2">
              <button 
                onClick={handleConfirmReceipt}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-2 rounded-lg transition flex justify-center items-center"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Receipt"}
              </button>
              <button 
                onClick={() => setShowDisputeForm(true)}
                disabled={loading}
                className="bg-gray-800 hover:bg-red-900/50 hover:text-red-400 text-gray-400 text-sm font-medium px-4 py-2 rounded-lg transition flex justify-center items-center"
              >
                Report an Issue
              </button>
            </div>
          </div>
        )}

        {role === "BUYER" && status === "DELIVERED" && showDisputeForm && (
          <div className="w-full bg-gray-950 p-4 rounded-xl border border-red-500/30">
            <h4 className="text-red-400 text-sm font-bold mb-3 flex items-center gap-2"><AlertOctagon className="h-4 w-4" /> Report an Issue</h4>
            
            <textarea 
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder="Explain the issue (e.g. item damaged, missing parts)..."
              className="w-full bg-gray-900 border border-gray-800 rounded-lg p-3 text-sm text-white mb-3 focus:outline-none focus:border-red-500/50"
              rows={3}
            />

            <div 
              className={`border border-dashed rounded-lg p-4 text-center transition-colors mb-4 ${disputeEvidence ? 'border-red-500 bg-red-500/10' : 'border-gray-700 cursor-pointer hover:border-gray-500'}`}
              onClick={() => setDisputeEvidence("https://example.com/mock-dispute.jpg")}
            >
              {disputeEvidence ? (
                <span className="text-red-400 text-sm font-medium flex items-center justify-center gap-2"><CheckCircle2 className="h-4 w-4"/> Evidence Uploaded</span>
              ) : (
                <span className="text-gray-500 text-sm flex items-center justify-center gap-2"><UploadCloud className="h-4 w-4"/> Mock upload evidence</span>
              )}
            </div>

            <div className="flex gap-2">
              <button onClick={() => setShowDisputeForm(false)} className="flex-1 bg-gray-800 text-white text-sm py-2 rounded-lg">Cancel</button>
              <button 
                onClick={handleDispute} 
                disabled={!disputeReason || !disputeEvidence || loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded-lg flex justify-center items-center disabled:opacity-50"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit Dispute"}
              </button>
            </div>
          </div>
        )}

        {/* General States */}
        {status === "PENDING" && <span className="text-sm text-gray-500">Awaiting payment verification...</span>}
        {role === "BUYER" && status === "FUNDS_SECURED" && <span className="text-sm text-blue-400">Seller is preparing your order...</span>}
        {role === "SELLER" && status === "DELIVERED" && <span className="text-sm text-yellow-400">Awaiting buyer confirmation (7-day timer active)...</span>}
        {status === "RELEASED" && <span className="text-sm text-green-500 flex items-center gap-2"><CheckCircle2 className="h-4 w-4"/> Transaction complete</span>}
        {status === "DISPUTED" && <span className="text-sm text-red-500 flex items-center gap-2"><AlertOctagon className="h-4 w-4"/> Frozen for admin review</span>}

      </div>
    </div>
  );
}
