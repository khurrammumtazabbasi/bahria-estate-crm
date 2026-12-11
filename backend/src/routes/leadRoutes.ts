import express from 'express';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  reassignLead,
  getDashboardStats,
  bulkImportCSV,
  getCsvBatches,
  reassignCsvBatch,
  getCsvBatchStats,
  deleteAgentCsvBatch,
  sendCampaign
} from '../controllers/leadController';
import { protect, adminOnly } from '../middleware/auth';

const router = express.Router();

// All Lead routes require authentication
router.use(protect);

// 1. Dashboard Stats
router.get('/stats', getDashboardStats);

// 2. CSV Batches Management
router.get('/batches', getCsvBatches);
router.get('/batches/stats', getCsvBatchStats);
router.patch('/batches/:id/reassign', adminOnly, reassignCsvBatch);
router.delete('/batches/:id', deleteAgentCsvBatch);

// 3. Bulk CSV Import
router.post('/bulk-import', bulkImportCSV);

// 4. Send Email Campaign
router.post('/send-campaign', sendCampaign);

// 5. Reassign Lead (Admin / CEO Only)
router.patch('/:id/reassign', adminOnly, reassignLead);

// 6. Standard CRUD Routes
router.route('/')
  .get(getLeads)
  .post(createLead);

router.route('/:id')
  .get(getLeadById)
  .put(updateLead)
  .delete(deleteLead);

export default router;
