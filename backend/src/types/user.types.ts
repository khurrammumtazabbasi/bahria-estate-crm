import { UserRole } from '../models/User';

export interface IdParams {
  id: string;
  [key: string]: string;
}

export interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  phone?: string;
  branch?: string;
}

export interface UpdateUserBody {
  isActive?: boolean;
  role?: UserRole;
  branch?: string;
  phone?: string;
}
