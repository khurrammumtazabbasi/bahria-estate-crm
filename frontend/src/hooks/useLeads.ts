import { useState, useEffect, useCallback } from 'react';
import { Lead, LeadFilters, LeadStatus } from '../types/lead.types';
import { deleteLeadApi, getLeadsApi, updateLeadApi } from '../services/leadService';

// Custom hook to fetch and manage leads with filters
export const useLeads = (filters: LeadFilters) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState<boolean>(true);

  const fetchLeads = useCallback(async () => {
    setLeadsLoading(true);
    try {
      const data = await getLeadsApi(filters);
      setLeads(data);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLeadsLoading(false);
    }
  }, [filters.search, filters.agentId, filters.sector, filters.status]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  // Update a single lead's status inline without reloading the full table
  const updateLeadStatus = async (leadId: string, newStatus: LeadStatus) => {
    const res = await updateLeadApi(leadId, { status: newStatus });
    if (res.success) {
      setLeads((prev) =>
        prev.map((item) => (item._id === leadId ? { ...item, status: newStatus } : item))
      );
    }
    return res;
  };

  // Delete a lead by ID
  const deleteLead = async (leadId: string) => {
    return deleteLeadApi(leadId);
  };

  return {
    leads,
    leadsLoading,
    fetchLeads,
    updateLeadStatus,
    deleteLead
  };
};
