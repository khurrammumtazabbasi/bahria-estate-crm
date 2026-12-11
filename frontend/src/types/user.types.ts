import { UserRole } from './auth.types';

// Staff / Agent account returned from /api/users
export interface StaffMember {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  branch?: string;
  phone?: string;
  isActive: boolean;
  createdAt?: string;
}

// Lightweight agent item for assignment dropdowns
export interface AgentOption {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  branch?: string;
}

// Payload for creating a new staff account
export interface CreateStaffPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  branch?: string;
}
