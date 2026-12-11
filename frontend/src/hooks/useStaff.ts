import { useState, useEffect, useCallback } from 'react';
import { StaffMember } from '../types/user.types';
import { deleteUserApi, getAllUsersApi, updateUserStatusApi } from '../services/userService';

// Custom hook for CEO staff management (list, toggle active, delete)
export const useStaff = (onStaffChanged?: () => void) => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllUsersApi();
      setStaff(data);
    } catch (err) {
      console.error('Failed to fetch staff:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const toggleStaffStatus = async (member: StaffMember) => {
    const res = await updateUserStatusApi(member._id, !member.isActive);
    if (res.success) {
      setStaff((prev) =>
        prev.map((m) => (m._id === member._id ? { ...m, isActive: !m.isActive } : m))
      );
      if (onStaffChanged) onStaffChanged();
    }
  };

  const removeStaff = async (userId: string) => {
    const res = await deleteUserApi(userId);
    if (res.success) {
      setStaff((prev) => prev.filter((m) => m._id !== userId));
      if (onStaffChanged) onStaffChanged();
    }
    return res;
  };

  return {
    staff,
    loading,
    fetchStaff,
    toggleStaffStatus,
    removeStaff
  };
};
