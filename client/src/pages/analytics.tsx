'use client';
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import KpiCard from '@/components/ui/KpiCard';
import { SkeletonCard, SkeletonKpi } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatNumber, formatCurrency, formatDate } from '@/lib/utils';
import {
  BarChart3, TrendingUp, Package, Truck, AlertTriangle, Clock, Activity
} from 'lucide-react';

export default function AnalyticsPage() {
  const [trend, setTrend] = useState<any[]>([]);
  const [network, setNetwork] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('14');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [trendRes, netRes] = await Promise.all([
        api.getKpiTrend({ days: period }),
        api.getKpiNetwork()
      ]);
      setTrend(trendRes.data || []);
      setNetwork(netRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Build sparkline data from trend
  const sparkline = (key: string) => trend.map(t => t[key] || 0);

  return (
    <DashboardLayout>
      <TopBar title="Analytics" subtitle="KPI trends & network performance" onRefresh={fetchData}>
        <select
          className="input w-36 py-1.5 text-sm"
          value={period}
          onChange={e => setPeriod(e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="14">Last 14 days</option>
          <option value="30">Last 30 days</option>
        </select>
      </TopBar>

      <div className="p-4 sm:p-6 space-y-6">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <SkeletonKpi /><SkeletonKpi /><SkeletonKpi /><SkeletonKpi />
          </div>
        ) : (
          <>
            {/* Network KPIs */}
            {network && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <KpiCard
                  title="Total Throughput"
                  value={`${formatNumber(network.totalThroughput || 0)} lots`}
                  icon={<Package className="w-5 h-5 text-brand-500" />}
                  sparkline={sparkline('intakeCount')}
                />
                <KpiCard
                  title="Avg Dwell Time"
                  value={`${(network.avgDwellHours || 0).toFixed(1)}h`}
                  icon={<Clock className="w-5 h-5 text-blue-500" />}
                  sparkline={sparkline('avgDwellHours')}
                />
                <KpiCard
                  title="Dispatch SLA"
                  value={`${(network.dispatchSla || 0).toFixed(0)}%`}
                  icon={<Truck className="w-5 h-5 text-green-500" />}
                  sparkline={sparkline('dispatchOnTimePct')}
                  trend={network.dispatchSla >= 90 ? { value: network.dispatchSla, direction: 'up' as const } : { value: network.dispatchSla, direction: 'down' as const }}
                />
                <KpiCard
                  title="Exception Rate"
                  value={`${(network.exceptionRate || 0).toFixed(1)}%`}
                  icon={<AlertTriangle className="w-5 h-5 text-orange-500" />}
                  sparkline={sparkline('exceptionCount')}
                  trend={network.exceptionRate <= 5 ? { value: network.exceptionRate, direction: 'up' as const } : { value: network.exceptionRate, direction: 'down' as const }}
                />
              </div>
            )}

            {/* Trend Chart (Table Representation) */}
            <div className="card p-5">
              <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4" /> Daily Trends ({period} days)
              </h3>
              {trend.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Intake</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Dispatched</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Exceptions</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Dispatch SLA %</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Dwell (h)</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-gray-500">Visual</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {trend.map((day, i) => {
                        const maxIntake = Math.max(...trend.map(t => t.intakeCount || 0), 1);
                        return (
                          <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="px-3 py-2 text-xs font-medium">{formatDate(day.date)}</td>
                            <td className="px-3 py-2 text-xs text-right font-bold text-brand-600">{day.intakeCount || 0}</td>
                            <td className="px-3 py-2 text-xs text-right">{day.dispatchCount || 0}</td>
                            <td className="px-3 py-2 text-xs text-right">
                              <span className={cn((day.exceptionCount || 0) > 3 ? 'text-red-600 font-bold' : '')}>
                                {day.exceptionCount || 0}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-xs text-right">
                              <span className={cn(
                                'font-bold',
                                (day.dispatchOnTimePct || 0) >= 90 ? 'text-green-600' :
                                (day.dispatchOnTimePct || 0) >= 70 ? 'text-yellow-600' : 'text-red-600'
                              )}>
                                {(day.dispatchOnTimePct || 0).toFixed(0)}%
                              </span>
                            </td>
                            <td className="px-3 py-2 text-xs text-right">{(day.avgDwellHours || 0).toFixed(1)}</td>
                            <td className="px-3 py-2">
                              <div className="w-24 h-4 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-brand-400 rounded-full"
                                  style={{ width: `${((day.intakeCount || 0) / maxIntake) * 100}%` }}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-gray-500 text-center py-8">No trend data available. Run seed data to populate.</p>
              )}
            </div>

            {/* Hub Comparison */}
            {network?.hubBreakdown?.length > 0 && (
              <div className="card p-5">
                <h3 className="text-sm font-semibold mb-4">Hub Performance Comparison</h3>
                <div className="grid grid-cols-1 gap-3">
                  {network.hubBreakdown.map((hub: any) => (
                    <div key={hub._id} className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div className="sm:w-32">
                        <span className="text-sm font-medium">{hub.name}</span>
                      </div>
                      <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center text-xs">
                        <div>
                          <p className="font-bold text-brand-600">{hub.throughput || 0}</p>
                          <p className="text-gray-400">Throughput</p>
                        </div>
                        <div>
                          <p className={cn('font-bold', (hub.sla || 0) >= 90 ? 'text-green-600' : 'text-red-600')}>
                            {(hub.sla || 0).toFixed(0)}%
                          </p>
                          <p className="text-gray-400">SLA</p>
                        </div>
                        <div>
                          <p className="font-bold">{(hub.dwell || 0).toFixed(1)}h</p>
                          <p className="text-gray-400">Dwell</p>
                        </div>
                        <div>
                          <p className={cn('font-bold', (hub.exceptions || 0) > 2 ? 'text-red-600' : '')}>{hub.exceptions || 0}</p>
                          <p className="text-gray-400">Exceptions</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
