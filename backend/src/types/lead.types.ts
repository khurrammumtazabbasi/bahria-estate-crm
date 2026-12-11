import { QueryFilter } from 'mongoose';
import { ICsvBatch } from '../models/CsvBatch';
import { ILead, LeadStatus } from '../models/Lead';

export interface LeadFilterQuery {
  agentId?: string;
  status?: string;
  sector?: string;
  propertyType?: string;
  search?: string;
  [key: string]: string | undefined;
}

export interface StatsFilterQuery {
  agentId?: string;
  [key: string]: string | undefined;
}

export interface CreateLeadBody {
  clientName: string;
  phone: string;
  email?: string;
  propertyType: string;
  sector: string;
  budget: number;
  budgetUnit?: 'Lakh' | 'Crore';
  status?: LeadStatus;
  notes?: string;
  source?: 'Manual Add' | 'CSV Import' | 'Website Inquiry' | 'Referral';
  assignedTo?: string;
}

export interface UpdateLeadBody {
  clientName?: string;
  phone?: string;
  email?: string;
  propertyType?: string;
  sector?: string;
  budget?: number;
  budgetUnit?: 'Lakh' | 'Crore';
  status?: LeadStatus;
  notes?: string;
}

export interface ReassignBody {
  newOwnerId: string;
}

export type CsvLeadRow = Record<string, string | number | undefined>;

export interface BulkImportBody {
  leads: CsvLeadRow[];
  assignToAgentId?: string;
  fileName?: string;
}

export interface SendCampaignBody {
  leadIds: string[];
  subjectTemplate: string;
  bodyTemplate: string;
}

export interface CampaignErrorItem {
  leadId: string;
  email: string;
  error?: string;
}

export type LeadMongoFilter = QueryFilter<ILead>;

export type BatchMongoFilter = QueryFilter<ICsvBatch>;
