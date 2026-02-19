'use client';
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import Drawer from '@/components/ui/Drawer';
import { SkeletonList, SkeletonCard } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatDateTime, timeAgo, severityColor, statusColor, formatNumber } from '@/lib/utils';
import {
  Truck, Package, Clock, AlertTriangle, MapPin, ChevronRight,
  ThermometerSnowflake, CheckCircle2, XCircle, Calendar, BarChart3
} from 'lucide-react';

type ViewMode = 'board' | 'timeline';

export default function DispatchPage() {
  const [board, setBoard] = useState<any>(null);
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>('board');
  const [selectedTrip, setSelectedTrip] = useState<any>(null);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [boardRes, tripsRes] = await Promise.all([
        api.getDispatchBoard(),
        api.getTrips({ date: dateFilter })
      ]);
      setBoard(boardRes.data);
      setTrips(tripsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openTrip = async (id: string) => {
    try {
      const res = await api.getTrip(id);
      setSelectedTrip(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <TopBar title="Dispatch Board" />
        <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </DashboardLayout>
    );
  }

  const readySlots = board?.readySlots || [];
  const atRiskLots = board?.atRiskLots || [];
  const hubReadiness = board?.hubReadiness || [];

  return (
    <DashboardLayout>
      <TopBar title="Dispatch Board" subtitle="Air-traffic control for dispatches" onRefresh={fetchData}>
        <div className="flex items-center gap-3">
          <input
            type="date"
            className="input py-1.5 text-sm"
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
          />
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            {(['board', 'timeline'] as ViewMode[]).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn('px-3 py-1 text-xs font-medium rounded-md transition-all capitalize',
                  view === v ? 'bg-white dark:bg-gray-700 text-brand-600 shadow-sm' : 'text-gray-500'
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </TopBar>

      <div className="p-4 sm:p-6">
        {view === 'board' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Trips Column */}
            <div className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <Truck className="w-4 h-4" /> Today&apos;s Trips ({trips.length})
              </h3>
              <div className="space-y-2">
                {trips.length === 0 ? (
                  <div className="card p-8 text-center">
                    <Truck className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No trips scheduled</p>
                  </div>
                ) : (
                  trips.map(trip => (
                    <div
                      key={trip._id}
                      onClick={() => openTrip(trip._id)}
                      className="card p-4 cursor-pointer hover:shadow-md transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-sm font-bold text-brand-600">{trip.tripId}</span>
                        <span className={cn('badge', statusColor(trip.status))}>{trip.status.replace(/_/g, ' ')}</span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                        <MapPin className="w-3 h-3" />
                        <span>{trip.originHub?.name || 'Unknown'}</span>
                        <ChevronRight className="w-3 h-3" />
                        <span>{trip.route?.destination || trip.buyerName || 'TBD'}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Package className="w-3 h-3" /> {trip.lots?.length || 0} lots
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {trip.scheduledDeparture ? formatDateTime(trip.scheduledDeparture) : 'Not scheduled'}
                        </span>
                        {trip.vehicle?.isReefer && (
                          <span className="flex items-center gap-1 text-blue-600">
                            <ThermometerSnowflake className="w-3 h-3" /> Reefer
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Right Panel */}
            <div className="lg:col-span-7 space-y-6">
              {/* Hub Readiness */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" /> Hub Readiness
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {hubReadiness.map((hub: any) => (
                    <div key={hub._id} className="card p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold">{hub.name}</span>
                        <span className={cn(
                          'w-2.5 h-2.5 rounded-full',
                          hub.lotsReadyForDispatch > 0 ? 'bg-green-400' : 'bg-gray-300'
                        )} />
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                          <p className="text-lg font-bold text-brand-600">{hub.lotsReadyForDispatch || 0}</p>
                          <p className="text-[10px] text-gray-500">Ready</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-orange-500">{hub.lotsInAllocation || 0}</p>
                          <p className="text-[10px] text-gray-500">Allocating</p>
                        </div>
                        <div>
                          <p className="text-lg font-bold text-gray-500">{hub.totalCapacity || 0}</p>
                          <p className="text-[10px] text-gray-500">Capacity</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* At-Risk Lots (Shelf Life Priority) */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" /> Priority Queue – Shelf-Life Risk
                </h3>
                {atRiskLots.length === 0 ? (
                  <div className="card p-6 text-center">
                    <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No lots at shelf-life risk</p>
                  </div>
                ) : (
                  <div className="card overflow-hidden overflow-x-auto">
                    <table className="w-full text-sm min-w-[500px]">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Lot</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Hub</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Commodity</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Expires</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Remaining</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {atRiskLots.slice(0, 10).map((lot: any) => {
                          const hoursLeft = lot.shelfLife?.remainingHours || 0;
                          return (
                            <tr key={lot._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                              <td className="px-4 py-2 font-mono text-brand-600 text-xs">{lot.lotId}</td>
                              <td className="px-4 py-2 text-xs">{lot.hubId?.name || 'N/A'}</td>
                              <td className="px-4 py-2 text-xs">{lot.commodity}</td>
                              <td className="px-4 py-2 text-xs">{lot.shelfLife?.expiresAt ? formatDateTime(lot.shelfLife.expiresAt) : '-'}</td>
                              <td className="px-4 py-2">
                                <span className={cn(
                                  'text-xs font-bold',
                                  hoursLeft < 12 ? 'text-red-600' : hoursLeft < 24 ? 'text-orange-600' : 'text-gray-600'
                                )}>
                                  {hoursLeft < 0 ? 'EXPIRED' : `${Math.round(hoursLeft)}h`}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Ready Pickup Slots */}
              {readySlots.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Available Pickup Slots
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {readySlots.map((slot: any, i: number) => (
                      <div key={i} className="card p-3 text-center text-sm">
                        <p className="font-medium">{slot.time}</p>
                        <p className="text-xs text-gray-500">{slot.hub}</p>
                        <span className={cn(
                          'text-xs font-bold',
                          slot.available ? 'text-green-600' : 'text-red-500'
                        )}>
                          {slot.available ? 'Available' : 'Full'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Timeline View */
          <div className="space-y-4">
            <div className="card p-4">
              <div className="relative">
                {/* Timeline axis */}
                <div className="absolute top-0 left-0 w-full h-8 flex">
                  {Array.from({ length: 13 }, (_, i) => i + 6).map(hour => (
                    <div key={hour} className="flex-1 text-center">
                      <span className="text-[10px] text-gray-400">{hour}:00</span>
                    </div>
                  ))}
                </div>
                <div className="pt-8 space-y-2">
                  {trips.map(trip => {
                    const dept = trip.scheduledDeparture ? new Date(trip.scheduledDeparture).getHours() : 8;
                    const left = Math.max(0, ((dept - 6) / 13) * 100);
                    return (
                      <div key={trip._id} className="relative h-10 bg-gray-50 dark:bg-gray-800 rounded">
                        <div
                          className={cn(
                            'absolute h-8 top-1 rounded-md flex items-center px-2 cursor-pointer text-xs text-white font-medium',
                            trip.status === 'completed' ? 'bg-green-500' :
                            trip.status === 'in_transit' ? 'bg-brand-500' :
                            trip.status === 'loading' ? 'bg-yellow-500' :
                            'bg-gray-400'
                          )}
                          style={{ left: `${left}%`, width: '15%', minWidth: '80px' }}
                          onClick={() => openTrip(trip._id)}
                        >
                          {trip.tripId}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Trip Detail Drawer */}
      <Drawer
        open={!!selectedTrip}
        onClose={() => setSelectedTrip(null)}
        title={selectedTrip?.tripId || 'Trip'}
        subtitle={selectedTrip ? `${selectedTrip.status?.replace(/_/g, ' ')} · ${selectedTrip.lots?.length || 0} lots` : ''}
        width="w-[520px]"
      >
        {selectedTrip && (
          <div className="space-y-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn('badge', statusColor(selectedTrip.status))}>{selectedTrip.status?.replace(/_/g, ' ')}</span>
              {selectedTrip.vehicle?.isReefer && <span className="badge bg-blue-100 text-blue-700">Reefer</span>}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-500">Origin Hub</p>
                <p className="font-medium">{selectedTrip.originHub?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Destination</p>
                <p className="font-medium">{selectedTrip.route?.destination || selectedTrip.buyerName || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Vehicle</p>
                <p className="font-medium">{selectedTrip.vehicle?.number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Driver</p>
                <p className="font-medium">{selectedTrip.driver?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Scheduled Departure</p>
                <p className="font-medium">{selectedTrip.scheduledDeparture ? formatDateTime(selectedTrip.scheduledDeparture) : 'TBD'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Actual Departure</p>
                <p className="font-medium">{selectedTrip.actualDeparture ? formatDateTime(selectedTrip.actualDeparture) : '-'}</p>
              </div>
            </div>

            {/* Lots in trip */}
            {selectedTrip.lots?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Loaded Lots</p>
                <div className="space-y-1">
                  {selectedTrip.lots.map((lot: any) => (
                    <div key={lot._id || lot} className="flex items-center gap-2 text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <Package className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-mono text-brand-600">{lot.lotId || lot}</span>
                      <span className="text-gray-500 text-xs">{lot.commodity || ''}</span>
                      <span className="ml-auto text-xs text-gray-400">{lot.weight ? `${lot.weight.net} kg` : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SLA Tracking */}
            {selectedTrip.sla && (
              <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div>
                  <p className="text-xs text-gray-500">Target Delivery</p>
                  <p className="text-sm font-bold">{selectedTrip.sla.targetDeliveryTime ? formatDateTime(selectedTrip.sla.targetDeliveryTime) : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className={cn('text-sm font-bold', selectedTrip.sla.breached ? 'text-red-600' : 'text-green-600')}>
                    {selectedTrip.sla.breached ? 'SLA Breached' : 'On Track'}
                  </p>
                </div>
              </div>
            )}

            {/* Handover Proof */}
            {selectedTrip.handoverProof?.receiverName && (
              <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg">
                <p className="text-xs font-semibold text-green-700 mb-1">Delivery Confirmed</p>
                <p className="text-sm">Received by: {selectedTrip.handoverProof.receiverName}</p>
                {selectedTrip.handoverProof.receivedAt && (
                  <p className="text-xs text-gray-500">{formatDateTime(selectedTrip.handoverProof.receivedAt)}</p>
                )}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
