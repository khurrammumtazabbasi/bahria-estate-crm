import { useState } from 'react';
import { sendCampaignApi } from '../services/batchService';

interface CampaignSummary {
  count: number;
  failed: number;
  total: number;
}

// Custom hook to dispatch Nodemailer email campaigns
export const useEmailCampaign = (onCampaignComplete?: (sentCount: number) => void) => {
  const [isSending, setIsSending] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [campaignResult, setCampaignResult] = useState<CampaignSummary | null>(null);
  const [campaignError, setCampaignError] = useState<string>('');

  const launchCampaign = async (leadIds: string[], subjectTemplate: string, bodyTemplate: string) => {
    if (leadIds.length === 0) return;

    setIsSending(true);
    setCampaignResult(null);
    setCampaignError('');
    setProgress(25);

    try {
      const data = await sendCampaignApi({ leadIds, subjectTemplate, bodyTemplate });
      setProgress(100);

      if (data.success) {
        const sentCount = data.sentCount || 0;
        const failedCount = data.failedCount || 0;

        setCampaignResult({
          count: sentCount,
          failed: failedCount,
          total: leadIds.length
        });

        if (sentCount === 0 && data.errors && data.errors.length > 0) {
          setCampaignError(data.errors[0].error || 'Failed to send emails. Check SMTP configuration.');
        }

        if (onCampaignComplete && sentCount > 0) {
          onCampaignComplete(sentCount);
        }
      } else {
        setCampaignError(data.message || 'Campaign dispatch failed.');
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setCampaignError(error.response?.data?.message || 'Failed to launch email campaign. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return {
    isSending,
    progress,
    campaignResult,
    campaignError,
    launchCampaign
  };
};
