import mongoose from 'mongoose';

const { Schema } = mongoose;

const markEntrySchema = new Schema(
  {
    assessment: { type: Schema.Types.ObjectId, ref: 'Assessment', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    marksObtained: { type: Number, default: 0 },
    remarks: { type: String, trim: true },
    isAbsent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

markEntrySchema.index({ assessment: 1, student: 1 }, { unique: true });

const MarkEntry = mongoose.model('MarkEntry', markEntrySchema);
export default MarkEntry;
