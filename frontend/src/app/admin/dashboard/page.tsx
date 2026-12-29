import { auth } from "@/auth";
import { LogOut, ShieldCheck, AlertOctagon, Users, DollarSign, ChevronRight } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { VerifyKYCButton } from "./VerifyKYCButton";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function getAdminData(accessToken?: string) {
  if (!accessToken) return { disputes: [], kycs: [] };

  const headers = { Authorization: `Bearer ${accessToken}` };
  try {
    const [disputeRes, kycRes] = await Promise.all([
      fetch(`${API_URL}/admin/disputes`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/admin/kyc?status=PENDING`, { headers, cache: "no-store" }),
    ]);

    const disputeData = disputeRes.ok ? await disputeRes.json() : null;
    const kycData = kycRes.ok ? await kycRes.json() : null;

    return {
      disputes: Array.isArray(disputeData?.disputes) ? disputeData.disputes : [],
      kycs: Array.isArray(kycData?.kycs) ? kycData.kycs : [],
    };
  } catch {
    return { disputes: [], kycs: [] };
  }
}

export default async function AdminDashboard() {
  const session = await auth();

  if (!session || session.user?.role !== "ADMIN") {
    redirect("/login");
  }

  const { disputes, kycs } = await getAdminData(session.accessToken);
  const openDisputes = disputes.filter((d: any) => d.status === "OPEN");

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Top Navbar */}
      <nav className="bg-[#0F1E3A] text-white border-b border-slate-800/40 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <span className="font-semibold text-base tracking-tight block leading-none">
                  Safe-gebeya Admin
                </span>
                <span className="text-[11px] text-slate-300 tracking-wide">
                  Trust &amp; Escrow Operations
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                  Signed in
                </span>
                <strong className="text-xs font-mono font-medium text-slate-100">
                  {session.user?.phone}
                </strong>
              </div>
              <Link
                href="/api/auth/signout"
                title="Sign Out"
                className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg border border-transparent hover:border-white/15 transition-colors focus:outline-none focus:ring-2 focus:ring-white/30"
              >
                <LogOut className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="border-b border-slate-200/80 pb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor seller verification requests and active escrow disputes.
          </p>
        </div>

        {/* Three Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Pending KYC
              </span>
              <div className="h-9 w-9 bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center justify-center rounded-lg">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-slate-900 tabular-nums">{kycs.length}</p>
            <p className="text-xs text-slate-500 mt-1">Review seller verification documents.</p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Open Disputes
              </span>
              <div className="h-9 w-9 bg-rose-50 text-rose-700 border border-rose-200/80 flex items-center justify-center rounded-lg">
                <AlertOctagon className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-slate-900 tabular-nums">
              {openDisputes.length}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Arbitrate {openDisputes.length} open cases.
            </p>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Disputes
              </span>
              <div className="h-9 w-9 bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center rounded-lg">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <p className="text-2xl font-semibold text-slate-900 tabular-nums">{disputes.length}</p>
            <p className="text-xs text-slate-500 mt-1">All dispute logs in system.</p>
          </div>
        </div>

        {/* Pending Seller KYC Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#0F1E3A]" />
              <h2 className="text-lg font-semibold text-slate-900">Pending Seller KYC</h2>
            </div>
            <span className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md">
              {kycs.length} awaiting review
            </span>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl shadow-2xs overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Account Name</th>
                  <th className="px-6 py-3.5">Bank</th>
                  <th className="px-6 py-3.5">Account Number</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {kycs.map((kyc: any) => (
                  <tr key={kyc.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {kyc.bank_account_name}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                        {kyc.bank_code}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-700">
                      {kyc.bank_account_number}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <VerifyKYCButton kycId={kyc.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {kycs.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No pending KYC submissions.
              </div>
            )}
          </div>
        </section>

        {/* Dispute Arbitration Table */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <AlertOctagon className="h-5 w-5 text-rose-700" />
              <h2 className="text-lg font-semibold text-slate-900">Dispute Arbitration</h2>
            </div>
            <span className="text-xs font-medium text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-md">
              {disputes.length} total cases
            </span>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl shadow-2xs overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Dispute ID
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Reason
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Amount In Escrow
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {disputes.map((dispute: any) => {
                  const isOpen = dispute.status === "OPEN";
                  return (
                    <tr key={dispute.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-900">
                        {String(dispute.id).slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 text-slate-700 truncate max-w-[280px]">
                        {dispute.reason}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900 tabular-nums">
                        {Number(dispute.amount || 0).toLocaleString()} ETB
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                            isOpen
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {dispute.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/admin/disputes/${dispute.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E3A] hover:text-blue-700 transition-colors"
                        >
                          Review Case <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {disputes.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">
                No active disputes requiring arbitration.
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
