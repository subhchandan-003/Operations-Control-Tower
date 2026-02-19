'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TopBar from '@/components/layout/TopBar';
import HubCard from '@/components/ui/HubCard';
import { SkeletonCard } from '@/components/ui/Skeletons';
import api from '@/lib/api';

export default function HubsPage() {
  const [hubs, setHubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const router = useRouter();

  const fetchHubs = async () => {
    setLoading(true);
    try {
      const res = await api.getHubs();
      setHubs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHubs(); }, []);

  const filtered = filter === 'all' ? hubs : hubs.filter(h => h.status === filter);

  return (
    <DashboardLayout>
      <TopBar title="Hubs" subtitle={`${hubs.length} hubs in network`} onRefresh={fetchHubs}>
        <div className="flex items-center gap-1">
          {['all', 'active', 'maintenance', 'inactive'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={filter === f ? 'chip-active' : 'chip'}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </TopBar>
      <div className="p-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(hub => (
              <HubCard key={hub._id} hub={hub} onClick={() => router.push(`/hubs/${hub._id}`)} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
