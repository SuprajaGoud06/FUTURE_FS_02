import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String },
    phone: { type: String },
    company: { type: String },
    designation: { type: String },
    source: {
      type: String,
      enum: ['Website', 'Facebook', 'Instagram', 'LinkedIn', 'Google Ads', 'Referral', 'Manual', 'Other'],
      default: 'Manual',
    },
    website: { type: String },
    country: { type: String },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Converted', 'Lost'],
      default: 'New',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    budget: { type: Number },
    expectedDealSize: { type: Number },
    notes: { type: String }, // Internal general note
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tags: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;
