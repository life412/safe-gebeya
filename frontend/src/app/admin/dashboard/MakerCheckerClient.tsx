"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import { CheckCircle2, XCircle, Loader2, UserPlus, Shield, Trash2 } from "lucide-react";

interface Approval {
  id: string;
  action_type: string;
  target_id: string;
  resolution_action?: string;
  notes?: string;
  maker_id: string;
  maker_phone: string;
  checker_phone?: string;
  status: string;
}

interface CSOUser {
  id: string;
  phone: string;
  created_at: string;
}

export function MakerCheckerQueue({
  initialApprovals,
  currentUserId,
  isChecker,
}: {
  initialApprovals: Approval[];
  currentUserId: string;
  isChecker: boolean;
}) {
  const [approvals, setApprovals] = useState<Approval[]>(initialApprovals);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleReview = async (id: string, decision: "APPROVE" | "REJECT") => {
    setBusyId(id);
    setError("");
    try {
      const res = await apiClient.post(`/super-admin/approvals/${id}/review`, { decision });
      const updated = res.data?.approval;
      setApprovals((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...updated, status: updated?.status || decision } : a))
      );
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to review approval request.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          {isChecker ? "Checker Approval Queue" : "My Submitted Proposals"}
        </h2>
        <span className="text-xs text-slate-500">
          {isChecker
            ? "Approve or reject CSO proposals before execution"
            : "Proposals awaiting Super Admin sign-off"}
        </span>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-md px-3 py-2">
          {error}
        </div>
      )}

      <div className="bg-white border border-slate-200/90 rounded-lg shadow-2xs overflow-x-auto">
        <table className="w-full text-xs text-left text-slate-600">
          <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/70 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3">Action</th>
              <th className="px-6 py-3">Maker</th>
              <th className="px-6 py-3">Details / Notes</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Checker Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {approvals.map((item) => {
              const isPending = item.status === "PENDING";
              const isOwnRequest = item.maker_id === currentUserId;
              return (
                <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-6 py-3.5 font-semibold text-slate-900">
                    {item.action_type === "KYC_VERIFY" ? "KYC Verification" : "Dispute Resolution"}
                    {item.resolution_action && (
                      <span className="block text-[10px] font-mono text-slate-500 mt-0.5">
                        {item.resolution_action}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 font-mono text-slate-700">{item.maker_phone}</td>
                  <td className="px-6 py-3.5 text-slate-700 max-w-[260px] truncate">
                    {item.notes || item.target_id.slice(0, 8)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                        isPending
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : item.status === "APPROVED"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {isPending ? (
                      !isChecker ? (
                        <span className="text-[11px] text-slate-400">Awaiting Super Admin</span>
                      ) : isOwnRequest ? (
                        <span className="text-[11px] text-amber-700 font-medium">
                          Maker cannot self-approve
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => handleReview(item.id, "REJECT")}
                            disabled={busyId === item.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-50"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Reject
                          </button>
                          <button
                            onClick={() => handleReview(item.id, "APPROVE")}
                            disabled={busyId === item.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold bg-[#047857] hover:bg-[#065F46] text-white disabled:opacity-50"
                          >
                            {busyId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            Approve &amp; Execute
                          </button>
                        </div>
                      )
                    ) : (
                      <span className="text-[11px] text-slate-500 font-mono">
                        {item.checker_phone ? `By ${item.checker_phone}` : "Reviewed"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {approvals.length === 0 && (
          <div className="p-8 text-center text-xs text-slate-500">
            No Maker-Checker approval requests yet.
          </div>
        )}
      </div>
    </section>
  );
}

export function CSOManagementSection({ initialCSOs }: { initialCSOs: CSOUser[] }) {
  const [csos, setCsos] = useState<CSOUser[]>(initialCSOs);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleGrantCSO = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiClient.post("/super-admin/csos", { phone, password });
      const created = res.data?.user;
      if (created && !csos.some((c) => c.id === created.id)) {
        setCsos((prev) => [created, ...prev]);
      }
      setSuccess(res.data?.message || "CSO access granted.");
      setPhone("");
      setPassword("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to grant CSO access.");
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (id: string) => {
    try {
      await apiClient.delete(`/super-admin/csos/${id}`);
      setCsos((prev) => prev.filter((c) => c.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to revoke CSO access.");
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#162742]" />
          <h2 className="text-base font-semibold text-slate-900">
            Super Admin — CSO Access Management
          </h2>
        </div>
        <span className="text-xs text-slate-500">Grant or revoke Customer Support Officer access</span>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs space-y-4">
        <form onSubmit={handleGrantCSO} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="CSO Phone (+2519...)"
            className="bg-white border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#162742]/20"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (required if new user)"
            className="bg-white border border-slate-200 rounded-md px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#162742]/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 bg-[#162742] hover:bg-[#1E3458] text-white text-xs font-semibold px-4 py-2 rounded-md transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
            Grant CSO Access
          </button>
        </form>

        {error && <p className="text-xs text-rose-700">{error}</p>}
        {success && <p className="text-xs text-emerald-700">{success}</p>}

        <div className="border-t border-slate-100 pt-3">
          {csos.length === 0 ? (
            <p className="text-xs text-slate-500">No CSO staff accounts created yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {csos.map((cso) => (
                <div key={cso.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-semibold text-slate-900">{cso.phone}</span>
                    <span className="ml-2 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                      CSO (Maker)
                    </span>
                  </div>
                  <button
                    onClick={() => handleRevoke(cso.id)}
                    className="inline-flex items-center gap-1 text-rose-700 hover:text-rose-900 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
