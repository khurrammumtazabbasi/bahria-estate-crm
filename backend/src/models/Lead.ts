import mongoose, { Document, Schema } from 'mongoose';

export type LeadStatus =
  | 'New Inquiry'
  | 'Contacted'
  | 'Site Visit Scheduled'
  | 'Token Discussion'
  | 'Deal Closed'
  | 'Lost';

export interface ILead extends Document {
  owner: mongoose.Types.ObjectId;
  ownerName: string;
  clientName: string;
  phone: string;
  email: string;
  propertyType: string;
  sector: string;
  budget: number;
  budgetUnit: 'Lakh' | 'Crore';
  status: LeadStatus;
  notes: string;
  source: 'Manual Add' | 'CSV Import' | 'Website Inquiry' | 'Referral';
  batchId: mongoose.Types.ObjectId | null;
  batchName: string;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Each lead must be assigned to an owner']
    },
    ownerName: {
      type: String,
      default: ''
    },
    clientName: {
      type: String,
      required: [true, 'Please provide client name'],
      trim: true
    },
    phone: {
      type: String,
      required: [true, 'Please provide client phone / WhatsApp number'],
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: ''
    },
    propertyType: {
      type: String,
      required: [true, 'Please provide property requirement'],
      trim: true
    },
    sector: {
      type: String,
      required: [true, 'Please provide Bahria Town sector or block'],
      trim: true
    },
    budget: {
      type: Number,
      required: [true, 'Please provide budget amount']
    },
    budgetUnit: {
      type: String,
      enum: ['Lakh', 'Crore'],
      default: 'Crore'
    },
    status: {
      type: String,
      enum: [
        'New Inquiry',
        'Contacted',
        'Site Visit Scheduled',
        'Token Discussion',
        'Deal Closed',
        'Lost'
      ],
      default: 'New Inquiry'
    },
    notes: {
      type: String,
      default: ''
    },
    source: {
      type: String,
      enum: ['Manual Add', 'CSV Import', 'Website Inquiry', 'Referral'],
      default: 'Manual Add'
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: 'CsvBatch',
      default: null
    },
    batchName: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

LeadSchema.index({ clientName: 'text', sector: 'text', propertyType: 'text' });

export default mongoose.model<ILead>('Lead', LeadSchema);
