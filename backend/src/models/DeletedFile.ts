import mongoose, { Document, Schema } from 'mongoose';

export interface IDeletedFile extends Document {
  originalBatchId: mongoose.Types.ObjectId;
  fileName: string;
  totalLeads: number;
  assignedTo: mongoose.Types.ObjectId | null;
  assignedToName: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedByName: string;
  notes: string;
  deletedBy: mongoose.Types.ObjectId;
  deletedByName: string;
  deletedAt: Date;
  leads: unknown[];
  createdAt: Date;
  updatedAt: Date;
}

const DeletedFileSchema = new Schema<IDeletedFile>(
  {
    originalBatchId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    fileName: {
      type: String,
      required: true,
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
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    deletedByName: {
      type: String,
      default: ''
    },
    deletedAt: {
      type: Date,
      default: Date.now
    },
    leads: {
      type: [Object],
      default: []
    }
  },
  {
    timestamps: true,
    collection: 'deletedfiles'
  }
);

export default mongoose.model<IDeletedFile>('DeletedFile', DeletedFileSchema);
