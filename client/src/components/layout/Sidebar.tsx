'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard, Building2, Package, Truck, AlertTriangle, Shield, 
  DollarSign, BarChart3, Settings, ChevronLeft, ChevronRight,
  FileCheck, LogOut, User, Menu, X
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Overview', href: '/', icon: LayoutDashboard },
  { name: 'Hubs', href: '/hubs', icon: Building2 },
  { name: 'Inventory', href: '/inventory', icon: Package },
  { name: 'Dispatch', href: '/dispatch', icon: Truck },
  { name: 'Exceptions', href: '/exceptions', icon: AlertTriangle },
  { name: 'Quality', href: '/quality', icon: Shield },
  { name: 'Finance', href: '/finance', icon: DollarSign },
  { name: 'Compliance', href: '/compliance', icon: FileCheck },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'Admin', href: '/admin', icon: Settings },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const { user, logout } = useAuth();

  // Close mobile sidebar on route change
  useEffect(() => {
    const handleRouteChange = () => setMobileOpen(false);
    router.events.on('routeChangeComplete', handleRouteChange);
    return () => router.events.off('routeChangeComplete', handleRouteChange);
  }, [router]);

  // Close mobile sidebar on resize to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const roleLabels: Record<string, string> = {
    admin: 'Administrator',
    ops_lead: 'Regional Ops Lead',
    hub_supervisor: 'Hub Supervisor',
    dispatcher: 'Logistics Dispatcher',
    quality_manager: 'Quality Manager',
    finance_admin: 'Finance Admin',
  };

  const sidebarContent = (
    <aside className={cn(
      'fixed left-0 top-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-40 transition-all duration-300 flex flex-col',
      // Desktop: show always, collapse supported
      'max-lg:w-60',
      collapsed ? 'lg:w-16' : 'lg:w-60'
    )}>
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
            <LayoutDashboard className="w-4 h-4 text-white" />
          </div>
          {!(collapsed && !mobileOpen) && (
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-gray-900 dark:text-white truncate">Control Tower</h1>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">Operations Command</p>
            </div>
          )}
        </div>
        {/* Close button on mobile */}
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = router.pathname === item.href || 
            (item.href !== '/' && router.pathname.startsWith(item.href));
          return (
            <Link key={item.name} href={item.href}>
              <div className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-400'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200',
                collapsed && !mobileOpen && 'lg:justify-center lg:px-2'
              )}>
                <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive ? 'text-brand-600 dark:text-brand-400' : '')} />
                {!(collapsed && !mobileOpen) && <span className="truncate">{item.name}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-gray-200 dark:border-gray-800 p-3">
        {!(collapsed && !mobileOpen) && user && (
          <div className="flex items-center gap-3 mb-3 px-1">
            <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
              <p className="text-[10px] text-gray-500 truncate">{roleLabels[user.role] || user.role}</p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={logout}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors',
              (collapsed && !mobileOpen) ? 'lg:w-full lg:justify-center' : 'flex-1'
            )}
          >
            <LogOut className="w-4 h-4" />
            {!(collapsed && !mobileOpen) && <span>Sign Out</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:block p-2 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-30 p-2 rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar: visible on desktop always, on mobile only when open */}
      <div className={cn(
        'lg:block',
        mobileOpen ? 'block' : 'hidden'
      )}>
        {sidebarContent}
      </div>
    </>
  );
}
