import api from '../api/axios';
import { CampaignResult, CsvBatch, CsvBatchStats } from '../types/batch.types';

// Bulk import parsed CSV rows
export const bulkImportCsvApi = async (payload: {
  leads: Array<Record<string, unknown>>;
  assignToAgentId?: string;
  fileName: string;
}): Promise<{ success: boolean; count: number; message: string }> => {
  const res = await api.post('/leads/bulk-import', payload);
  return res.data;
};

// Fetch CSV batches (CEO sees all; Agent sees assigned)
export const getCsvBatchesApi = async (): Promise<CsvBatch[]> => {
  const res = await api.get<{ success: boolean; data: CsvBatch[] }>('/leads/batches');
  return res.data.data || [];
};

// Fetch aggregate CSV batch stats (CEO only)
export const getCsvBatchStatsApi = async (): Promise<CsvBatchStats> => {
  const res = await api.get<{ success: boolean; stats: CsvBatchStats }>('/leads/batches/stats');
  return res.data.stats;
};

// Reassign an entire CSV batch and its leads (CEO only)
export const reassignCsvBatchApi = async (
  batchId: string,
  newOwnerId: string
): Promise<{ success: boolean; message: string }> => {
  const res = await api.patch(`/leads/batches/${batchId}/reassign`, { newOwnerId });
  return res.data;
};

// Delete CSV batch (CEO = permanent delete, Agent = soft delete)
export const deleteCsvBatchApi = async (batchId: string): Promise<{ success: boolean; message: string }> => {
  const res = await api.delete(`/leads/batches/${batchId}`);
  return res.data;
};

// Send bulk email campaign via Nodemailer backend
export const sendCampaignApi = async (payload: {
  leadIds: string[];
  subjectTemplate: string;
  bodyTemplate: string;
}): Promise<CampaignResult> => {
  const res = await api.post<CampaignResult>('/leads/send-campaign', payload);
  return res.data;
};
