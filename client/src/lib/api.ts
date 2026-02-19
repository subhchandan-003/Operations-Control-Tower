const API_BASE = '/api';

interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: { total: number; page: number; pages: number };
  stats?: any;
}

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('oct_token', token);
    } else {
      localStorage.removeItem('oct_token');
    }
  }

  getToken(): string | null {
    if (!this.token) {
      this.token = typeof window !== 'undefined' ? localStorage.getItem('oct_token') : null;
    }
    return this.token;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    const json = await res.json();

    if (res.status === 401 && !endpoint.includes('/auth/login')) {
      this.setToken(null);
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    if (!res.ok) throw new Error(json.message || 'API Error');
    return json;
  }

  // Auth
  login(email: string, password: string) {
    return this.request<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }
  getMe() { return this.request<any>('/auth/me'); }

  // Overview
  getOverview(hubId?: string) { 
    return this.request<any>(`/overview${hubId ? `?hubId=${hubId}` : ''}`); 
  }

  // Hubs
  getHubs() { return this.request<any[]>('/hubs'); }
  getHub(id: string) { return this.request<any>(`/hubs/${id}`); }
  getHubInventory(id: string, params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any[]>(`/hubs/${id}/inventory${qs}`);
  }
  getHubExceptions(id: string) { return this.request<any[]>(`/hubs/${id}/exceptions`); }
  getHubTimeline(id: string) { return this.request<any[]>(`/hubs/${id}/timeline`); }

  // Lots
  getLots(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any[]>(`/lots${qs}`);
  }
  getLot(id: string) { return this.request<any>(`/lots/${id}`); }
  updateLot(id: string, data: any) {
    return this.request<any>(`/lots/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }

  // Trips
  getTrips(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any[]>(`/trips${qs}`);
  }
  getTrip(id: string) { return this.request<any>(`/trips/${id}`); }
  updateTripStatus(id: string, status: string, notes?: string) {
    return this.request<any>(`/trips/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    });
  }

  // Dispatch
  getDispatchBoard(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/dispatch/board${qs}`);
  }

  // Exceptions
  getExceptions(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/exceptions${qs}`);
  }
  getException(id: string) { return this.request<any>(`/exceptions/${id}`); }
  createException(data: any) {
    return this.request<any>('/exceptions', { method: 'POST', body: JSON.stringify(data) });
  }
  assignException(id: string, ownerId: string) {
    return this.request<any>(`/exceptions/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({ ownerId }),
    });
  }
  resolveException(id: string, data: any) {
    return this.request<any>(`/exceptions/${id}/resolve`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
  addExceptionComment(id: string, text: string) {
    return this.request<any>(`/exceptions/${id}/comment`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
  }
  addExceptionAction(id: string, action: string, notes: string) {
    return this.request<any>(`/exceptions/${id}/action`, {
      method: 'POST',
      body: JSON.stringify({ action, notes }),
    });
  }

  // Quality
  getQualityOverview(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/quality/overview${qs}`);
  }
  getCompliance(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/quality/compliance${qs}`);
  }

  // Finance
  getFinanceOverview(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/finance/overview${qs}`);
  }
  getReconciliation(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/finance/reconciliation${qs}`);
  }

  // KPI
  getKpiLatest(hubId?: string) {
    return this.request<any>(`/kpi/latest${hubId ? `?hubId=${hubId}` : ''}`);
  }
  getKpiTrend(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/kpi/trend${qs}`);
  }
  getKpiNetwork() { return this.request<any>('/kpi/network'); }

  // Sensors
  getSensorReadings(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any[]>(`/sensors/readings${qs}`);
  }

  // Audit
  getAuditEvents(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/audit${qs}`);
  }

  // Users
  getUsers(params?: Record<string, string>) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<any>(`/users${qs}`);
  }
  createUser(data: any) {
    return this.request<any>('/users', { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } });
  }
  updateUser(id: string, data: any) {
    return this.request<any>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } });
  }

  // Inventory
  getInventorySummary(hubId?: string) {
    return this.request<any>(`/inventory/summary${hubId ? `?hubId=${hubId}` : ''}`);
  }
}

export const api = new ApiClient();
export default api;
