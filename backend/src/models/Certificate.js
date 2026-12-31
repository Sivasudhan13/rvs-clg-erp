import mongoose from 'mongoose';

const { Schema } = mongoose;

const certificateSchema = new Schema(
  {
    certificateNumber: { type: String, unique: true, sparse: true, trim: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    type: {
      type: String,
      enum: [
        'Bonafide',
        'Study',
        'Conduct',
        'Course Completion',
        'Character',
        'No-Dues',
        'Transfer',
      ],
      required: true,
    },
    purpose: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'issued'],
      default: 'pending',
    },
    requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    issuedAt: { type: Date },
    remarks: { type: String, trim: true },
  },
  { timestamps: true }
);

const Certificate = mongoose.model('Certificate', certificateSchema);
export default Certificate;
