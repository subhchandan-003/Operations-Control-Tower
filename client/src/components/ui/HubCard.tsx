'use client';
import React from 'react';
import { cn, statusColor } from '@/lib/utils';
import { Building2, Thermometer, Package, AlertTriangle, TrendingUp, ChevronRight } from 'lucide-react';

interface HubCardProps {
  hub: any;
  onClick?: () => void;
}

const healthColors: Record<string, string> = {
  good: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  critical: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function HubCard({ hub, onClick }: HubCardProps) {
  const utilizationPercent = hub.currentUtilization || 0;
  const utilizationColor = utilizationPercent > 85 ? 'bg-red-500' : utilizationPercent > 65 ? 'bg-yellow-500' : 'bg-green-500';

  return (
    <div className="card-hover p-5 group" onClick={onClick}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            hub.status === 'active' ? 'bg-brand-100 dark:bg-brand-900/30' :
            hub.status === 'maintenance' ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-gray-100 dark:bg-gray-800'
          )}>
            <Building2 className={cn(
              'w-5 h-5',
              hub.status === 'active' ? 'text-brand-600 dark:text-brand-400' :
              hub.status === 'maintenance' ? 'text-yellow-600' : 'text-gray-500'
            )} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{hub.name}</h3>
            <p className="text-xs text-gray-500">{hub.code} · {hub.location?.city || ''}</p>
          </div>
        </div>
        <div className={cn('flex items-center gap-1 text-xs font-medium', statusColor(hub.status))}>
          <div className={cn(
            'w-2 h-2 rounded-full',
            hub.status === 'active' ? 'bg-green-500' : hub.status === 'maintenance' ? 'bg-yellow-500' : 'bg-gray-400'
          )} />
          {hub.status}
        </div>
      </div>

      {/* Capacity Bar */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-gray-500">Capacity</span>
          <span className="font-medium text-gray-700 dark:text-gray-300">{utilizationPercent}%</span>
        </div>
        <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
          <div className={cn('h-full rounded-full transition-all duration-500', utilizationColor)} style={{ width: `${utilizationPercent}%` }} />
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <Package className="w-3.5 h-3.5 text-blue-500" />
          <div>
            <p className="text-xs text-gray-500">Inbound</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{hub.metrics?.inboundToday || 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-purple-500" />
          <div>
            <p className="text-xs text-gray-500">Backlog</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{hub.metrics?.dispatchBacklog || 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-orange-500" />
          <div>
            <p className="text-xs text-gray-500">Exceptions</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{hub.metrics?.openExceptions || 0}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Thermometer className="w-3.5 h-3.5 text-cyan-500" />
          <div>
            <p className="text-xs text-gray-500">Cold Room</p>
            <span className={cn('text-xs font-medium px-1.5 py-0.5 rounded', healthColors[hub.metrics?.coldRoomHealth || 'good'])}>
              {hub.metrics?.coldRoomHealth || 'good'}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
        <span className="text-[10px] text-gray-400">
          {hub.zones?.length || 0} zones · {hub.totalCapacity || 0} MT cap
        </span>
        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-500 transition-colors" />
      </div>
    </div>
  );
}
