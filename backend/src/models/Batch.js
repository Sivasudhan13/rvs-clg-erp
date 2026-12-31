import mongoose from 'mongoose';

const { Schema } = mongoose;

const batchSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    program: { type: Schema.Types.ObjectId, ref: 'Program', required: true },
    academicYear: { type: Schema.Types.ObjectId, ref: 'AcademicYear' },
    startYear: { type: Number, required: true },
    endYear: { type: Number, required: true },
    currentSemester: { type: Number, default: 1 },
    classAdvisor: { type: Schema.Types.ObjectId, ref: 'Faculty' },
    tutors: [{ type: Schema.Types.ObjectId, ref: 'Faculty' }],
    coordinators: [
      {
        faculty: { type: Schema.Types.ObjectId, ref: 'Faculty' },
        roleTitle: { type: String, trim: true, default: 'Class Coordinator' },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Batch = mongoose.model('Batch', batchSchema);
export default Batch;
