// Allowed lead pipeline stages
export type LeadStatus =
  | 'New Inquiry'
  | 'Contacted'
  | 'Site Visit Scheduled'
  | 'Token Discussion'
  | 'Deal Closed'
  | 'Lost';

// Lead document returned from MongoDB
export interface Lead {
  _id: string;
  owner: string | { _id: string; name: string; email?: string; phone?: string; role?: string };
  ownerName: string;
  clientName: string;
  phone: string;
  email?: string;
  propertyType: string;
  sector: string;
  budget: number;
  budgetUnit: 'Lakh' | 'Crore';
  status: LeadStatus;
  notes?: string;
  source?: string;
  batchId?: string | null;
  batchName?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Query filters for fetching leads
export interface LeadFilters {
  search?: string;
  agentId?: string;
  sector?: string;
  status?: string;
}

// Dashboard KPI summary counts
export interface DashboardStats {
  totalLeads: number;
  newInquiries: number;
  contacted: number;
  siteVisits: number;
  tokenDiscussions: number;
  dealsClosed: number;
  lost: number;
}

// Form payload for creating or updating a lead
export interface LeadPayload {
  clientName: string;
  phone: string;
  email?: string;
  propertyType: string;
  sector: string;
  budget: number;
  budgetUnit: 'Lakh' | 'Crore';
  status: LeadStatus;
  assignedTo?: string;
  notes?: string;
}
