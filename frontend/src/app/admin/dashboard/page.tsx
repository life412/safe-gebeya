import { auth } from "@/auth";
import {
  LogOut,
  ShieldCheck,
  ClipboardList,
  Gavel,
  Landmark,
  Phone,
  Users,
  ShoppingBag,
  Store,
  CheckSquare,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { VerifyKYCButton } from "./VerifyKYCButton";
import { MakerCheckerQueue, CSOManagementSection } from "./MakerCheckerClient";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

async function getAdminData(accessToken?: string, isSuperAdmin?: boolean) {
  if (!accessToken) {
    return { stats: null, disputes: [], kycs: [], approvals: [], csos: [] };
  }

  const headers = { Authorization: `Bearer ${accessToken}` };
  try {
    const requests: Promise<Response>[] = [
      fetch(`${API_URL}/admin/stats`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/admin/disputes`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/admin/kyc?status=PENDING`, { headers, cache: "no-store" }),
      fetch(`${API_URL}/admin/approvals`, { headers, cache: "no-store" }),
    ];

    if (isSuperAdmin) {
      requests.push(fetch(`${API_URL}/super-admin/users`, { headers, cache: "no-store" }));
    }

    const [statsRes, disputeRes, kycRes, approvalRes, usersRes] = await Promise.all(requests);

    const stats = statsRes.ok ? await statsRes.json() : null;
    const disputeData = disputeRes.ok ? await disputeRes.json() : null;
    const kycData = kycRes.ok ? await kycRes.json() : null;
    const approvalData = approvalRes.ok ? await approvalRes.json() : null;
    const usersData = usersRes && usersRes.ok ? await usersRes.json() : null;

    return {
      stats,
      disputes: Array.isArray(disputeData?.disputes) ? disputeData.disputes : [],
      kycs: Array.isArray(kycData?.kycs) ? kycData.kycs : [],
      approvals: Array.isArray(approvalData?.approvals) ? approvalData.approvals : [],
      csos: Array.isArray(usersData?.csos) ? usersData.csos : [],
    };
  } catch {
    return { stats: null, disputes: [], kycs: [], approvals: [], csos: [] };
  }
}

export default async function AdminDashboard() {
  const session = await auth();
  const role = session?.user?.role;

  if (!session || (role !== "ADMIN" && role !== "CSO" && role !== "SUPER_ADMIN")) {
    redirect("/login");
  }

  const isSuperAdmin = role === "SUPER_ADMIN" || role === "ADMIN";
  const { stats, disputes, kycs, approvals, csos } = await getAdminData(
    session.accessToken,
    isSuperAdmin
  );
  const openDisputes = disputes.filter((d: any) => d.status === "OPEN");
  const myProposals = approvals.filter((a: any) => a.maker_id === session.user.id);
  const pendingApprovalsCount = approvals.filter((a: any) => a.status === "PENDING").length;

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900">
      {/* Top Navbar */}
      <nav className="bg-[#162742] text-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-md bg-white/10 border border-white/15 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
              <span className="font-semibold text-sm tracking-tight">
                {isSuperAdmin ? "Safe-gebeya Super Admin" : "Safe-gebeya CSO"}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-slate-100">
                {isSuperAdmin ? "Checker" : "Maker"}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-200 font-mono">
                <Phone className="h-3.5 w-3.5 text-slate-300" />
                <span>{session.user?.phone}</span>
              </div>
              <Link
                href="/api/auth/signout"
                title="Sign Out"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            {isSuperAdmin ? "Super Admin Governance Console" : "CSO Operations Workspace"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isSuperAdmin
              ? "Platform user metrics, Maker-Checker final approvals, and CSO staff access control."
              : "Review pending seller KYC documents and submit dispute arbitration proposals."}
          </p>
        </div>

        {/* ============================================================
            SUPER ADMIN VIEW (Governance, Stats, Checker Queue, CSO Mgmt)
            ============================================================ */}
        {isSuperAdmin ? (
          <>
            {/* Platform User Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    TOTAL USERS
                  </span>
                  <Users className="h-4 w-4 text-[#162742]" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats?.total_users ?? 0}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    BUYERS
                  </span>
                  <ShoppingBag className="h-4 w-4 text-emerald-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats?.total_buyers ?? 0}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    SELLERS
                  </span>
                  <Store className="h-4 w-4 text-amber-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats?.total_sellers ?? 0}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-4 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    ACTIVE CSOs
                  </span>
                  <CheckSquare className="h-4 w-4 text-slate-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {stats?.total_csos ?? 0}
                </p>
              </div>
            </div>

            {/* Governance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    AWAITING CHECKER SIGN-OFF
                  </span>
                  <Clock className="h-4 w-4 text-amber-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {pendingApprovalsCount}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    PENDING KYC
                  </span>
                  <ClipboardList className="h-4 w-4 text-slate-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{kycs.length}</p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    OPEN DISPUTES
                  </span>
                  <Gavel className="h-4 w-4 text-rose-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {openDisputes.length}
                </p>
              </div>
            </div>

            {/* Checker Approval Queue */}
            <MakerCheckerQueue
              initialApprovals={approvals}
              currentUserId={session.user.id}
              isChecker={true}
            />

            {/* CSO Access Management */}
            <CSOManagementSection initialCSOs={csos} />

            {/* Disputes Oversight (Inspect evidence before approving) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Dispute Oversight</h2>
                <span className="text-xs text-slate-500">
                  Inspect evidence for cases in the Checker Queue
                </span>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg shadow-2xs overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-600">
                  <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/70 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Dispute ID</th>
                      <th className="px-6 py-3">Reason</th>
                      <th className="px-6 py-3 text-right">Amount In Escrow (ETB)</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Evidence</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {disputes.map((dispute: any) => {
                      const isOpen = dispute.status === "OPEN";
                      const isResolved = dispute.status === "RESOLVED";
                      return (
                        <tr key={dispute.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-6 py-3.5 font-mono font-medium text-slate-800">
                            {String(dispute.id).slice(0, 8).toUpperCase()}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700 truncate max-w-[300px]">
                            {dispute.reason}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                            {Number(dispute.amount || 0).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                                isOpen
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : isResolved
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {dispute.status === "OPEN"
                                ? "Open"
                                : dispute.status === "RESOLVED"
                                ? "Resolved"
                                : dispute.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <Link
                              href={`/admin/disputes/${dispute.id}`}
                              className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition-colors"
                            >
                              Inspect Evidence
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {disputes.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-500">No disputes logged.</div>
                )}
              </div>
            </section>
          </>
        ) : (
          /* ============================================================
             CSO VIEW (Maker: KYC Proposals, Dispute Review, My Proposals)
             ============================================================ */
          <>
            {/* CSO Operations Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    PENDING KYC
                  </span>
                  <ClipboardList className="h-4 w-4 text-amber-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{kycs.length}</p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    OPEN DISPUTES
                  </span>
                  <Gavel className="h-4 w-4 text-rose-700" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {openDisputes.length}
                </p>
              </div>

              <div className="bg-white border border-slate-200/90 rounded-lg p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    MY PROPOSALS
                  </span>
                  <Landmark className="h-4 w-4 text-slate-600" />
                </div>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {myProposals.length}
                </p>
              </div>
            </div>

            {/* Pending Seller KYC Table */}
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Pending Seller KYC</h2>

              <div className="bg-white border border-slate-200/90 rounded-lg shadow-2xs overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-600">
                  <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/70 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Account Name</th>
                      <th className="px-6 py-3">Bank</th>
                      <th className="px-6 py-3">Account Number</th>
                      <th className="px-6 py-3">Document</th>
                      <th className="px-6 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {kycs.map((kyc: any) => (
                      <tr key={kyc.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">
                          {kyc.bank_account_name}
                        </td>
                        <td className="px-6 py-3.5 text-slate-600">{kyc.bank_code}</td>
                        <td className="px-6 py-3.5 font-mono text-slate-700">
                          {kyc.bank_account_number}
                        </td>
                        <td className="px-6 py-3.5">
                          {kyc.document_url ? (
                            <a
                              href={kyc.document_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-medium text-[#162742] underline hover:text-blue-700"
                            >
                              View ID
                            </a>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <VerifyKYCButton kycId={kyc.id} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {kycs.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No pending KYC submissions.
                  </div>
                )}
              </div>
            </section>

            {/* Dispute Arbitration Table */}
            <section className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900">Dispute Arbitration</h2>

              <div className="bg-white border border-slate-200/90 rounded-lg shadow-2xs overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-600">
                  <thead className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/70 border-b border-slate-200">
                    <tr>
                      <th scope="col" className="px-6 py-3">
                        Dispute ID
                      </th>
                      <th scope="col" className="px-6 py-3">
                        Reason
                      </th>
                      <th scope="col" className="px-6 py-3 text-right">
                        Amount In Escrow (ETB)
                      </th>
                      <th scope="col" className="px-6 py-3">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {disputes.map((dispute: any) => {
                      const isOpen = dispute.status === "OPEN";
                      const isResolved = dispute.status === "RESOLVED";
                      return (
                        <tr key={dispute.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-6 py-3.5 font-mono font-medium text-slate-800">
                            {String(dispute.id).slice(0, 8).toUpperCase()}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700 truncate max-w-[300px]">
                            {dispute.reason}
                          </td>
                          <td className="px-6 py-3.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                            {Number(dispute.amount || 0).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-6 py-3.5">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                                isOpen
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : isResolved
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {dispute.status === "OPEN"
                                ? "Open"
                                : dispute.status === "RESOLVED"
                                ? "Resolved"
                                : dispute.status}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 text-right">
                            <Link
                              href={`/admin/disputes/${dispute.id}`}
                              className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-2xs transition-colors"
                            >
                              Review Case
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {disputes.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-500">
                    No active disputes requiring arbitration.
                  </div>
                )}
              </div>
            </section>

            {/* My Submitted Proposals (Read-only status for CSO) */}
            <MakerCheckerQueue
              initialApprovals={myProposals}
              currentUserId={session.user.id}
              isChecker={false}
            />
          </>
        )}
      </main>
    </div>
  );
}
