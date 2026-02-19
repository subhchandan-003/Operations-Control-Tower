import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit'
  });
}

export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)}, ${formatTime(date)}`;
}

export function timeAgo(date: string | Date): string {
  const now = new Date().getTime();
  const then = new Date(date).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function slaTimeRemaining(deadline: string | Date): { text: string; isBreached: boolean; urgency: string } {
  const now = new Date().getTime();
  const dl = new Date(deadline).getTime();
  const diff = dl - now;
  
  if (diff <= 0) {
    const overMins = Math.abs(Math.floor(diff / 60000));
    const overHrs = Math.floor(overMins / 60);
    return {
      text: overHrs > 0 ? `${overHrs}h ${overMins % 60}m overdue` : `${overMins}m overdue`,
      isBreached: true,
      urgency: 'critical'
    };
  }
  
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  
  return {
    text: hrs > 0 ? `${hrs}h ${mins % 60}m left` : `${mins}m left`,
    isBreached: false,
    urgency: mins < 15 ? 'critical' : mins < 30 ? 'high' : mins < 60 ? 'medium' : 'low'
  };
}

export function severityColor(severity: string): string {
  const map: Record<string, string> = {
    critical: 'badge-critical',
    high: 'badge-high',
    medium: 'badge-medium',
    low: 'badge-low',
  };
  return map[severity] || 'badge-muted';
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    active: 'text-green-600', online: 'text-green-600', good: 'text-green-600',
    completed: 'text-green-600', resolved: 'text-green-600', delivered: 'text-green-600',
    warning: 'text-yellow-600', at_risk: 'text-yellow-600', medium: 'text-yellow-600',
    maintenance: 'text-yellow-600', delayed: 'text-yellow-600',
    critical: 'text-red-600', danger: 'text-red-600', offline: 'text-red-600',
    breached: 'text-red-600', rejected: 'text-red-600', malfunction: 'text-red-600',
    in_transit: 'text-blue-600', in_progress: 'text-blue-600', loading: 'text-blue-600',
    scheduled: 'text-gray-600', pending: 'text-gray-600', open: 'text-gray-600',
  };
  return map[status] || 'text-gray-600';
}

export function formatNumber(num: number, decimals = 0): string {
  return num.toLocaleString('en-IN', { maximumFractionDigits: decimals });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

export function percentChange(current: number, previous: number): { value: number; direction: 'up' | 'down' | 'flat' } {
  if (previous === 0) return { value: 0, direction: 'flat' };
  const change = ((current - previous) / previous) * 100;
  return {
    value: Math.abs(Number(change.toFixed(1))),
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat'
  };
}
