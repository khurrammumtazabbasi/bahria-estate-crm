import { useState, useEffect, useCallback } from 'react';
import { AgentOption } from '../types/user.types';
import { getAgentsDropdownApi } from '../services/userService';

// Custom hook to fetch active agents list for dropdowns
export const useAgents = () => {
  const [agents, setAgents] = useState<AgentOption[]>([]);

  const fetchAgents = useCallback(async () => {
    try {
      const data = await getAgentsDropdownApi();
      setAgents(data);
    } catch (err) {
      console.error('Failed to fetch agents:', err);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  return {
    agents,
    fetchAgents
  };
};
