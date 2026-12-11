import mongoose from 'mongoose';
import { ILead } from '../models/Lead';
import { IUser } from '../models/User';
import { CsvLeadRow } from '../types/lead.types';

/**
 * Extracts string ID from either a raw ObjectId or a populated owner document.
 */
export const getOwnerIdString = (
  owner: mongoose.Types.ObjectId | { _id: mongoose.Types.ObjectId }
): string => {
  if ('_id' in owner && owner._id) {
    return owner._id.toString();
  }
  return owner.toString();
};

/**
 * Checks whether the current user is an admin or the owner of the lead.
 */
export const canAccessLead = (user: IUser, ownerId: string): boolean => {
  return user.role === 'admin' || ownerId === user._id.toString();
};

/**
 * Replaces email template placeholders with lead and agent values.
 */
export const applyEmailTemplate = (
  template: string,
  lead: Pick<ILead, 'clientName' | 'propertyType' | 'sector'>,
  agentName: string
): string => {
  return template
    .replace(/\{\{ClientName\}\}/g, lead.clientName || 'Valued Client')
    .replace(/\{\{PropertyType\}\}/g, lead.propertyType || 'Property')
    .replace(/\{\{Sector\}\}/g, lead.sector || 'Bahria Town')
    .replace(/\{\{AgentName\}\}/g, agentName);
};

/**
 * Maps a raw CSV row object (with flexible column headers) into a Lead payload.
 */
export const mapCsvRowToLead = (
  item: CsvLeadRow,
  ownerId: mongoose.Types.ObjectId,
  ownerName: string,
  batchId: mongoose.Types.ObjectId,
  batchName: string
) => ({
  owner: ownerId,
  ownerName,
  clientName: String(
    item.clientName ||
      item['Client Name'] ||
      item['Full Name'] ||
      item.client_name ||
      item['Contact Name'] ||
      item.Client ||
      item.name ||
      'Unknown Client'
  ),
  phone: String(
    item.phone ||
      item['Phone'] ||
      item.whatsapp ||
      item.Mobile ||
      item.Contact ||
      item.cell ||
      item.mobile ||
      '0000000000'
  ),
  email: String(item.email || item['Email'] || item['E-mail'] || item.EMAIL || ''),
  propertyType: String(
    item.propertyType ||
      item['Property Type'] ||
      item.requirement ||
      item.property_type ||
      item.Requirement ||
      'Residential Plot'
  ),
  sector: String(
    item.sector ||
      item['Sector'] ||
      item.block ||
      item.Location ||
      item.Area ||
      item.locality ||
      item.Block ||
      'Bahria Town Lahore'
  ),
  budget: Number(item.budget || item['Budget'] || item.Price || item.price || 0),
  budgetUnit: (item.budgetUnit || item['Budget Unit'] || 'Crore') as 'Lakh' | 'Crore',
  status: (item.status || 'New Inquiry') as ILead['status'],
  notes: String(item.notes || item['Notes'] || ''),
  source: 'CSV Import' as const,
  batchId,
  batchName
});
