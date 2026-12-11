import api from '../api/axios';
import { DashboardStats, Lead, LeadFilters, LeadPayload } from '../types/lead.types';

// Fetch leads using optional role/search/sector/status filters
export const getLeadsApi = async (filters: LeadFilters = {}): Promise<Lead[]> => {
  const params: Record<string, string> = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.agentId && filters.agentId !== 'all') params.agentId = filters.agentId;
  if (filters.sector && filters.sector !== 'all') params.sector = filters.sector;
  if (filters.status && filters.status !== 'all') params.status = filters.status;

  const res = await api.get<{ success: boolean; data: Lead[] }>('/leads', { params });
  return res.data.data || [];
};

// Fetch KPI counts (CEO can filter by agentId)
export const getStatsApi = async (agentId?: string): Promise<DashboardStats> => {
  const params: Record<string, string> = {};
  if (agentId && agentId !== 'all') params.agentId = agentId;

  const res = await api.get<{ success: boolean; stats: DashboardStats }>('/leads/stats', { params });
  return res.data.stats;
};

// Create a new lead
export const createLeadApi = async (payload: LeadPayload): Promise<{ success: boolean; message: string }> => {
  const res = await api.post('/leads', payload);
  return res.data;
};

// Update an existing lead (or its status)
export const updateLeadApi = async (
  leadId: string,
  payload: Partial<LeadPayload>
): Promise<{ success: boolean; message: string }> => {
  const res = await api.put(`/leads/${leadId}`, payload);
  return res.data;
};

// Delete a lead by ID
export const deleteLeadApi = async (leadId: string): Promise<{ success: boolean; message: string }> => {
  const res = await api.delete(`/leads/${leadId}`);
  return res.data;
};

// Reassign a single lead to another agent (CEO only)
export const reassignLeadApi = async (
  leadId: string,
  newOwnerId: string
): Promise<{ success: boolean; message: string }> => {
  const res = await api.patch(`/leads/${leadId}/reassign`, { newOwnerId });
  return res.data;
};
