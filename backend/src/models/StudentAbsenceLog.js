import mongoose from 'mongoose';

const { Schema } = mongoose;

const studentAbsenceLogSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    attendance: { type: Schema.Types.ObjectId, ref: 'Attendance' },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    date: { type: Date, required: true },
    period: { type: Number, required: true },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    leaveType: {
      type: String,
      enum: ['Leave', 'Medical', 'On-Duty', 'Personal', 'Uninformed'],
      default: 'Uninformed',
    },
    reason: { type: String, trim: true, default: '' },
    reasonSubmittedAt: { type: Date },
    status: {
      type: String,
      enum: ['pending_reason', 'reason_submitted', 'approved', 'rejected'],
      default: 'pending_reason',
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewRemarks: { type: String, trim: true },
  },
  { timestamps: true }
);

studentAbsenceLogSchema.index(
  { student: 1, date: 1, course: 1, period: 1 },
  { unique: true }
);

const StudentAbsenceLog = mongoose.model('StudentAbsenceLog', studentAbsenceLogSchema);
export default StudentAbsenceLog;
