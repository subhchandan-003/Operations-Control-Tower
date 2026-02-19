'use client';
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import { SkeletonCard } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatCurrency, formatNumber, formatDateTime, statusColor } from '@/lib/utils';
import {
  IndianRupee, Package, TrendingUp, Clock, AlertTriangle, CheckCircle2,
  ArrowRight, FileText, RefreshCw
} from 'lucide-react';

type Tab = 'overview' | 'reconciliation';

export default function FinancePage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [reconciliation, setReconciliation] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, recRes] = await Promise.all([
        api.getFinanceOverview(),
        api.getReconciliation()
      ]);
      setOverview(ovRes.data);
      setReconciliation(recRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <DashboardLayout>
        <TopBar title="Finance" />
        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
      </DashboardLayout>
    );
  }

  const payoutStages = overview?.payoutByStatus || [];
  const lotsAwaitingDelivery = overview?.lotsAwaitingDelivery || 0;
  const lotsEligible = overview?.lotsEligibleForPayout || 0;
  const blockedByExceptions = overview?.blockedByExceptions || 0;
  const totalValue = overview?.totalValue || 0;

  return (
    <DashboardLayout>
      <TopBar title="Finance" subtitle="Payouts, settlements & reconciliation" onRefresh={fetchData}>
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
          {(['overview', 'reconciliation'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn('px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-all',
                tab === t ? 'bg-white dark:bg-gray-700 text-brand-600 shadow-sm' : 'text-gray-500'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </TopBar>

      <div className="p-4 sm:p-6">
        {tab === 'overview' ? (
          <div className="space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-2">
                  <IndianRupee className="w-5 h-5 text-green-600" />
                  <span className="text-xs text-gray-500">Total Pipeline Value</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalValue)}</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <span className="text-xs text-gray-500">Awaiting Delivery</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">{lotsAwaitingDelivery}</p>
                <p className="text-xs text-gray-400">lots</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-500" />
                  <span className="text-xs text-gray-500">Eligible for Settlement</span>
                </div>
                <p className="text-2xl font-bold text-green-600">{lotsEligible}</p>
                <p className="text-xs text-gray-400">lots</p>
              </div>
              <div className="card p-5">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <span className="text-xs text-gray-500">Blocked by Exceptions</span>
                </div>
                <p className="text-2xl font-bold text-red-600">{blockedByExceptions}</p>
                <p className="text-xs text-gray-400">lots</p>
              </div>
            </div>

            {/* Payout Pipeline */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4">Payout Pipeline</h3>
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {payoutStages.map((stage: any, i: number) => {
                  const colors: Record<string, string> = {
                    pending: 'bg-gray-100 border-gray-300 text-gray-700',
                    awaiting_delivery: 'bg-blue-50 border-blue-300 text-blue-700',
                    eligible: 'bg-green-50 border-green-300 text-green-700',
                    processing: 'bg-yellow-50 border-yellow-300 text-yellow-700',
                    settled: 'bg-green-100 border-green-400 text-green-800',
                    disputed: 'bg-red-50 border-red-300 text-red-700'
                  };
                  return (
                    <React.Fragment key={stage._id}>
                      {i > 0 && <ArrowRight className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                      <div className={cn('flex-1 p-4 rounded-lg border text-center', colors[stage._id] || 'bg-gray-50 border-gray-200')}>
                        <p className="text-xl font-bold">{stage.count || 0}</p>
                        <p className="text-xs capitalize mt-0.5">{stage._id?.replace(/_/g, ' ') || 'Unknown'}</p>
                        {stage.totalValue > 0 && (
                          <p className="text-[10px] mt-1">{formatCurrency(stage.totalValue)}</p>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-3">Payout Status by Hub</h3>
                {overview?.payoutByHub?.length > 0 ? (
                  <div className="space-y-3">
                    {overview.payoutByHub.map((hub: any) => (
                      <div key={hub._id} className="flex items-center justify-between">
                        <span className="text-sm">{hub.name || hub._id}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold">{formatCurrency(hub.totalValue || 0)}</span>
                          <span className="text-xs text-gray-400">{hub.count} lots</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No payout data</p>
                )}
              </div>

              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-3">Recent Settlements</h3>
                {overview?.recentSettlements?.length > 0 ? (
                  <div className="space-y-2">
                    {overview.recentSettlements.map((s: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-900/10 rounded">
                        <div>
                          <span className="font-mono text-xs text-brand-600">{s.lotId}</span>
                          <p className="text-xs text-gray-500">{s.buyerName || 'N/A'}</p>
                        </div>
                        <span className="text-sm font-bold text-green-700">{formatCurrency(s.amount || 0)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 text-center py-4">No recent settlements</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Reconciliation Tab */
          <div className="space-y-6">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" /> Reconciliation Summary
                </h3>
              </div>
              {reconciliation ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-blue-50 dark:bg-blue-900/10 rounded-lg">
                    <p className="text-3xl font-bold text-blue-700">{reconciliation.totalLots || 0}</p>
                    <p className="text-xs text-gray-500 mt-1">Total Lots in Period</p>
                  </div>
                  <div className="text-center p-6 bg-green-50 dark:bg-green-900/10 rounded-lg">
                    <p className="text-3xl font-bold text-green-700">{reconciliation.matchedCount || 0}</p>
                    <p className="text-xs text-gray-500 mt-1">Matched / Reconciled</p>
                  </div>
                  <div className="text-center p-6 bg-red-50 dark:bg-red-900/10 rounded-lg">
                    <p className="text-3xl font-bold text-red-700">{reconciliation.mismatchCount || 0}</p>
                    <p className="text-xs text-gray-500 mt-1">Mismatches</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">No reconciliation data available</p>
              )}
            </div>

            {reconciliation?.mismatches?.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-3">Mismatch Details</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Lot</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Expected</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Actual</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Difference</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {reconciliation.mismatches.map((m: any, i: number) => (
                        <tr key={i}>
                          <td className="px-4 py-2 font-mono text-brand-600">{m.lotId}</td>
                          <td className="px-4 py-2 capitalize">{m.type}</td>
                          <td className="px-4 py-2">{m.expected}</td>
                          <td className="px-4 py-2">{m.actual}</td>
                          <td className="px-4 py-2 font-bold text-red-600">{m.difference}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
