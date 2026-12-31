import mongoose from 'mongoose';

const { Schema } = mongoose;

const studentActivityRecordSchema = new Schema(
  {
    category: {
      type: String,
      enum: ['Achievement', 'Internship', 'Discipline', 'Class Committee'],
      required: true,
    },
    student: { type: Schema.Types.ObjectId, ref: 'Student' },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    title: { type: String, required: true, trim: true },
    organizationOrLevel: { type: String, trim: true }, // Company name / National / State / Committee
    startDate: { type: Date },
    endDate: { type: Date },
    proofUrl: { type: String, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending',
    },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const StudentActivityRecord = mongoose.model('StudentActivityRecord', studentActivityRecordSchema);
export default StudentActivityRecord;
