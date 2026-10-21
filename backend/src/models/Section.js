import mongoose from 'mongoose';

const { Schema } = mongoose;

const sectionSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    batchId: { type: Schema.Types.ObjectId, ref: 'Batch' },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    capacity: { type: Number, default: 60 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Section = mongoose.model('Section', sectionSchema);
export default Section;
