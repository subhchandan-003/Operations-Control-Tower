'use client';
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import { SkeletonCard, SkeletonList } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatNumber, formatDateTime, severityColor } from '@/lib/utils';
import {
  ShieldCheck, BarChart3, AlertTriangle, CheckCircle2,
  TrendingUp, TrendingDown, FileText, Star
} from 'lucide-react';

type Tab = 'overview' | 'compliance';

export default function QualityPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<any>(null);
  const [compliance, setCompliance] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, compRes] = await Promise.all([
        api.getQualityOverview(),
        api.getCompliance()
      ]);
      setOverview(ovRes.data);
      setCompliance(compRes.data);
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
        <TopBar title="Quality & Compliance" />
        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div>
      </DashboardLayout>
    );
  }

  const grades = overview?.gradeDistribution || [];
  const overrideRate = overview?.overrideRate || 0;
  const rejections = overview?.buyerRejections || [];
  const totalLots = grades.reduce((s: number, g: any) => s + (g.count || 0), 0);

  return (
    <DashboardLayout>
      <TopBar title="Quality & Compliance" subtitle="Grade distribution, rejections, compliance" onRefresh={fetchData}>
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
          {(['overview', 'compliance'] as Tab[]).map(t => (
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
              <div className="card p-4 text-center">
                <Star className="w-5 h-5 text-yellow-500 mx-auto" />
                <p className="text-2xl font-bold mt-1">{totalLots}</p>
                <p className="text-xs text-gray-500">Total Graded Lots</p>
              </div>
              <div className="card p-4 text-center">
                <p className="text-2xl font-bold text-brand-600">{grades.find((g: any) => g._id === 'A')?.count || 0}</p>
                <p className="text-xs text-gray-500">Grade A Lots</p>
                <div className="mt-1 h-1.5 bg-gray-100 rounded-full">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: `${totalLots ? ((grades.find((g: any) => g._id === 'A')?.count || 0) / totalLots * 100) : 0}%` }} />
                </div>
              </div>
              <div className="card p-4 text-center">
                <p className="text-2xl font-bold text-orange-500">{overrideRate.toFixed(1)}%</p>
                <p className="text-xs text-gray-500">Grade Override Rate</p>
              </div>
              <div className="card p-4 text-center">
                <p className="text-2xl font-bold text-red-500">{rejections.length}</p>
                <p className="text-xs text-gray-500">Buyer Rejections</p>
              </div>
            </div>

            {/* Grade Distribution */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4">Grade Distribution</h3>
              <div className="flex items-end gap-3 h-40">
                {['A', 'B', 'C', 'D', 'Reject'].map(grade => {
                  const count = grades.find((g: any) => g._id === grade)?.count || 0;
                  const pct = totalLots ? (count / totalLots * 100) : 0;
                  const colors: Record<string, string> = {
                    A: 'bg-green-500', B: 'bg-blue-500', C: 'bg-yellow-500', D: 'bg-orange-500', Reject: 'bg-red-500'
                  };
                  return (
                    <div key={grade} className="flex-1 flex flex-col items-center justify-end h-full">
                      <span className="text-xs font-bold mb-1">{count}</span>
                      <div className={cn('w-full rounded-t-md', colors[grade])} style={{ height: `${Math.max(pct, 2)}%` }} />
                      <span className="text-xs text-gray-500 mt-1">{grade}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Buyer Rejections */}
            {rejections.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" /> Recent Buyer Rejections
                </h3>
                <div className="space-y-2">
                  {rejections.slice(0, 10).map((r: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-lg">
                      <div>
                        <span className="font-mono text-sm text-brand-600">{r.lotId || 'N/A'}</span>
                        <p className="text-xs text-gray-500">{r.reason || 'No reason specified'}</p>
                      </div>
                      <span className="text-xs text-gray-400">{r.date ? formatDateTime(r.date) : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Compliance Tab */
          <div className="space-y-6">
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-500" /> Compliance Status by Hub
              </h3>
              {compliance?.hubs?.length > 0 ? (
                <div className="space-y-4">
                  {compliance.hubs.map((hub: any) => {
                    const score = hub.complianceScore || 0;
                    return (
                      <div key={hub._id || hub.name} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">{hub.name}</span>
                          <span className={cn(
                            'text-sm font-bold',
                            score >= 90 ? 'text-green-600' : score >= 70 ? 'text-yellow-600' : 'text-red-600'
                          )}>
                            {score}%
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
                          <div
                            className={cn('h-full rounded-full transition-all', score >= 90 ? 'bg-green-500' : score >= 70 ? 'bg-yellow-500' : 'bg-red-500')}
                            style={{ width: `${score}%` }}
                          />
                        </div>
                        {hub.gaps?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {hub.gaps.map((gap: string, i: number) => (
                              <span key={i} className="chip text-[10px]">{gap}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-10 h-10 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">All hubs compliant</p>
                </div>
              )}
            </div>

            {/* Checklist */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4" /> Compliance Checklist
              </h3>
              <div className="space-y-2">
                {['Food safety certification', 'Cold chain SOP documentation', 'Sensor calibration records', 'Temperature log audits', 'Staff training records', 'Pest control certificates', 'Equipment maintenance logs'].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className={cn(
                      'w-5 h-5 rounded border-2 flex items-center justify-center',
                      i < 4 ? 'border-green-500 bg-green-50' : 'border-gray-300'
                    )}>
                      {i < 4 && <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
                    </div>
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
