'use client';
import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  width?: string;
  children: React.ReactNode;
}

export default function Drawer({ open, onClose, title, subtitle, width = 'w-[560px]', children }: DrawerProps) {
  if (!open) return null;

  return (
    <>
      {/* Overlay */}
      <div className="drawer-overlay animate-fade-in" onClick={onClose} />
      
      {/* Panel */}
      <div className={cn('drawer-panel animate-slide-in max-w-full', width)}>
        {/* Header */}
        {title && (
          <div className="sticky top-0 z-10 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
              {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        )}
        
        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </>
  );
}
