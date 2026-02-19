'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import Drawer from '@/components/ui/Drawer';
import ExceptionCard from '@/components/ui/ExceptionCard';
import { SkeletonTable, SkeletonList } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatDate, formatTime, timeAgo, statusColor, severityColor } from '@/lib/utils';
import {
  ArrowLeft, Thermometer, Package, AlertTriangle, Truck,
  Clock, MapPin, User, ChevronRight, Download, History
} from 'lucide-react';

export default function HubDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [hub, setHub] = useState<any>(null);
  const [inventory, setInventory] = useState<any[]>([]);
  const [exceptions, setExceptions] = useState<any[]>([]);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('inventory');
  const [selectedLot, setSelectedLot] = useState<any>(null);
  const [gradeFilter, setGradeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = useCallback(async () => {
    if (!id || typeof id !== 'string') return;
    setLoading(true);
    try {
      const [hubRes, invRes, excRes, tlRes] = await Promise.all([
        api.getHub(id),
        api.getHubInventory(id, { ...(gradeFilter ? { grade: gradeFilter } : {}), ...(statusFilter ? { status: statusFilter } : {}) }),
        api.getHubExceptions(id),
        api.getHubTimeline(id),
      ]);
      setHub(hubRes.data);
      setInventory(invRes.data);
      setExceptions(excRes.data);
      setTimeline(tlRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id, gradeFilter, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const fetchLot = async (lotId: string) => {
    try {
      const res = await api.getLot(lotId);
      setSelectedLot(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  if (!hub && !loading) {
    return (
      <DashboardLayout>
        <div className="p-6 text-center text-gray-500">Hub not found</div>
      </DashboardLayout>
    );
  }

  const tabs = [
    { id: 'inventory', label: 'Inventory', count: inventory.length },
    { id: 'zones', label: 'Cold Rooms & Zones', count: hub?.zones?.length || 0 },
    { id: 'exceptions', label: 'Exceptions', count: exceptions.length },
    { id: 'timeline', label: 'Activity', count: timeline.length },
  ];

  return (
    <DashboardLayout>
      <TopBar
        title={hub?.name || 'Loading...'}
        subtitle={hub ? `${hub.code} · ${hub.location?.city}, ${hub.location?.state}` : ''}
        onRefresh={fetchData}
      >
        <button onClick={() => router.push('/hubs')} className="btn-ghost text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </TopBar>

      <div className="p-4 sm:p-6 space-y-6">
        {/* Hub Overview Strip */}
        {hub && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="card p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Capacity</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{hub.currentUtilization}%</p>
              <div className="h-1.5 bg-gray-100 rounded-full mt-2 overflow-hidden">
                <div
                  className={cn('h-full rounded-full', hub.currentUtilization > 85 ? 'bg-red-500' : hub.currentUtilization > 65 ? 'bg-yellow-500' : 'bg-green-500')}
                  style={{ width: `${hub.currentUtilization}%` }}
                />
              </div>
            </div>
            <div className="card p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Inbound Today</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{hub.metrics?.inboundToday || 0}</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Dispatch Backlog</p>
              <p className="text-xl font-bold text-orange-600">{hub.metrics?.dispatchBacklog || 0}</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Open Exceptions</p>
              <p className="text-xl font-bold text-red-600">{hub.metrics?.openExceptions || 0}</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Avg Processing</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{hub.metrics?.avgProcessingTime || 0}m</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
                  activeTab === tab.id
                    ? 'border-brand-600 text-brand-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                )}
              >
                {tab.label}
                <span className="ml-1.5 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-1.5 py-0.5 rounded-full">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <select value={gradeFilter} onChange={e => setGradeFilter(e.target.value)} className="input w-full sm:w-32 py-1.5 text-sm">
                <option value="">All Grades</option>
                <option value="A">Grade A</option>
                <option value="B">Grade B</option>
                <option value="C">Grade C</option>
                <option value="pending">Pending</option>
              </select>
              <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input w-full sm:w-36 py-1.5 text-sm">
                <option value="">All Status</option>
                <option value="intake">Intake</option>
                <option value="grading">Grading</option>
                <option value="stored">Stored</option>
                <option value="allocated">Allocated</option>
                <option value="dispatched">Dispatched</option>
              </select>
            </div>

            {loading ? <SkeletonTable rows={8} /> : (
              <div className="card overflow-hidden overflow-x-auto">
                <table className="w-full text-sm min-w-[800px]">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-800/50">
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Lot ID</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Commodity</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Farmer</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Grade</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Qty (kg)</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Status</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Risk</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Zone</th>
                      <th className="text-left px-4 py-3 font-medium text-gray-500 text-xs uppercase">Age</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {inventory.map((lot: any) => (
                      <tr
                        key={lot._id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-800/30 cursor-pointer transition-colors"
                        onClick={() => fetchLot(lot._id)}
                      >
                        <td className="px-4 py-3 font-mono text-xs font-medium text-brand-600">{lot.lotId}</td>
                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{lot.commodity}</td>
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{lot.farmerName}</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            'badge',
                            lot.grade === 'A' ? 'bg-green-100 text-green-700' :
                            lot.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                            lot.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                            lot.grade === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-600'
                          )}>{lot.grade}</span>
                        </td>
                        <td className="px-4 py-3 font-medium">{lot.quantity}</td>
                        <td className="px-4 py-3">
                          <span className={cn('text-xs font-medium', statusColor(lot.status))}>{lot.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={severityColor(lot.shelfLife?.riskLevel || 'low')}>{lot.shelfLife?.riskLevel || 'low'}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{lot.storageZone || '—'}</td>
                        <td className="px-4 py-3 text-xs text-gray-400">{timeAgo(lot.createdAt)}</td>
                        <td className="px-4 py-3"><ChevronRight className="w-4 h-4 text-gray-400" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {inventory.length === 0 && (
                  <div className="p-8 text-center text-sm text-gray-500">No lots found matching filters</div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'zones' && hub && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hub.zones?.map((zone: any) => {
              const usagePercent = zone.capacity > 0 ? Math.round((zone.currentLoad / zone.capacity) * 100) : 0;
              return (
                <div key={zone.zoneId} className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{zone.name}</h4>
                      <p className="text-xs text-gray-500">{zone.zoneId} · {zone.type.replace(/_/g, ' ')}</p>
                    </div>
                    {zone.type === 'cold_room' && (
                      <Thermometer className="w-5 h-5 text-cyan-500" />
                    )}
                  </div>

                  {/* Capacity bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">{zone.currentLoad} / {zone.capacity} MT</span>
                      <span className={cn('font-medium', usagePercent > 85 ? 'text-red-600' : usagePercent > 65 ? 'text-yellow-600' : 'text-green-600')}>
                        {usagePercent}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full', usagePercent > 85 ? 'bg-red-500' : usagePercent > 65 ? 'bg-yellow-500' : 'bg-green-500')}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Temp range */}
                  {zone.temperatureRange && (
                    <div className="text-xs text-gray-500 mb-2">
                      Temp: {zone.temperatureRange.min}°C – {zone.temperatureRange.max}°C
                    </div>
                  )}

                  {/* Sensors */}
                  {zone.sensors && zone.sensors.length > 0 && (
                    <div className="space-y-1.5 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                      {zone.sensors.map((sensor: any) => (
                        <div key={sensor.sensorId} className="flex items-center justify-between text-xs">
                          <span className="text-gray-500 truncate flex-1">{sensor.sensorId}</span>
                          <div className="flex items-center gap-2">
                            {sensor.lastReading !== null && (
                              <span className="font-mono font-medium text-gray-700 dark:text-gray-300">
                                {sensor.type === 'temperature' ? `${sensor.lastReading}°C` :
                                 sensor.type === 'humidity' ? `${sensor.lastReading}%` :
                                 sensor.lastReading}
                              </span>
                            )}
                            <span className={cn(
                              'w-2 h-2 rounded-full',
                              sensor.status === 'online' ? 'bg-green-500' :
                              sensor.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                            )} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === 'exceptions' && (
          <div className="space-y-3">
            {loading ? <SkeletonList items={5} /> :
              exceptions.length === 0 ? (
                <div className="card p-8 text-center text-sm text-gray-500">No open exceptions for this hub</div>
              ) : (
                exceptions.map((exc: any) => (
                  <ExceptionCard key={exc._id} exception={exc} onClick={() => router.push(`/exceptions?id=${exc._id}`)} />
                ))
              )
            }
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="card">
            {loading ? <div className="p-5"><SkeletonList items={8} /></div> : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {timeline.map((event: any, i: number) => (
                  <div key={event._id || i} className="flex items-start gap-4 px-5 py-3">
                    <div className="mt-1">
                      <History className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-gray-900 dark:text-white">
                        <span className="font-medium">{event.eventType}</span>
                        {event.lotId && <span className="text-brand-600 ml-1">#{event.lotId?.lotId || ''}</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {event.performedBy?.name || 'System'} · {event.fromZone ? `${event.fromZone} → ` : ''}{event.toZone || ''}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{timeAgo(event.timestamp)}</span>
                  </div>
                ))}
                {timeline.length === 0 && (
                  <div className="p-8 text-center text-sm text-gray-500">No activity recorded</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lot Detail Drawer */}
      <Drawer
        open={!!selectedLot}
        onClose={() => setSelectedLot(null)}
        title={selectedLot?.lotId || 'Lot Details'}
        subtitle={selectedLot ? `${selectedLot.commodity} · ${selectedLot.farmerName}` : ''}
      >
        {selectedLot && (
          <div className="space-y-6">
            {/* Status & Grade */}
            <div className="flex items-center gap-2">
              <span className={cn('badge text-sm', statusColor(selectedLot.status))}>{selectedLot.status}</span>
              <span className={cn(
                'badge',
                selectedLot.grade === 'A' ? 'bg-green-100 text-green-700' :
                selectedLot.grade === 'B' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
              )}>Grade {selectedLot.grade}</span>
              {selectedLot.gradeOverride?.overriddenAt && (
                <span className="badge-high text-[10px]">Grade overridden</span>
              )}
              <span className={severityColor(selectedLot.shelfLife?.riskLevel || 'low')}>
                {selectedLot.shelfLife?.riskLevel} risk
              </span>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Farmer</p>
                <p className="text-sm font-medium">{selectedLot.farmerName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Quantity</p>
                <p className="text-sm font-medium">{selectedLot.quantity} {selectedLot.unit}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Storage Zone</p>
                <p className="text-sm font-medium">{selectedLot.storageZone || '—'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Shelf Life</p>
                <p className="text-sm font-medium">{selectedLot.shelfLife?.estimatedDays || '—'} days</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Payout Status</p>
                <p className={cn('text-sm font-medium', statusColor(selectedLot.payoutStatus))}>{selectedLot.payoutStatus}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-gray-500">Payout Amount</p>
                <p className="text-sm font-medium">₹{selectedLot.payoutAmount?.toLocaleString() || '—'}</p>
              </div>
            </div>

            {/* Temperature Exposure */}
            {selectedLot.temperatureExposure?.totalExcursions > 0 && (
              <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
                  <Thermometer className="w-4 h-4" /> Temperature Exposure
                </h4>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-red-500">Excursions</p>
                    <p className="font-bold text-red-700">{selectedLot.temperatureExposure.totalExcursions}</p>
                  </div>
                  <div>
                    <p className="text-red-500">Max Temp</p>
                    <p className="font-bold text-red-700">{selectedLot.temperatureExposure.maxTemp}°C</p>
                  </div>
                  <div>
                    <p className="text-red-500">Avg Temp</p>
                    <p className="font-bold text-red-700">{selectedLot.temperatureExposure.avgTemp}°C</p>
                  </div>
                </div>
              </div>
            )}

            {/* Buyer Allocation */}
            {selectedLot.buyerAllocation?.buyerName && (
              <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-1">Buyer Allocation</h4>
                <p className="text-sm">{selectedLot.buyerAllocation.buyerName}</p>
                <p className="text-xs text-gray-500">Order: {selectedLot.buyerAllocation.orderId || 'N/A'}</p>
              </div>
            )}

            {/* Lot History */}
            {selectedLot.history && selectedLot.history.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">History</h4>
                <div className="space-y-3 relative before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-gray-200 dark:before:bg-gray-700">
                  {selectedLot.history.map((event: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 relative">
                      <div className="w-3.5 h-3.5 rounded-full bg-brand-500 border-2 border-white dark:border-gray-900 z-10 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{event.eventType}</p>
                        <p className="text-xs text-gray-500">
                          {event.performedBy?.name || 'System'} · {formatDate(event.timestamp)} {formatTime(event.timestamp)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-800">
              <button className="btn-primary flex-1">
                <Download className="w-4 h-4" /> Generate Evidence Pack
              </button>
            </div>
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
