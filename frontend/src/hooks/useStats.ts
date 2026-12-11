import { useState, useEffect, useCallback } from 'react';
import { DashboardStats } from '../types/lead.types';
import { getStatsApi } from '../services/leadService';

// Custom hook to fetch dashboard KPI statistics
export const useStats = (agentId?: string) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState<boolean>(true);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await getStatsApi(agentId);
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, [agentId]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return {
    stats,
    statsLoading,
    fetchStats
  };
};
