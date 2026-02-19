'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import KpiCard from '@/components/ui/KpiCard';
import HubCard from '@/components/ui/HubCard';
import ExceptionCard from '@/components/ui/ExceptionCard';
import { SkeletonCard, SkeletonKpi, SkeletonList } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { formatNumber, formatTime } from '@/lib/utils';
import {
  Building2, Package, Truck, AlertTriangle, Thermometer,
  Clock, TrendingUp, Activity, ShieldAlert, Ban
} from 'lucide-react';

export default function OverviewPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedHub, setSelectedHub] = useState<string>('');
  const router = useRouter();
  const { user } = useAuth();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.getOverview(selectedHub || undefined);
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch overview:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedHub]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, [fetchData]);

  const kpis = data?.kpis || {};
  const hubs = data?.hubs || [];
  const exceptions = data?.exceptions || [];
  const trips = data?.trips || [];

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <DashboardLayout>
      <TopBar
        title={`${greeting}, ${user?.name?.split(' ')[0] || 'Operator'}`}
        subtitle={`Network overview · ${now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`}
        onRefresh={fetchData}
      >
        {/* Hub Selector */}
        <select
          value={selectedHub}
          onChange={(e) => setSelectedHub(e.target.value)}
          className="input w-full sm:w-48 py-1.5 text-sm"
        >
          <option value="">All Hubs</option>
          {hubs.map((h: any) => (
            <option key={h._id} value={h._id}>{h.name}</option>
          ))}
        </select>
      </TopBar>

      <div className="p-4 sm:p-6 space-y-6">
        {/* KPI Strip */}
        <section>
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <SkeletonKpi key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <KpiCard
                title="Active Hubs"
                value={kpis.activeHubs || 0}
                subtitle={`of ${kpis.totalHubs} total`}
                icon={<Building2 className="w-4 h-4" />}
                color="success"
              />
              <KpiCard
                title="Intake Today"
                value={formatNumber(kpis.intakeToday || 0)}
                subtitle="lots received"
                icon={<Package className="w-4 h-4" />}
                color="info"
              />
              <KpiCard
                title="Dispatched"
                value={formatNumber(kpis.dispatchedToday || 0)}
                subtitle="lots shipped"
                icon={<Truck className="w-4 h-4" />}
                color="success"
              />
              <KpiCard
                title="Open Exceptions"
                value={kpis.openExceptions || 0}
                subtitle={`${kpis.criticalExceptions || 0} critical`}
                icon={<AlertTriangle className="w-4 h-4" />}
                color={kpis.criticalExceptions > 0 ? 'danger' : 'warning'}
              />
              <KpiCard
                title="Trips Active"
                value={kpis.tripsInTransit || 0}
                subtitle={`${kpis.tripsDelayed || 0} delayed`}
                icon={<Activity className="w-4 h-4" />}
                color={kpis.tripsDelayed > 0 ? 'warning' : 'info'}
              />
              <KpiCard
                title="Dispatch SLA"
                value={`${kpis.dispatchSla || 0}%`}
                subtitle={`${kpis.totalTripsToday || 0} trips today`}
                icon={<Clock className="w-4 h-4" />}
                color={kpis.dispatchSla >= 90 ? 'success' : kpis.dispatchSla >= 75 ? 'warning' : 'danger'}
              />
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Hub Status - Left 2/3 */}
          <section className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Hub Status</h3>
              <button onClick={() => router.push('/hubs')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                View all hubs →
              </button>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hubs.map((hub: any) => (
                  <HubCard
                    key={hub._id}
                    hub={hub}
                    onClick={() => router.push(`/hubs/${hub._id}`)}
                  />
                ))}
              </div>
            )}

            {/* Today's Trips */}
            <div className="card">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-gray-800">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Today&apos;s Trips</h3>
                <button onClick={() => router.push('/dispatch')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                  Dispatch board →
                </button>
              </div>
              {loading ? (
                <div className="p-5"><SkeletonList items={4} /></div>
              ) : trips.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">No trips scheduled for today</div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-800">
                  {trips.slice(0, 8).map((trip: any) => (
                    <div
                      key={trip._id}
                      className="flex items-center gap-4 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors"
                      onClick={() => router.push('/dispatch')}
                    >
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                        trip.status === 'completed' ? 'bg-green-500' :
                        trip.status === 'in_transit' ? 'bg-blue-500' :
                        trip.status === 'delayed' ? 'bg-red-500' :
                        trip.status === 'loading' ? 'bg-purple-500' : 'bg-gray-400'
                      }`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{trip.tripId}</span>
                          <span className="badge-muted">{trip.vehicleNumber}</span>
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          {trip.hubId?.name || 'Hub'} → {trip.route?.destination?.name || 'Destination'}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className={`text-xs font-medium ${
                          trip.status === 'completed' ? 'text-green-600' :
                          trip.status === 'delayed' ? 'text-red-600' :
                          trip.status === 'in_transit' ? 'text-blue-600' : 'text-gray-600'
                        }`}>
                          {trip.status.replace(/_/g, ' ')}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {trip.plannedDeparture ? formatTime(trip.plannedDeparture) : '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Exception Inbox - Right 1/3 */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                Exception Inbox
                {exceptions.length > 0 && (
                  <span className="ml-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs px-2 py-0.5 rounded-full">
                    {exceptions.length}
                  </span>
                )}
              </h3>
              <button onClick={() => router.push('/exceptions')} className="text-xs text-brand-600 hover:text-brand-700 font-medium">
                View all →
              </button>
            </div>

            <div className="card divide-y divide-gray-100 dark:divide-gray-800 max-h-[700px] overflow-y-auto">
              {loading ? (
                <div className="p-3"><SkeletonList items={6} /></div>
              ) : exceptions.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500">
                  <ShieldAlert className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  All clear! No open exceptions.
                </div>
              ) : (
                exceptions.map((exc: any) => (
                  <ExceptionCard
                    key={exc._id}
                    exception={exc}
                    compact
                    onClick={() => router.push(`/exceptions?id=${exc._id}`)}
                  />
                ))
              )}
            </div>

            {/* Quick Stats */}
            <div className="card p-4 space-y-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Quick Stats</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                    <Thermometer className="w-3.5 h-3.5 text-red-500" /> Temp Excursions
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{kpis.tempExcursions || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                    <Ban className="w-3.5 h-3.5 text-orange-500" /> Rejected Today
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{kpis.rejectedToday || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                    <Truck className="w-3.5 h-3.5 text-yellow-500" /> Trips Delayed
                  </span>
                  <span className="text-sm font-bold text-gray-900 dark:text-white">{kpis.tripsDelayed || 0}</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
