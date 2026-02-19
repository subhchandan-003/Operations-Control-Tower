'use client';
import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import { ShieldCheck, FileText, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

const DOCUMENTS = [
  { name: 'FSSAI License', hub: 'All Hubs', status: 'valid', expires: '2025-12-31' },
  { name: 'Cold Chain SOP Manual', hub: 'All Hubs', status: 'valid', expires: '2025-06-30' },
  { name: 'Pest Control Certificate', hub: 'Nashik Hub', status: 'expiring', expires: '2025-02-15' },
  { name: 'Fire Safety Certificate', hub: 'Pune Hub', status: 'valid', expires: '2025-11-30' },
  { name: 'Temperature Logger Calibration', hub: 'Mumbai Hub', status: 'expired', expires: '2024-12-01' },
  { name: 'Staff Hygiene Training', hub: 'Bengaluru Hub', status: 'valid', expires: '2025-09-15' },
  { name: 'Waste Disposal Agreement', hub: 'Hyderabad Hub', status: 'valid', expires: '2025-08-01' },
  { name: 'Vehicle Fitness Certificate', hub: 'All Hubs', status: 'expiring', expires: '2025-02-28' },
  { name: 'Insurance Policy', hub: 'All Hubs', status: 'valid', expires: '2025-07-01' },
  { name: 'Weighbridge Calibration', hub: 'Nashik Hub', status: 'expired', expires: '2024-11-15' },
];

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  valid: { label: 'Valid', color: 'bg-green-100 text-green-700', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
  expiring: { label: 'Expiring Soon', color: 'bg-yellow-100 text-yellow-700', icon: <Clock className="w-3.5 h-3.5" /> },
  expired: { label: 'Expired', color: 'bg-red-100 text-red-700', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
};

export default function CompliancePage() {
  const validCount = DOCUMENTS.filter(d => d.status === 'valid').length;
  const expiringCount = DOCUMENTS.filter(d => d.status === 'expiring').length;
  const expiredCount = DOCUMENTS.filter(d => d.status === 'expired').length;

  return (
    <DashboardLayout>
      <TopBar title="Compliance" subtitle="Document readiness & regulatory tracking" />

      <div className="p-4 sm:p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="card p-5 text-center">
            <CheckCircle2 className="w-6 h-6 text-green-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-green-600">{validCount}</p>
            <p className="text-xs text-gray-500">Valid Documents</p>
          </div>
          <div className="card p-5 text-center">
            <Clock className="w-6 h-6 text-yellow-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-yellow-600">{expiringCount}</p>
            <p className="text-xs text-gray-500">Expiring Soon</p>
          </div>
          <div className="card p-5 text-center">
            <AlertTriangle className="w-6 h-6 text-red-500 mx-auto mb-1" />
            <p className="text-2xl font-bold text-red-600">{expiredCount}</p>
            <p className="text-xs text-gray-500">Expired</p>
          </div>
        </div>

        {/* Document Tracker */}
        <div className="card overflow-hidden overflow-x-auto">
          <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-500" />
            <h3 className="text-sm font-semibold">Document Tracker</h3>
          </div>
          <table className="w-full text-sm min-w-[550px]">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500">Document</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500">Hub</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500">Expiry Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {DOCUMENTS.map((doc, i) => {
                const cfg = STATUS_CONFIG[doc.status];
                return (
                  <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-5 py-3 font-medium">{doc.name}</td>
                    <td className="px-5 py-3 text-gray-500">{doc.hub}</td>
                    <td className="px-5 py-3">
                      <span className={cn('badge text-xs flex items-center gap-1 w-fit', cfg.color)}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-gray-500">{doc.expires}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
