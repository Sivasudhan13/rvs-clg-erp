import mongoose from 'mongoose';

const { Schema } = mongoose;

const courseFileSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    semester: { type: Number, required: true },
    syllabusUrl: { type: String, trim: true },
    courseObjectives: { type: String, trim: true },
    courseOutcomes: [{ type: String, trim: true }],
    checklist: {
      syllabusUploaded: { type: Boolean, default: false },
      lessonPlanReady: { type: Boolean, default: false },
      studyMaterialsReady: { type: Boolean, default: false },
      questionBankReady: { type: Boolean, default: false },
      assignmentsPublished: { type: Boolean, default: false },
      internalPapersUploaded: { type: Boolean, default: false },
      coAttainmentDone: { type: Boolean, default: false },
    },
    completionPercentage: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'submitted', 'verified', 'returned'],
      default: 'draft',
    },
    verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    hodRemarks: { type: String, trim: true },
  },
  { timestamps: true }
);

courseFileSchema.pre('save', function (next) {
  const c = this.checklist || {};
  const keys = [
    'syllabusUploaded',
    'lessonPlanReady',
    'studyMaterialsReady',
    'questionBankReady',
    'assignmentsPublished',
    'internalPapersUploaded',
    'coAttainmentDone',
  ];
  const done = keys.filter((k) => Boolean(c[k])).length;
  this.completionPercentage = Math.round((done / keys.length) * 100);
  next();
});

const CourseFile = mongoose.model('CourseFile', courseFileSchema);
export default CourseFile;
