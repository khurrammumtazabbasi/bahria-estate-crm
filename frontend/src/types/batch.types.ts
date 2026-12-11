// CSV Batch record returned from /api/leads/batches
export interface CsvBatch {
  _id: string;
  fileName: string;
  totalLeads: number;
  assignedTo?: string | { _id: string; name: string; email?: string; role?: string } | null;
  assignedToName: string;
  uploadedBy?: string;
  uploadedByName?: string;
  deletedByAgent?: boolean;
  deletedByAgentName?: string;
  deletedAt?: string | null;
  createdAt: string;
}

// Per-agent CSV allocation summary
export interface BatchDistributionItem {
  agentName: string;
  fileCount: number;
  totalLeads: number;
}

// Aggregate CSV batch stats
export interface CsvBatchStats {
  totalFiles: number;
  totalLeads: number;
  distribution: BatchDistributionItem[];
}

// Result returned from POST /api/leads/send-campaign
export interface CampaignResult {
  success: boolean;
  message: string;
  sentCount: number;
  failedCount: number;
  errors?: Array<{ leadId: string; email: string; error?: string }>;
}
