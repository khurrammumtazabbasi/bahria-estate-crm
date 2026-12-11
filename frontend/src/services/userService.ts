import api from '../api/axios';
import { AgentOption, CreateStaffPayload, StaffMember } from '../types/user.types';

// Fetch active agents for dropdowns
export const getAgentsDropdownApi = async (): Promise<AgentOption[]> => {
  const res = await api.get<{ success: boolean; data: AgentOption[] }>('/users/dropdown');
  return res.data.data || [];
};

// Fetch all staff members (CEO only)
export const getAllUsersApi = async (): Promise<StaffMember[]> => {
  const res = await api.get<{ success: boolean; data: StaffMember[] }>('/users');
  return res.data.data || [];
};

// Create a new staff account (CEO only)
export const createUserApi = async (payload: CreateStaffPayload): Promise<{ success: boolean; message: string }> => {
  const res = await api.post('/users', payload);
  return res.data;
};

// Toggle staff active/inactive status (CEO only)
export const updateUserStatusApi = async (
  userId: string,
  isActive: boolean
): Promise<{ success: boolean; message: string }> => {
  const res = await api.put(`/users/${userId}`, { isActive });
  return res.data;
};

// Permanently delete a staff member (CEO only)
export const deleteUserApi = async (userId: string): Promise<{ success: boolean; message: string }> => {
  const res = await api.delete(`/users/${userId}`);
  return res.data;
};
