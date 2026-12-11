import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Lead, { LeadStatus } from '../models/Lead';
import User from '../models/User';
import CsvBatch from '../models/CsvBatch';
import DeletedFile from '../models/DeletedFile';
import { sendEmail } from '../config/mailer';
import { IdParams } from '../types/user.types';
import {
  BatchMongoFilter,
  BulkImportBody,
  CampaignErrorItem,
  CreateLeadBody,
  LeadFilterQuery,
  LeadMongoFilter,
  ReassignBody,
  SendCampaignBody,
  StatsFilterQuery,
  UpdateLeadBody
} from '../types/lead.types';
import {
  applyEmailTemplate,
  canAccessLead,
  getOwnerIdString,
  mapCsvRowToLead
} from '../utils/leadHelpers';
import { requireAuthUser, sendServerError } from '../utils/responseHelper';

// 1. GET ALL LEADS (Role-Based Filtering)
// CEO / Admin: Sees all agency leads (can filter by agent, sector, status, search)
// Agent / User: Sees only their own assigned leads
export const getLeads = async (
  req: Request<Record<string, never>, unknown, unknown, LeadFilterQuery>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const { agentId, status, sector, propertyType, search } = req.query;
    const filter: LeadMongoFilter = {};

    if (authUser.role === 'admin') {
      if (agentId && agentId !== 'all') {
        filter.owner = agentId;
      }
    } else {
      filter.owner = authUser._id;
    }

    if (status && status !== 'all') {
      filter.status = status as LeadStatus;
    }

    if (sector && sector !== 'all') {
      filter.sector = sector;
    }

    if (propertyType && propertyType !== 'all') {
      filter.propertyType = new RegExp(String(propertyType), 'i');
    }

    if (search && String(search).trim() !== '') {
      const searchStr = String(search);
      filter.$or = [
        { clientName: { $regex: searchStr, $options: 'i' } },
        { phone: { $regex: searchStr, $options: 'i' } },
        { sector: { $regex: searchStr, $options: 'i' } },
        { propertyType: { $regex: searchStr, $options: 'i' } }
      ];
    }

    const leads = await Lead.find(filter)
      .populate('owner', 'name email phone role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leads.length,
      data: leads
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to retrieve leads from database', 'getLeads');
  }
};

// 2. GET SINGLE LEAD BY ID (Enforces agent ownership check)
export const getLeadById = async (
  req: Request<IdParams>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const lead = await Lead.findById(req.params.id).populate('owner', 'name email phone');
    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    const ownerId = getOwnerIdString(
      lead.owner as mongoose.Types.ObjectId | { _id: mongoose.Types.ObjectId }
    );

    if (!canAccessLead(authUser, ownerId)) {
      res.status(403).json({
        success: false,
        message: "Access Forbidden: You do not have permission to view another agent's lead!"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: lead
    });
  } catch (err) {
    sendServerError(res, err, 'Error fetching lead details', 'getLeadById');
  }
};

// 3. CREATE NEW LEAD (CEO can assign to any agent; Agent auto-assigns to self)
export const createLead = async (
  req: Request<Record<string, never>, unknown, CreateLeadBody>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const { clientName, phone, email, propertyType, sector, budget, budgetUnit, status, notes, source, assignedTo } =
      req.body;

    if (!clientName || !phone || !propertyType || !sector || budget === undefined) {
      res.status(400).json({
        success: false,
        message: 'Please provide all required fields: clientName, phone, propertyType, sector, and budget.'
      });
      return;
    }

    let assignedOwnerId = authUser._id;
    let assignedOwnerName = authUser.name;

    if (authUser.role === 'admin' && assignedTo) {
      const targetUser = await User.findById(assignedTo);
      if (targetUser) {
        assignedOwnerId = targetUser._id;
        assignedOwnerName = targetUser.name;
      }
    }

    const newLead = await Lead.create({
      owner: assignedOwnerId,
      ownerName: assignedOwnerName,
      clientName,
      phone,
      email: email || '',
      propertyType,
      sector,
      budget,
      budgetUnit: budgetUnit || 'Crore',
      status: status || 'New Inquiry',
      notes: notes || '',
      source: source || 'Manual Add'
    });

    res.status(201).json({
      success: true,
      message: 'Lead created successfully!',
      data: newLead
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to create lead', 'createLead');
  }
};

// 4. UPDATE LEAD (Status, Notes, Client Info — owner or CEO only)
export const updateLead = async (
  req: Request<IdParams, unknown, UpdateLeadBody>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    if (!canAccessLead(authUser, lead.owner.toString())) {
      res.status(403).json({
        success: false,
        message: "Access Forbidden: You cannot edit another agent's lead!"
      });
      return;
    }

    const { clientName, phone, email, propertyType, sector, budget, budgetUnit, status, notes } = req.body;
    if (clientName !== undefined) lead.clientName = clientName;
    if (phone !== undefined) lead.phone = phone;
    if (email !== undefined) lead.email = email;
    if (propertyType !== undefined) lead.propertyType = propertyType;
    if (sector !== undefined) lead.sector = sector;
    if (budget !== undefined) lead.budget = budget;
    if (budgetUnit !== undefined) lead.budgetUnit = budgetUnit;
    if (status !== undefined) lead.status = status;
    if (notes !== undefined) lead.notes = notes;

    await lead.save();

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: lead
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to update lead', 'updateLead');
  }
};

// 5. DELETE LEAD (Agent can delete only own leads; CEO can delete any)
export const deleteLead = async (
  req: Request<IdParams>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    if (!canAccessLead(authUser, lead.owner.toString())) {
      res.status(403).json({
        success: false,
        message: "Access Forbidden: You cannot delete another agent's lead!"
      });
      return;
    }

    await Lead.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to delete lead', 'deleteLead');
  }
};

// 6. REASSIGN LEAD (CEO transfers a single lead to another agent)
export const reassignLead = async (
  req: Request<IdParams, unknown, ReassignBody>,
  res: Response
): Promise<void> => {
  try {
    const { newOwnerId } = req.body;

    if (!newOwnerId) {
      res.status(400).json({
        success: false,
        message: 'Please provide newOwnerId to reassign this lead.'
      });
      return;
    }

    const newOwner = await User.findById(newOwnerId);
    if (!newOwner) {
      res.status(404).json({
        success: false,
        message: 'Target agent does not exist in system.'
      });
      return;
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found' });
      return;
    }

    const previousOwnerName = lead.ownerName;
    lead.owner = newOwner._id;
    lead.ownerName = newOwner.name;

    await lead.save();

    res.status(200).json({
      success: true,
      message: `Lead successfully transferred from ${previousOwnerName} to ${newOwner.name}!`,
      data: lead
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to reassign lead', 'reassignLead');
  }
};

// 7. GET DASHBOARD STATS (Runs parallel count queries via Promise.all for KPI cards)
export const getDashboardStats = async (
  req: Request<Record<string, never>, unknown, unknown, StatsFilterQuery>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const filter: LeadMongoFilter = {};

    if (authUser.role !== 'admin') {
      filter.owner = authUser._id;
    } else if (req.query.agentId && req.query.agentId !== 'all') {
      filter.owner = req.query.agentId;
    }

    const [
      totalLeads,
      newInquiries,
      contacted,
      siteVisits,
      tokenDiscussions,
      dealsClosed,
      lost
    ] = await Promise.all([
      Lead.countDocuments(filter),
      Lead.countDocuments({ ...filter, status: 'New Inquiry' }),
      Lead.countDocuments({ ...filter, status: 'Contacted' }),
      Lead.countDocuments({ ...filter, status: 'Site Visit Scheduled' }),
      Lead.countDocuments({ ...filter, status: 'Token Discussion' }),
      Lead.countDocuments({ ...filter, status: 'Deal Closed' }),
      Lead.countDocuments({ ...filter, status: 'Lost' })
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalLeads,
        newInquiries,
        contacted,
        siteVisits,
        tokenDiscussions,
        dealsClosed,
        lost
      }
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to calculate dashboard statistics', 'getDashboardStats');
  }
};

// 8. BULK IMPORT CSV LEADS (Creates a CsvBatch record and bulk-inserts mapped leads)
export const bulkImportCSV = async (
  req: Request<Record<string, never>, unknown, BulkImportBody>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const { leads, assignToAgentId, fileName } = req.body;

    if (!leads || !Array.isArray(leads) || leads.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Please provide an array of lead objects to import.'
      });
      return;
    }

    let defaultOwnerId = authUser._id;
    let defaultOwnerName = authUser.name;

    if (authUser.role === 'admin' && assignToAgentId) {
      const targetUser = await User.findById(assignToAgentId);
      if (targetUser) {
        defaultOwnerId = targetUser._id;
        defaultOwnerName = targetUser.name;
      }
    } else if (authUser.role === 'admin' && !assignToAgentId) {
      defaultOwnerId = authUser._id;
      defaultOwnerName = 'CEO Office Pool';
    }

    const actualFileName = fileName || `Batch_${new Date().toISOString().slice(0, 10)}.csv`;

    const batch = await CsvBatch.create({
      fileName: actualFileName,
      totalLeads: leads.length,
      assignedTo: defaultOwnerId,
      assignedToName: defaultOwnerName,
      uploadedBy: authUser._id,
      uploadedByName: authUser.name
    });

    const leadsToInsert = leads.map((item) =>
      mapCsvRowToLead(item, defaultOwnerId, defaultOwnerName, batch._id, actualFileName)
    );

    const inserted = await Lead.insertMany(leadsToInsert);

    res.status(201).json({
      success: true,
      message: `Successfully imported ${inserted.length} leads under batch "${actualFileName}"!`,
      count: inserted.length,
      batch
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to import CSV leads', 'bulkImportCSV');
  }
};

// 9. GET ALL CSV BATCHES (CEO sees all; Agent sees only assigned batches)
export const getCsvBatches = async (req: Request, res: Response): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const filter: BatchMongoFilter = {};
    if (authUser.role !== 'admin') {
      filter.assignedTo = authUser._id;
    }

    const batches = await CsvBatch.find(filter)
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: batches.length,
      data: batches
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to retrieve CSV batches', 'getCsvBatches');
  }
};

// 10. REASSIGN ENTIRE CSV BATCH (Updates batch owner and all its leads via updateMany)
export const reassignCsvBatch = async (
  req: Request<IdParams, unknown, ReassignBody>,
  res: Response
): Promise<void> => {
  try {
    const { newOwnerId } = req.body;
    if (!newOwnerId) {
      res.status(400).json({
        success: false,
        message: 'Please provide newOwnerId.'
      });
      return;
    }

    const targetUser = await User.findById(newOwnerId);
    if (!targetUser) {
      res.status(404).json({
        success: false,
        message: 'Target agent does not exist.'
      });
      return;
    }

    const batch = await CsvBatch.findById(req.params.id);
    if (!batch) {
      res.status(404).json({
        success: false,
        message: 'CSV batch not found.'
      });
      return;
    }

    const oldOwnerName = batch.assignedToName;
    batch.assignedTo = targetUser._id;
    batch.assignedToName = targetUser.name;
    await batch.save();

    const updateResult = await Lead.updateMany(
      { batchId: batch._id },
      { $set: { owner: targetUser._id, ownerName: targetUser.name } }
    );

    res.status(200).json({
      success: true,
      message: `Batch "${batch.fileName}" (${updateResult.modifiedCount} leads) successfully transferred from ${oldOwnerName} to ${targetUser.name}!`,
      data: batch
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to reassign CSV batch', 'reassignCsvBatch');
  }
};

// 11. GET CSV BATCH STATS (Calculates total files, total leads, and per-agent breakdown)
export const getCsvBatchStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const batches = await CsvBatch.find({});
    const totalFiles = batches.length;
    const totalLeads = batches.reduce((sum, b) => sum + (b.totalLeads || 0), 0);

    const distributionMap: Record<string, { agentName: string; fileCount: number; totalLeads: number }> = {};

    batches.forEach((b) => {
      const owner = b.assignedToName || 'Unassigned Pool';
      if (!distributionMap[owner]) {
        distributionMap[owner] = {
          agentName: owner,
          fileCount: 0,
          totalLeads: 0
        };
      }
      distributionMap[owner].fileCount += 1;
      distributionMap[owner].totalLeads += b.totalLeads || 0;
    });

    res.status(200).json({
      success: true,
      stats: {
        totalFiles,
        totalLeads,
        distribution: Object.values(distributionMap)
      }
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to calculate batch stats', 'getCsvBatchStats');
  }
};

// 12. DELETE CSV BATCH (CEO = Archive to deletedfiles + remove from active DB | Agent = Soft Delete flag only)
export const deleteAgentCsvBatch = async (
  req: Request<IdParams>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const batch = await CsvBatch.findById(req.params.id);
    if (!batch) {
      res.status(404).json({ success: false, message: 'CSV batch not found.' });
      return;
    }

    if (authUser.role === 'admin') {
      const batchLeads = await Lead.find({ batchId: batch._id }).lean();

      await DeletedFile.create({
        originalBatchId: batch._id,
        fileName: batch.fileName,
        totalLeads: batch.totalLeads,
        assignedTo: batch.assignedTo,
        assignedToName: batch.assignedToName,
        uploadedBy: batch.uploadedBy,
        uploadedByName: batch.uploadedByName,
        notes: batch.notes,
        deletedBy: authUser._id,
        deletedByName: authUser.name,
        deletedAt: new Date(),
        leads: batchLeads
      });

      const deletedLeads = await Lead.deleteMany({ batchId: batch._id });
      await CsvBatch.findByIdAndDelete(batch._id);

      res.status(200).json({
        success: true,
        message: `CSV batch "${batch.fileName}" (${deletedLeads.deletedCount} leads) removed from dashboard and archived in deletedfiles.`
      });
      return;
    }

    const assignedToStr = batch.assignedTo ? batch.assignedTo.toString() : null;
    const uploadedByStr = batch.uploadedBy ? batch.uploadedBy.toString() : null;
    const userId = authUser._id.toString();

    if (assignedToStr !== userId && uploadedByStr !== userId) {
      res.status(403).json({
        success: false,
        message: 'You can only delete CSV files assigned to your account.'
      });
      return;
    }

    batch.deletedByAgent = true;
    batch.deletedByAgentName = authUser.name;
    batch.deletedAt = new Date();
    await batch.save();

    res.status(200).json({
      success: true,
      message: 'CSV file removed from your workspace.'
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to delete CSV batch.', 'deleteAgentCsvBatch');
  }
};

// 13. SEND EMAIL CAMPAIGN (Replaces template tags, sends via Nodemailer, updates status on success)
export const sendCampaign = async (
  req: Request<Record<string, never>, unknown, SendCampaignBody>,
  res: Response
): Promise<void> => {
  try {
    const authUser = requireAuthUser(req, res);
    if (!authUser) return;

    const { leadIds, subjectTemplate, bodyTemplate } = req.body;

    if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Please provide an array of lead IDs to send campaign.'
      });
      return;
    }

    if (!subjectTemplate || !bodyTemplate) {
      res.status(400).json({
        success: false,
        message: 'Please provide both subject and body templates.'
      });
      return;
    }

    const agentName = authUser.name;
    let sentCount = 0;
    let failedCount = 0;
    const errors: CampaignErrorItem[] = [];

    for (const leadId of leadIds) {
      const lead = await Lead.findById(leadId);
      if (!lead || !lead.email || lead.email.trim() === '') {
        failedCount++;
        continue;
      }

      if (!canAccessLead(authUser, lead.owner.toString())) {
        failedCount++;
        continue;
      }

      const finalSubject = applyEmailTemplate(String(subjectTemplate), lead, agentName);
      const finalBody = applyEmailTemplate(String(bodyTemplate), lead, agentName);
      const htmlBody = finalBody.replace(/\n/g, '<br>');

      const result = await sendEmail({
        to: lead.email,
        subject: finalSubject,
        html: htmlBody
      });

      if (result.success) {
        lead.status = 'Contacted';
        await lead.save();
        sentCount++;
      } else {
        failedCount++;
        errors.push({ leadId, email: lead.email, error: result.error });
      }
    }

    res.status(200).json({
      success: true,
      message: `Campaign completed. ${sentCount} emails sent, ${failedCount} failed.`,
      sentCount,
      failedCount,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (err) {
    sendServerError(res, err, 'Failed to send email campaign', 'sendCampaign');
  }
};
