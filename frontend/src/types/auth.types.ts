// User roles in the CRM system
export type UserRole = 'admin' | 'user';

// Authenticated user profile returned from backend
export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  branch?: string;
}

// Login API response shape
export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  expiresIn: string;
  user: AuthUser;
}

// Decoded JWT payload shape
export interface DecodedToken {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  exp: number;
  iat: number;
}
