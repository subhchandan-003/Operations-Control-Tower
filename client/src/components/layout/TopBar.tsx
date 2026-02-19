'use client';
import React, { useState } from 'react';
import { Search, Bell, Sun, Moon, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface TopBarProps {
  title: string;
  subtitle?: string;
  onRefresh?: () => void;
  children?: React.ReactNode;
}

export default function TopBar({ title, subtitle, onRefresh, children }: TopBarProps) {
  const { user } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between min-h-[4rem] px-4 sm:px-6 py-2 gap-3">
        <div className="flex items-center gap-4 min-w-0 pl-10 lg:pl-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">{title}</h2>
            {subtitle && <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Filter children wrap on mobile */}
          <div className="hidden sm:flex items-center gap-2">
            {children}
          </div>

          {/* Search */}
          <div className="relative hidden sm:block">
            {searchOpen ? (
              <input
                autoFocus
                className="input w-48 md:w-64"
                placeholder="Search lots, hubs, trips..."
                onBlur={() => setSearchOpen(false)}
                onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
              />
            ) : (
              <button onClick={() => setSearchOpen(true)} className="btn-ghost p-2">
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Refresh */}
          {onRefresh && (
            <button onClick={onRefresh} className="btn-ghost p-2" title="Refresh data">
              <RefreshCw className="w-4 h-4" />
            </button>
          )}

          {/* Notifications */}
          <button className="btn-ghost p-2 relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* Dark Mode */}
          <button onClick={toggleDark} className="btn-ghost p-2">
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
      {/* Mobile filter bar */}
      {children && (
        <div className="sm:hidden px-4 pb-2 flex flex-wrap gap-2">
          {children}
        </div>
      )}
    </header>
  );
}
