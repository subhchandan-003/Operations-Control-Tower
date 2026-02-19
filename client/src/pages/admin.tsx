'use client';
import React, { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import Drawer from '@/components/ui/Drawer';
import { SkeletonList } from '@/components/ui/Skeletons';
import api from '@/lib/api';
import { cn, formatDateTime } from '@/lib/utils';
import {
  Users, Shield, Plus, Edit2, Trash2, CheckCircle2,
  XCircle, Search, Building2
} from 'lucide-react';

const ROLES = [
  { value: 'admin', label: 'Admin', color: 'bg-red-100 text-red-700' },
  { value: 'ops_lead', label: 'Ops Lead', color: 'bg-purple-100 text-purple-700' },
  { value: 'hub_supervisor', label: 'Hub Supervisor', color: 'bg-blue-100 text-blue-700' },
  { value: 'dispatcher', label: 'Dispatcher', color: 'bg-green-100 text-green-700' },
  { value: 'quality_manager', label: 'Quality Manager', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'finance_admin', label: 'Finance Admin', color: 'bg-indigo-100 text-indigo-700' }
];

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [hubs, setHubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'hub_supervisor', hubScope: [] as string[] });
  const [audit, setAudit] = useState<any[]>([]);
  const [tab, setTab] = useState<'users' | 'audit'>('users');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, hubsRes, auditRes] = await Promise.all([
        api.getUsers(),
        api.getHubs(),
        api.getAuditEvents({ limit: '50' })
      ]);
      setUsers(usersRes.data);
      setHubs(hubsRes.data);
      setAudit(auditRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', password: '', role: 'hub_supervisor', hubScope: [] });
    setDrawerOpen(true);
  };

  const openEdit = (user: any) => {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      hubScope: user.hubScope?.map((h: any) => h._id || h) || []
    });
    setDrawerOpen(true);
  };

  const saveUser = async () => {
    try {
      if (editing) {
        await api.updateUser(editing._id, form);
      } else {
        await api.createUser(form);
      }
      setDrawerOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <TopBar title="Admin" subtitle={`${users.length} users`} onRefresh={fetchData}>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            {(['users', 'audit'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn('px-4 py-1.5 text-xs font-medium rounded-md capitalize transition-all',
                  tab === t ? 'bg-white dark:bg-gray-700 text-brand-600 shadow-sm' : 'text-gray-500'
                )}
              >
                {t === 'audit' ? 'Audit Log' : t}
              </button>
            ))}
          </div>
          {tab === 'users' && (
            <button onClick={openCreate} className="btn-primary text-xs py-1.5 px-3">
              <Plus className="w-3.5 h-3.5" /> Add User
            </button>
          )}
        </div>
      </TopBar>

      <div className="p-4 sm:p-6">
        {tab === 'users' ? (
          <>
            <div className="mb-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="input pl-10"
                placeholder="Search users by name, email, or role..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {loading ? <SkeletonList items={6} /> : (
              <div className="card overflow-hidden overflow-x-auto">
                <table className="w-full text-sm min-w-[800px]">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Email</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Role</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Hub Scope</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Last Login</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredUsers.map(user => {
                      const roleInfo = ROLES.find(r => r.value === user.role);
                      return (
                        <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold">
                                {user.name?.charAt(0)?.toUpperCase() || '?'}
                              </div>
                              <span className="font-medium">{user.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-gray-500">{user.email}</td>
                          <td className="px-4 py-3">
                            <span className={cn('badge text-xs', roleInfo?.color || 'bg-gray-100 text-gray-700')}>
                              {roleInfo?.label || user.role}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1 flex-wrap">
                              {user.hubScope?.length > 0 ? (
                                user.hubScope.slice(0, 2).map((h: any) => (
                                  <span key={h._id || h} className="chip text-[10px]">
                                    <Building2 className="w-2.5 h-2.5" />
                                    {h.name || h._id || h}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400">All hubs</span>
                              )}
                              {(user.hubScope?.length || 0) > 2 && (
                                <span className="chip text-[10px]">+{user.hubScope.length - 2}</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            {user.isActive !== false ? (
                              <span className="flex items-center gap-1 text-green-600 text-xs">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Active
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-gray-400 text-xs">
                                <XCircle className="w-3.5 h-3.5" /> Inactive
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-400">
                            {user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}
                          </td>
                          <td className="px-4 py-3">
                            <button onClick={() => openEdit(user)} className="p-1 hover:bg-gray-100 rounded">
                              <Edit2 className="w-3.5 h-3.5 text-gray-500" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          /* Audit Log Tab */
          <div className="card overflow-hidden overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Timestamp</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Entity</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {audit.map((event, i) => (
                  <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDateTime(event.createdAt || event.timestamp)}</td>
                    <td className="px-4 py-3 text-xs">{event.userId?.name || event.userName || 'System'}</td>
                    <td className="px-4 py-3">
                      <span className={cn('badge text-xs',
                        event.action?.includes('create') ? 'bg-green-100 text-green-700' :
                        event.action?.includes('delete') ? 'bg-red-100 text-red-700' :
                        event.action?.includes('update') ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      )}>
                        {event.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs capitalize">{event.entityType} {event.entityId ? `#${event.entityId.toString().slice(-6)}` : ''}</td>
                    <td className="px-4 py-3 text-xs text-gray-400 max-w-xs truncate">{event.details || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Form Drawer */}
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? 'Edit User' : 'Create User'}
        width="w-[440px]"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
            <input
              className="input"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Password {editing && '(leave blank to keep current)'}
            </label>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Role</label>
            <select className="input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Hub Scope (empty = all hubs)</label>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {hubs.map(hub => (
                <label key={hub._id} className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hubScope.includes(hub._id)}
                    onChange={e => {
                      if (e.target.checked) {
                        setForm(f => ({ ...f, hubScope: [...f.hubScope, hub._id] }));
                      } else {
                        setForm(f => ({ ...f, hubScope: f.hubScope.filter(id => id !== hub._id) }));
                      }
                    }}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">{hub.name}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="pt-4 flex gap-2">
            <button onClick={() => setDrawerOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={saveUser} className="btn-primary flex-1">
              {editing ? 'Update' : 'Create'} User
            </button>
          </div>
        </div>
      </Drawer>
    </DashboardLayout>
  );
}
