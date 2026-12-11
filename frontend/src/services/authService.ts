import api from '../api/axios';
import { LoginResponse } from '../types/auth.types';

// Authenticate user or CEO and return JWT + user profile
export const loginUserApi = async (email: string, password: string): Promise<LoginResponse> => {
  const res = await api.post<LoginResponse>('/auth/login', { email, password });
  return res.data;
};
