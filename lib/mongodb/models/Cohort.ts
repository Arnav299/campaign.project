import mongoose, { Schema, Document } from 'mongoose'

export interface IFilter {
  field: string
  operator: string
  value: any
  type: 'include' | 'exclude'
}

export interface ICohort extends Document {
  userId: mongoose.Schema.Types.ObjectId
  name: string
  description: string
  filters: IFilter[]
  customColumns?: Record<string, any>
  size: number
  createdAt: Date
  updatedAt: Date
}

const FilterSchema: Schema = new Schema({
  field: {
    type: String,
    required: true,
  },
  operator: {
    type: String,
    enum: ['equals', 'contains', 'greater_than', 'less_than', 'greater_equal', 'less_equal', 'not_equals', 'starts_with', 'ends_with'],
    required: true,
  },
  value: {
    type: Schema.Types.Mixed,
    required: true,
  },
  type: {
    type: String,
    enum: ['include', 'exclude'],
    default: 'include',
  },
})

const CohortSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please provide a cohort name'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    filters: [FilterSchema],
    customColumns: {
      type: Schema.Types.Mixed,
      default: {},
    },
    size: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

export default mongoose.models.Cohort || mongoose.model<ICohort>('Cohort', CohortSchema)
