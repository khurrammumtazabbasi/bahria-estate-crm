import { UserRole } from '../models/User';

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  branch?: string;
  phone?: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface JwtUserPayload {
  id: string;
  role: UserRole;
  name: string;
  email: string;
}
