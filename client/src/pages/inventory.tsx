'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import { SkeletonTable } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, timeAgo, statusColor, severityColor } from '@/lib/utils';
import { Package, ChevronRight } from 'lucide-react';

export default function InventoryPage() {
  const [lots, setLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ hubId: '', status: '', grade: '', riskLevel: '', search: '' });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const router = useRouter();

  const fetchLots = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      params.page = String(pagination.page);
      const res = await api.getLots(params);
      setLots(res.data);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLots(); }, [filters, pagination.page]);

  return (
    <DashboardLayout>
      <TopBar title="Inventory" subtitle={`${pagination.total} lots across all hubs`} onRefresh={fetchLots} />
      <div className="p-4 sm:p-6 space-y-4">
        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            placeholder="Search lots, farmers, commodities..."
            className="input w-full sm:w-64 py-1.5 text-sm"
            value={filters.search}
            onChange={e => setFilters({ ...filters, search: e.target.value })}
          />
          <select className="input w-full sm:w-32 py-1.5 text-sm" value={filters.grade} onChange={e => setFilters({ ...filters, grade: e.target.value })}>
            <option value="">All Grades</option>
            {['A', 'B', 'C', 'pending', 'rejected'].map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <select className="input w-full sm:w-36 py-1.5 text-sm" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Status</option>
            {['intake', 'grading', 'stored', 'allocated', 'dispatched', 'delivered', 'rejected'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-full sm:w-32 py-1.5 text-sm" value={filters.riskLevel} onChange={e => setFilters({ ...filters, riskLevel: e.target.value })}>
            <option value="">All Risk</option>
            {['low', 'medium', 'high', 'critical'].map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>

        {/* Table */}
        {loading ? <SkeletonTable rows={10} /> : (
          <div className="card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Lot ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Hub</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Commodity</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Farmer</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Grade</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Qty</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Risk</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Payout</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Age</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {lots.map((lot: any) => (
                  <tr key={lot._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 cursor-pointer" onClick={() => router.push(`/hubs/${lot.hubId?._id || lot.hubId}`)}>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-brand-600">{lot.lotId}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{lot.hubId?.code || '—'}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{lot.commodity}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{lot.farmerName}</td>
                    <td className="px-4 py-3">
                      <span className={cn('badge', lot.grade === 'A' ? 'bg-green-100 text-green-700' : lot.grade === 'B' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700')}>
                        {lot.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium">{lot.quantity} {lot.unit}</td>
                    <td className="px-4 py-3"><span className={cn('text-xs font-medium', statusColor(lot.status))}>{lot.status}</span></td>
                    <td className="px-4 py-3"><span className={severityColor(lot.shelfLife?.riskLevel || 'low')}>{lot.shelfLife?.riskLevel || 'low'}</span></td>
                    <td className="px-4 py-3"><span className={cn('text-xs', statusColor(lot.payoutStatus))}>{lot.payoutStatus}</span></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{timeAgo(lot.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lots.length === 0 && <div className="p-8 text-center text-sm text-gray-500">No lots found</div>}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Page {pagination.page} of {pagination.pages} ({pagination.total} lots)</span>
            <div className="flex gap-2">
              <button className="btn-secondary text-sm" disabled={pagination.page <= 1} onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}>Previous</button>
              <button className="btn-secondary text-sm" disabled={pagination.page >= pagination.pages} onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}>Next</button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
