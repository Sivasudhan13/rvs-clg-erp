import mongoose from 'mongoose';

const { Schema } = mongoose;

const programCourseSchema = new Schema(
  {
    program: { type: Schema.Types.ObjectId, ref: 'Program', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Number, required: true },
    regulation: { type: Schema.Types.ObjectId, ref: 'Regulation' },
    isElective: { type: Boolean, default: false },
  },
  { timestamps: true }
);

programCourseSchema.index({ program: 1, course: 1, semester: 1, regulation: 1 }, { unique: true });

const ProgramCourse = mongoose.model('ProgramCourse', programCourseSchema);
export default ProgramCourse;
