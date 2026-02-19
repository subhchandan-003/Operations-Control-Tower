'use client';
import React from 'react';
import { cn, slaTimeRemaining, timeAgo, severityColor } from '@/lib/utils';
import { Clock, User, MapPin, ChevronRight, AlertTriangle } from 'lucide-react';

interface ExceptionCardProps {
  exception: any;
  compact?: boolean;
  onClick?: () => void;
}

export default function ExceptionCard({ exception, compact = false, onClick }: ExceptionCardProps) {
  const sla = exception.sla?.deadline ? slaTimeRemaining(exception.sla.deadline) : null;

  const typeLabels: Record<string, string> = {
    temperature_excursion: 'Temp Excursion',
    door_opened_too_long: 'Door Open',
    inventory_mismatch: 'Inventory Gap',
    vehicle_delayed: 'Vehicle Delay',
    buyer_rejection: 'Buyer Rejection',
    quality_override_spike: 'Override Spike',
    capacity_overload: 'Capacity Alert',
    shelf_life_risk: 'Shelf-Life Risk',
    sensor_offline: 'Sensor Offline',
    dispatch_sla_breach: 'Dispatch SLA',
    payout_blocked: 'Payout Blocked',
    compliance_gap: 'Compliance Gap',
    manual: 'Manual',
  };

  if (compact) {
    return (
      <div
        className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors group"
        onClick={onClick}
      >
        <div className={cn(
          'w-2 h-2 rounded-full flex-shrink-0',
          exception.severity === 'critical' ? 'bg-red-500' :
          exception.severity === 'high' ? 'bg-orange-500' :
          exception.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
        )} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{exception.title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={severityColor(exception.severity)}>{typeLabels[exception.type] || exception.type}</span>
            {sla && (
              <span className={cn(
                'text-[10px]',
                sla.isBreached ? 'text-red-600 font-bold sla-critical' : 
                sla.urgency === 'critical' ? 'text-red-600' :
                sla.urgency === 'high' ? 'text-orange-600' : 'text-gray-500'
              )}>
                <Clock className="w-2.5 h-2.5 inline mr-0.5" />
                {sla.text}
              </span>
            )}
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'card p-4 border-l-4 cursor-pointer hover:shadow-md transition-all',
        exception.severity === 'critical' ? 'border-l-red-500' :
        exception.severity === 'high' ? 'border-l-orange-500' :
        exception.severity === 'medium' ? 'border-l-yellow-500' : 'border-l-blue-500'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={severityColor(exception.severity)}>
              {exception.severity.toUpperCase()}
            </span>
            <span className="badge-muted">{typeLabels[exception.type] || exception.type}</span>
            <span className="badge-muted">{exception.exceptionId}</span>
          </div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{exception.title}</h4>
          {exception.description && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{exception.description}</p>
          )}
        </div>
        <AlertTriangle className={cn(
          'w-5 h-5 flex-shrink-0',
          exception.severity === 'critical' ? 'text-red-500' :
          exception.severity === 'high' ? 'text-orange-500' : 'text-yellow-500'
        )} />
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
        {exception.hubId && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {exception.hubId.name || exception.hubId.code || 'Hub'}
          </span>
        )}
        {exception.owner && (
          <span className="flex items-center gap-1">
            <User className="w-3 h-3" />
            {exception.owner.name || 'Assigned'}
          </span>
        )}
        {sla && (
          <span className={cn(
            'flex items-center gap-1 font-medium',
            sla.isBreached ? 'text-red-600 sla-critical' :
            sla.urgency === 'critical' ? 'text-red-600' :
            sla.urgency === 'high' ? 'text-orange-600' : ''
          )}>
            <Clock className="w-3 h-3" />
            {sla.text}
          </span>
        )}
        <span className="ml-auto">{timeAgo(exception.createdAt)}</span>
      </div>

      {exception.relatedLots && exception.relatedLots.length > 0 && (
        <div className="flex items-center gap-1 mt-2">
          {exception.relatedLots.slice(0, 3).map((lot: any) => (
            <span key={lot._id} className="badge-muted text-[10px]">{lot.lotId || 'Lot'}</span>
          ))}
          {exception.relatedLots.length > 3 && (
            <span className="text-[10px] text-gray-400">+{exception.relatedLots.length - 3} more</span>
          )}
        </div>
      )}
    </div>
  );
}
