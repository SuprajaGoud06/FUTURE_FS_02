import mongoose from 'mongoose';

const followUpSchema = new mongoose.Schema(
  {
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    reminder: { type: Boolean, default: false },
    purpose: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Overdue'],
      default: 'Pending',
    },
  },
  {
    timestamps: true,
  }
);

const FollowUp = mongoose.model('FollowUp', followUpSchema);
export default FollowUp;
