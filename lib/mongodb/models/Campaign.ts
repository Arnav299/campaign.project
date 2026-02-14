import mongoose, { Schema, Document } from 'mongoose'

export interface ICampaign extends Document {
  userId: mongoose.Schema.Types.ObjectId
  name: string
  description: string
  cohortId?: mongoose.Schema.Types.ObjectId
  status: 'active' | 'paused' | 'completed' | 'draft'
  budget: number
  spent: number
  startDate: Date
  endDate: Date
  ctr: number
  conversions: number
  impressions: number
  clicks: number
  performance: 'high' | 'medium' | 'low'
  createdAt: Date
  updatedAt: Date
}

const CampaignSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a campaign name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    cohortId: {
      type: Schema.Types.ObjectId,
      ref: 'Cohort',
    },
    status: {
      type: String,
      enum: ['active', 'paused', 'completed', 'draft'],
      default: 'draft',
    },
    budget: {
      type: Number,
      default: 0,
    },
    spent: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: Date,
      default: new Date(),
    },
    endDate: {
      type: Date,
    },
    ctr: {
      type: Number,
      default: 0,
    },
    conversions: {
      type: Number,
      default: 0,
    },
    impressions: {
      type: Number,
      default: 0,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    performance: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema)
