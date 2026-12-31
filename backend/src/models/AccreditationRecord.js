import mongoose from 'mongoose';

const { Schema } = mongoose;

const accreditationRecordSchema = new Schema(
  {
    framework: {
      type: String,
      enum: ['NAAC', 'NBA', 'NIRF', 'IQAC'],
      required: true,
    },
    academicYear: { type: String, default: '2024-25', trim: true },
    criterionCode: { type: String, required: true, trim: true }, // e.g. NAAC-C1, NBA-C3, IQAC-Audit
    metricTitle: { type: String, required: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    targetValue: { type: String, trim: true },
    achievedValue: { type: String, trim: true },
    evidenceUrl: { type: String, trim: true },
    meetingMinutes: { type: String, trim: true },
    actionTakenReport: { type: String, trim: true },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'verified'],
      default: 'submitted',
    },
    submittedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const AccreditationRecord = mongoose.model('AccreditationRecord', accreditationRecordSchema);
export default AccreditationRecord;
