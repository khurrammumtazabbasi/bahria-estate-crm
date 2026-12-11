import mongoose, { Document, Schema } from 'mongoose';

export interface ICsvBatch extends Document {
  fileName: string;
  totalLeads: number;
  assignedTo: mongoose.Types.ObjectId | null;
  assignedToName: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedByName: string;
  notes: string;
  deletedByAgent: boolean;
  deletedByAgentName: string;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CsvBatchSchema = new Schema<ICsvBatch>(
  {
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true
    },
    totalLeads: {
      type: Number,
      required: true,
      default: 0
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    assignedToName: {
      type: String,
      default: 'Unassigned Pool'
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedByName: {
      type: String,
      default: ''
    },
    notes: {
      type: String,
      default: ''
    },
    deletedByAgent: {
      type: Boolean,
      default: false
    },
    deletedByAgentName: {
      type: String,
      default: ''
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model<ICsvBatch>('CsvBatch', CsvBatchSchema);
