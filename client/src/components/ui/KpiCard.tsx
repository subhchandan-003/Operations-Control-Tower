'use client';
import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { value: number; direction: 'up' | 'down' | 'flat'; label?: string };
  color?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  sparkline?: number[];
  className?: string;
  onClick?: () => void;
}

const colorMap = {
  default: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  success: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
  danger: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  info: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
};

export default function KpiCard({ title, value, subtitle, icon, trend, color = 'default', sparkline, className, onClick }: KpiCardProps) {
  return (
    <div className={cn('card p-5 flex flex-col gap-3', onClick && 'card-hover', className)} onClick={onClick}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</span>
        {icon && (
          <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center', colorMap[color])}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
          {subtitle && <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtitle}</p>}
        </div>

        {trend && (
          <div className={cn(
            'flex items-center gap-1 text-xs font-medium',
            trend.direction === 'up' ? 'text-green-600' : trend.direction === 'down' ? 'text-red-600' : 'text-gray-500'
          )}>
            {trend.direction === 'up' ? <TrendingUp className="w-3 h-3" /> : 
             trend.direction === 'down' ? <TrendingDown className="w-3 h-3" /> : 
             <Minus className="w-3 h-3" />}
            <span>{trend.value}%</span>
            {trend.label && <span className="text-gray-400">{trend.label}</span>}
          </div>
        )}
      </div>

      {sparkline && sparkline.length > 0 && (
        <div className="flex items-end gap-px h-8 mt-1">
          {sparkline.map((val, i) => {
            const max = Math.max(...sparkline);
            const height = max > 0 ? (val / max) * 100 : 0;
            return (
              <div
                key={i}
                className={cn(
                  'flex-1 rounded-t-sm transition-all',
                  color === 'danger' ? 'bg-red-300 dark:bg-red-800' :
                  color === 'warning' ? 'bg-yellow-300 dark:bg-yellow-800' :
                  color === 'success' ? 'bg-green-300 dark:bg-green-800' :
                  'bg-brand-300 dark:bg-brand-800'
                )}
                style={{ height: `${Math.max(height, 4)}%` }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
