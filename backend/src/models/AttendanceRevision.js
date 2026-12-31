import mongoose from 'mongoose';

const { Schema } = mongoose;

const attendanceRevisionSchema = new Schema(
  {
    attendance: { type: Schema.Types.ObjectId, ref: 'Attendance', required: true },
    revisedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    previousRecords: { type: Schema.Types.Mixed },
    newRecords: { type: Schema.Types.Mixed },
    revisedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const AttendanceRevision = mongoose.model('AttendanceRevision', attendanceRevisionSchema);
export default AttendanceRevision;
