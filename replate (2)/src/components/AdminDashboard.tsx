import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useReplate } from '../context/ReplateContext';
import { formatINR } from '../lib/currency';
import { AdminPage, Report } from '../types/replate';

export function AdminDashboard({ page }: { page: AdminPage }) {
  const {
    user,
    isAdmin,
    allUsers,
    businesses,
    listings,
    allReservations,
    reports,
    signInWithGoogle,
    seedSampleMarketplace,
    adminVerifyBusiness,
    adminUpdateBusinessStatus,
    adminUpdateUserStatus,
    adminUpdateListingStatus,
    adminUpdateReport,
  } = useReplate();

  const [reportNote, setReportNote] = useState<Record<string, string>>({});
  const [searchTerm, setSearchTerm] = useState('');

  const platformStats = useMemo(() => {
    const customersCount = allUsers.filter((u) => u.role === 'customer').length;
    const businessesCount = businesses.length;
    const activeListingsCount = listings.filter((l) => l.status === 'active').length;
    const totalReservationsCount = allReservations.length;
    const completedRescues = allReservations.filter((r) => r.status === 'collected');
    const totalItemsRescued = completedRescues.reduce((acc, r) => acc + r.quantity, 0);
    const totalWastePreventedKg = Number((totalItemsRescued * 0.85).toFixed(1));
    return {
      customersCount,
      businessesCount,
      activeListingsCount,
      totalReservationsCount,
      completedCount: completedRescues.length,
      totalWastePreventedKg,
    };
  }, [allUsers, businesses, listings, allReservations]);

  if (!user || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#112217]/10 rounded-3xl p-10 space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#C9462B] mx-auto" />
          <h1 className="font-display text-2xl font-bold text-[#112217]">
            Admin Console Access Required
          </h1>
          <p className="text-sm text-[#112217]/70">
            Platform moderation, business verification, and user management are restricted to verified REPLATE administrators.
          </p>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="px-6 py-3 rounded-xl bg-[#1B7A43] text-white text-sm font-semibold hover:bg-[#145E33] cursor-pointer"
            >
              Sign In as Admin
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#112217]/10">
        <div>
          <span className="text-xs font-semibold text-[#1B7A43]">
            Platform Operations · Admin Console
          </span>
          <h1 className="font-display text-3xl font-bold text-[#112217] mt-1">
            REPLATE Governance & Moderation
          </h1>
        </div>

        <button
          type="button"
          onClick={() => seedSampleMarketplace()}
          className="px-4 py-2 rounded-xl border border-[#112217]/15 bg-white text-xs font-semibold hover:border-[#1B7A43] cursor-pointer"
        >
          Sync Initial Sample Catalog
        </button>
      </div>

      {/* DASHBOARD OVERVIEW */}
      {page === 'dashboard' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Registered Users</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {allUsers.length}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Businesses</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {platformStats.businessesCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Active Listings</p>
              <p className="font-mono-num text-2xl font-bold text-[#1B7A43] mt-1">
                {platformStats.activeListingsCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Reservations</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {platformStats.totalReservationsCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Completed Rescues</p>
              <p className="font-mono-num text-2xl font-bold text-[#112217] mt-1">
                {platformStats.completedCount}
              </p>
            </div>
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-4">
              <p className="text-xs text-[#112217]/60">Waste Prevented</p>
              <p className="font-mono-num text-2xl font-bold text-[#C9462B] mt-1">
                {platformStats.totalWastePreventedKg} kg
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#112217]">
                Pending Business Verifications
              </h2>
              {businesses.filter((b) => !b.verified).length === 0 ? (
                <p className="text-sm text-[#112217]/65">
                  All registered businesses are verified.
                </p>
              ) : (
                <div className="divide-y divide-[#112217]/8">
                  {businesses
                    .filter((b) => !b.verified)
                    .map((b) => (
                      <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-semibold text-sm text-[#112217]">{b.name}</p>
                          <p className="text-xs text-[#112217]/60">
                            {b.category} · {b.neighborhood}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => adminVerifyBusiness(b.id, true)}
                          className="px-3 py-1.5 rounded-lg bg-[#1B7A43] text-white text-xs font-semibold cursor-pointer"
                        >
                          Verify Store
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#112217]/10 rounded-2xl p-6 space-y-3">
              <h2 className="font-display text-lg font-bold text-[#112217]">
                Open Complaints & Reports ({reports.filter((r) => r.status === 'open').length})
              </h2>
              {reports.filter((r) => r.status === 'open').length === 0 ? (
                <p className="text-sm text-[#112217]/65">No unresolved reports right now.</p>
              ) : (
                <div className="divide-y divide-[#112217]/8">
                  {reports
                    .filter((r) => r.status === 'open')
                    .slice(0, 4)
                    .map((rpt) => (
                      <div key={rpt.id} className="py-3">
                        <p className="text-sm font-semibold text-[#112217]">
                          {rpt.targetType}: {rpt.targetName}
                        </p>
                        <p className="text-xs text-[#112217]/65 mt-0.5">
                          {rpt.reason} — {rpt.details}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* USERS MANAGEMENT */}
      {page === 'users' && (
        <div className="space-y-4">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search users by name or neighborhood..."
            className="w-full max-w-sm px-4 py-2.5 rounded-xl bg-white border border-[#112217]/15 text-sm"
          />
          <div className="bg-white border border-[#112217]/10 rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#112217]/10 text-xs text-[#112217]/60">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">User</th>
                  <th className="py-3.5 px-4 font-semibold">Role</th>
                  <th className="py-3.5 px-4 font-semibold">Neighborhood</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Points</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Rescued</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#112217]/8">
                {allUsers
                  .filter((u) =>
                    `${u.displayName} ${u.neighborhood}`.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((u) => (
                    <tr key={u.uid}>
                      <td className="py-3.5 px-4 font-semibold">{u.displayName}</td>
                      <td className="py-3.5 px-4 capitalize">{u.role}</td>
                      <td className="py-3.5 px-4 text-[#112217]/70">{u.neighborhood}</td>
                      <td className="py-3.5 px-4 font-mono-num text-right">{u.points}</td>
                      <td className="py-3.5 px-4 font-mono-num text-right">{u.totalRescued}</td>
                      <td className="py-3.5 px-4 capitalize font-medium">{u.status}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            adminUpdateUserStatus(
                              u.uid,
                              u.status === 'active' ? 'suspended' : 'active'
                            )
                          }
                          className="px-3 py-1 rounded-lg border border-[#112217]/15 text-xs font-semibold cursor-pointer"
                        >
                          {u.status === 'active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BUSINESSES VERIFICATION & MANAGEMENT */}
      {page === 'businesses' && (
        <div className="bg-white border border-[#112217]/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#112217]/10 text-xs text-[#112217]/60">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Business Name</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Neighborhood</th>
                <th className="py-3.5 px-4 font-semibold">Verified</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#112217]/8">
              {businesses.map((b) => (
                <tr key={b.id}>
                  <td className="py-3.5 px-4 font-semibold">{b.name}</td>
                  <td className="py-3.5 px-4">{b.category}</td>
                  <td className="py-3.5 px-4 text-[#112217]/70">{b.neighborhood}</td>
                  <td className="py-3.5 px-4">
                    {b.verified ? (
                      <span className="text-xs font-semibold text-[#1B7A43] inline-flex items-center gap-1">
                        <ShieldCheck className="w-4 h-4" /> Verified
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#C9462B]">Pending</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 capitalize">{b.status}</td>
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => adminVerifyBusiness(b.id, !b.verified)}
                      className="px-3 py-1 rounded-lg bg-[#1B7A43] text-white text-xs font-semibold cursor-pointer"
                    >
                      {b.verified ? 'Revoke Verify' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        adminUpdateBusinessStatus(
                          b.id,
                          b.status === 'suspended' ? 'active' : 'suspended'
                        )
                      }
                      className="px-3 py-1 rounded-lg border border-[#112217]/15 text-xs font-semibold cursor-pointer"
                    >
                      {b.status === 'suspended' ? 'Restore' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* LISTINGS MODERATION */}
      {page === 'listings' && (
        <div className="bg-white border border-[#112217]/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#112217]/10 text-xs text-[#112217]/60">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Listing</th>
                <th className="py-3.5 px-4 font-semibold">Business</th>
                <th className="py-3.5 px-4 font-semibold text-right">Price</th>
                <th className="py-3.5 px-4 font-semibold text-right">Qty</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#112217]/8">
              {listings.map((lst) => (
                <tr key={lst.id}>
                  <td className="py-3.5 px-4 font-semibold">{lst.title}</td>
                  <td className="py-3.5 px-4 text-[#112217]/70">{lst.businessName}</td>
                  <td className="py-3.5 px-4 font-mono-num text-right">
                    {formatINR(lst.discountedPrice)}
                  </td>
                  <td className="py-3.5 px-4 font-mono-num text-right">
                    {lst.quantityAvailable}
                  </td>
                  <td className="py-3.5 px-4 capitalize">{lst.status.replace('_', ' ')}</td>
                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() =>
                        adminUpdateListingStatus(
                          lst.id,
                          lst.status === 'active' ? 'paused' : 'active'
                        )
                      }
                      className="px-3 py-1 rounded-lg border border-[#112217]/15 text-xs font-semibold cursor-pointer"
                    >
                      {lst.status === 'active' ? 'Pause' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => adminUpdateListingStatus(lst.id, 'removed')}
                      className="px-3 py-1 rounded-lg text-[#C9462B] border border-[#C9462B]/35 text-xs font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* PLATFORM RESERVATIONS */}
      {page === 'reservations' && (
        <div className="bg-white border border-[#112217]/10 rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#112217]/10 text-xs text-[#112217]/60">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Code</th>
                <th className="py-3.5 px-4 font-semibold">Item</th>
                <th className="py-3.5 px-4 font-semibold">Business</th>
                <th className="py-3.5 px-4 font-semibold">Customer</th>
                <th className="py-3.5 px-4 font-semibold text-right">Total</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#112217]/8">
              {allReservations.map((r) => (
                <tr key={r.id}>
                  <td className="py-3.5 px-4 font-mono-num font-bold text-[#1B7A43]">
                    {r.orderCode}
                  </td>
                  <td className="py-3.5 px-4 font-medium">
                    {r.quantity} × {r.listingTitle}
                  </td>
                  <td className="py-3.5 px-4 text-[#112217]/70">{r.businessName}</td>
                  <td className="py-3.5 px-4 text-[#112217]/70">{r.customerName}</td>
                  <td className="py-3.5 px-4 font-mono-num text-right">
                    {formatINR(r.totalPrice)}
                  </td>
                  <td className="py-3.5 px-4 capitalize font-medium">
                    {r.status.replace(/_/g, ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPLAINTS & REPORTS */}
      {page === 'reports' && (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="bg-white border border-[#112217]/10 rounded-2xl p-10 text-center text-sm text-[#112217]/65">
              No reports or complaints submitted.
            </div>
          ) : (
            reports.map((rpt: Report) => (
              <div
                key={rpt.id}
                className="bg-white border border-[#112217]/10 rounded-2xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-[#C9462B] uppercase">
                      {rpt.targetType} report · {rpt.status}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#112217] mt-0.5">
                      {rpt.targetName} — {rpt.reason}
                    </h3>
                    <p className="text-xs text-[#112217]/65 mt-0.5">
                      Reported by {rpt.reporterName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        adminUpdateReport(
                          rpt.id,
                          'resolved',
                          reportNote[rpt.id] ?? rpt.adminNote ?? 'Resolved by admin'
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-[#1B7A43] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Resolve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        adminUpdateReport(
                          rpt.id,
                          'dismissed',
                          reportNote[rpt.id] ?? rpt.adminNote ?? 'Dismissed'
                        )
                      }
                      className="px-3 py-1.5 rounded-lg border border-[#112217]/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Dismiss</span>
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#112217]/80">{rpt.details}</p>
                <input
                  type="text"
                  placeholder="Add moderation note..."
                  value={reportNote[rpt.id] ?? rpt.adminNote}
                  onChange={(e) =>
                    setReportNote((prev) => ({ ...prev, [rpt.id]: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F2F7F1] border border-[#112217]/12 text-xs"
                />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
