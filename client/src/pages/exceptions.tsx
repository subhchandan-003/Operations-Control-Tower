'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import ExceptionCard from '@/components/ui/ExceptionCard';
import Drawer from '@/components/ui/Drawer';
import { SkeletonList } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatDateTime, timeAgo, slaTimeRemaining, severityColor, statusColor } from '@/lib/utils';
import {
  AlertTriangle, Plus, Clock, User, MessageSquare, CheckCircle2,
  ChevronDown, Send, Thermometer, Truck, Package, FileText
} from 'lucide-react';

export default function ExceptionsPage() {
  const router = useRouter();
  const [exceptions, setExceptions] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ severity: '', status: '', type: '' });
  const [selected, setSelected] = useState<any>(null);
  const [commentText, setCommentText] = useState('');
  const [actionText, setActionText] = useState('');
  const [resolving, setResolving] = useState(false);
  const [resolutionCode, setResolutionCode] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const fetchExceptions = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await api.getExceptions(params);
      setExceptions(res.data);
      if (res.stats) setStats(res.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchExceptions(); }, [fetchExceptions]);

  // Open from URL query
  useEffect(() => {
    if (router.query.id && exceptions.length > 0) {
      const exc = exceptions.find(e => e._id === router.query.id);
      if (exc) openDetail(exc._id);
    }
  }, [router.query.id, exceptions]);

  const openDetail = async (id: string) => {
    try {
      const res = await api.getException(id);
      setSelected(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addComment = async () => {
    if (!selected || !commentText.trim()) return;
    try {
      await api.addExceptionComment(selected._id, commentText);
      setCommentText('');
      openDetail(selected._id);
    } catch (err) {
      console.error(err);
    }
  };

  const addAction = async () => {
    if (!selected || !actionText.trim()) return;
    try {
      await api.addExceptionAction(selected._id, actionText, '');
      setActionText('');
      openDetail(selected._id);
      fetchExceptions();
    } catch (err) {
      console.error(err);
    }
  };

  const resolveException = async () => {
    if (!selected || !resolutionCode) return;
    try {
      await api.resolveException(selected._id, { resolutionCode, resolutionNotes });
      setResolving(false);
      setResolutionCode('');
      setResolutionNotes('');
      setSelected(null);
      fetchExceptions();
    } catch (err) {
      console.error(err);
    }
  };

  const openCount = exceptions.filter(e => ['open', 'assigned', 'in_progress'].includes(e.status)).length;
  const criticalCount = exceptions.filter(e => e.severity === 'critical').length;

  return (
    <DashboardLayout>
      <TopBar title="Exceptions" subtitle={`${openCount} open · ${criticalCount} critical`} onRefresh={fetchExceptions}>
        <div className="flex items-center gap-2">
          <select className="input w-full sm:w-28 py-1.5 text-sm" value={filters.severity} onChange={e => setFilters(f => ({ ...f, severity: e.target.value }))}>
            <option value="">Severity</option>
            {['critical', 'high', 'medium', 'low'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-full sm:w-28 py-1.5 text-sm" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
            <option value="">Status</option>
            {['open', 'assigned', 'in_progress', 'resolved', 'closed'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input w-full sm:w-36 py-1.5 text-sm" value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}>
            <option value="">All Types</option>
            <option value="temperature_excursion">Temp Excursion</option>
            <option value="vehicle_delayed">Vehicle Delay</option>
            <option value="inventory_mismatch">Inventory Gap</option>
            <option value="buyer_rejection">Buyer Rejection</option>
            <option value="shelf_life_risk">Shelf-Life Risk</option>
            <option value="sensor_offline">Sensor Offline</option>
            <option value="capacity_overload">Capacity Alert</option>
            <option value="dispatch_sla_breach">Dispatch SLA</option>
          </select>
        </div>
      </TopBar>

      <div className="p-4 sm:p-6">
        {/* Stats Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mb-6">
          {['open', 'assigned', 'in_progress', 'resolved', 'escalated'].map(status => {
            const count = stats.find((s: any) => s._id === status)?.count || 0;
            return (
              <div
                key={status}
                className={cn('card p-3 text-center cursor-pointer transition-all', filters.status === status ? 'ring-2 ring-brand-500' : '')}
                onClick={() => setFilters(f => ({ ...f, status: f.status === status ? '' : status }))}
              >
                <p className="text-lg font-bold text-gray-900 dark:text-white">{count}</p>
                <p className="text-xs text-gray-500 capitalize">{status.replace(/_/g, ' ')}</p>
              </div>
            );
          })}
        </div>

        {/* Exception List */}
        {loading ? <SkeletonList items={8} /> : (
          <div className="space-y-3">
            {exceptions.length === 0 ? (
              <div className="card p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No exceptions match your filters</p>
              </div>
            ) : (
              exceptions.map(exc => (
                <ExceptionCard key={exc._id} exception={exc} onClick={() => openDetail(exc._id)} />
              ))
            )}
          </div>
        )}
      </div>

      {/* Exception Detail Drawer */}
      <Drawer
        open={!!selected}
        onClose={() => { setSelected(null); setResolving(false); }}
        title={selected?.title || 'Exception'}
        subtitle={selected ? `${selected.exceptionId} · Created ${timeAgo(selected.createdAt)}` : ''}
        width="w-[640px]"
      >
        {selected && (
          <div className="space-y-6">
            {/* Status & Severity */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className={severityColor(selected.severity)}>{selected.severity.toUpperCase()}</span>
              <span className={cn('badge', statusColor(selected.status))}>{selected.status.replace(/_/g, ' ')}</span>
              <span className="badge-muted">{selected.type.replace(/_/g, ' ')}</span>
              {selected.source === 'auto' && <span className="badge-muted">Auto-detected</span>}
            </div>

            {/* SLA */}
            {selected.sla?.deadline && (
              <div className={cn(
                'rounded-lg p-3 flex items-center justify-between',
                slaTimeRemaining(selected.sla.deadline).isBreached
                  ? 'bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800'
                  : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
              )}>
                <span className="text-sm font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4" /> SLA
                </span>
                <span className={cn(
                  'text-sm font-bold',
                  slaTimeRemaining(selected.sla.deadline).isBreached ? 'text-red-600 sla-critical' :
                  slaTimeRemaining(selected.sla.deadline).urgency === 'critical' ? 'text-red-600' :
                  slaTimeRemaining(selected.sla.deadline).urgency === 'high' ? 'text-orange-600' : 'text-gray-700'
                )}>
                  {slaTimeRemaining(selected.sla.deadline).text}
                </span>
              </div>
            )}

            {/* Description */}
            {selected.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400">{selected.description}</p>
            )}

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500">Hub</p>
                <p className="text-sm font-medium">{selected.hubId?.name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Owner</p>
                <p className="text-sm font-medium">{selected.owner?.name || 'Unassigned'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Created</p>
                <p className="text-sm font-medium">{formatDateTime(selected.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Source</p>
                <p className="text-sm font-medium capitalize">{selected.source}</p>
              </div>
            </div>

            {/* Root Cause Suggestions */}
            {selected.rootCauseSuggestions?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Possible Root Causes</p>
                <div className="flex flex-wrap gap-1">
                  {selected.rootCauseSuggestions.map((rc: string, i: number) => (
                    <span key={i} className="chip">{rc}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Related Lots */}
            {selected.relatedLots?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Affected Lots</p>
                <div className="space-y-1">
                  {selected.relatedLots.map((lot: any) => (
                    <div key={lot._id} className="flex items-center gap-2 text-sm p-2 bg-gray-50 dark:bg-gray-800 rounded">
                      <Package className="w-3.5 h-3.5 text-gray-400" />
                      <span className="font-mono text-brand-600">{lot.lotId}</span>
                      <span className="text-gray-500">{lot.commodity || ''}</span>
                      {lot.grade && <span className={severityColor(lot.grade === 'A' ? 'low' : 'medium')}>{lot.grade}</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            {selected.status !== 'resolved' && selected.status !== 'closed' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-500 uppercase">Quick Actions</p>
                <div className="grid grid-cols-2 gap-2">
                  {['Prioritize dispatch', 'Move to alternate zone', 'Notify buyer', 'Schedule maintenance'].map(action => (
                    <button
                      key={action}
                      className="btn-secondary text-xs py-2"
                      onClick={() => { setActionText(action); setTimeout(addAction, 100); }}
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions Log */}
            {selected.actions?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Actions Taken</p>
                <div className="space-y-2">
                  {selected.actions.map((a: any, i: number) => (
                    <div key={i} className="flex items-start gap-2 p-2 bg-green-50 dark:bg-green-900/10 rounded text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-400">{a.action}</p>
                        <p className="text-xs text-gray-500">{a.performedBy?.name || 'Unknown'} · {timeAgo(a.performedAt)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments */}
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                Comments ({selected.comments?.length || 0})
              </p>
              <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
                {selected.comments?.map((c: any, i: number) => (
                  <div key={i} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{c.author?.name || 'User'}</span>
                      <span className="text-[10px] text-gray-400">{timeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{c.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  className="input flex-1"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addComment()}
                />
                <button onClick={addComment} className="btn-primary px-3">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Resolve */}
            {selected.status !== 'resolved' && selected.status !== 'closed' && (
              <div className="pt-4 border-t border-gray-200 dark:border-gray-800">
                {!resolving ? (
                  <button onClick={() => setResolving(true)} className="btn-primary w-full">
                    <CheckCircle2 className="w-4 h-4" /> Resolve Exception
                  </button>
                ) : (
                  <div className="space-y-3">
                    <select className="input" value={resolutionCode} onChange={e => setResolutionCode(e.target.value)}>
                      <option value="">Select resolution code...</option>
                      <option value="corrective_action_taken">Corrective action taken</option>
                      <option value="false_alarm">False alarm</option>
                      <option value="escalated_externally">Escalated externally</option>
                      <option value="lot_disposed">Lot disposed</option>
                      <option value="lot_regraded">Lot re-graded</option>
                      <option value="vehicle_replaced">Vehicle replaced</option>
                      <option value="buyer_notified">Buyer notified</option>
                      <option value="maintenance_scheduled">Maintenance scheduled</option>
                      <option value="sop_updated">SOP updated</option>
                      <option value="other">Other</option>
                    </select>
                    <textarea
                      className="input min-h-[80px]"
                      placeholder="Resolution notes..."
                      value={resolutionNotes}
                      onChange={e => setResolutionNotes(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <button onClick={() => setResolving(false)} className="btn-secondary flex-1">Cancel</button>
                      <button onClick={resolveException} className="btn-primary flex-1" disabled={!resolutionCode}>
                        Confirm Resolution
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Resolution Info */}
            {selected.status === 'resolved' && (
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-4">
                <p className="text-sm font-semibold text-green-700 dark:text-green-400 mb-1">Resolved</p>
                <p className="text-sm text-gray-700">{selected.resolutionNotes || 'No notes'}</p>
                <p className="text-xs text-gray-500 mt-1">
                  By {selected.resolvedBy?.name || 'Unknown'} · {formatDateTime(selected.resolvedAt)}
                </p>
                <p className="text-xs text-gray-500">Code: {selected.resolutionCode?.replace(/_/g, ' ')}</p>
              </div>
            )}
          </div>
        )}
      </Drawer>
    </DashboardLayout>
  );
}
