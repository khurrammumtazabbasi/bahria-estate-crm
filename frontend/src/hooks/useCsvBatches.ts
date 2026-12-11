import { useState, useEffect, useCallback } from 'react';
import { CsvBatch, CsvBatchStats } from '../types/batch.types';
import { deleteCsvBatchApi, getCsvBatchesApi, getCsvBatchStatsApi } from '../services/batchService';

// Custom hook to fetch and manage CSV batches (and optional CEO stats)
export const useCsvBatches = (includeStats: boolean = false) => {
  const [batches, setBatches] = useState<CsvBatch[]>([]);
  const [batchStats, setBatchStats] = useState<CsvBatchStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchBatchData = useCallback(async () => {
    setLoading(true);
    try {
      if (includeStats) {
        const [batchList, statsData] = await Promise.all([
          getCsvBatchesApi(),
          getCsvBatchStatsApi()
        ]);
        setBatches(batchList);
        setBatchStats(statsData);
      } else {
        const batchList = await getCsvBatchesApi();
        setBatches(batchList.filter((b) => !b.deletedByAgent));
      }
    } catch (err) {
      console.error('Failed to fetch CSV batches:', err);
    } finally {
      setLoading(false);
    }
  }, [includeStats]);

  useEffect(() => {
    fetchBatchData();
  }, [fetchBatchData]);

  const deleteBatch = async (batchId: string) => {
    const res = await deleteCsvBatchApi(batchId);
    if (res.success) {
      setBatches((prev) => prev.filter((b) => b._id !== batchId));
    }
    return res;
  };

  return {
    batches,
    batchStats,
    loading,
    fetchBatchData,
    deleteBatch
  };
};
