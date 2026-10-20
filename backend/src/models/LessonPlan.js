import mongoose from 'mongoose';

const { Schema } = mongoose;

const topicSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    plannedDate: { type: Date },
    completedDate: { type: Date },
    status: {
      type: String,
      enum: ['planned', 'completed', 'postponed'],
      default: 'planned',
    },
  },
  { _id: false }
);

const lessonPlanSchema = new Schema(
  {
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch', required: true },
    academicYear: { type: Schema.Types.ObjectId, ref: 'AcademicYear', required: true },
    semester: { type: Number, required: true },
    unitNumber: { type: Number, required: true },
    unitTitle: { type: String, required: true, trim: true },
    topics: [topicSchema],
    totalHours: { type: Number, default: 0 },
    completedHours: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const LessonPlan = mongoose.model('LessonPlan', lessonPlanSchema);
export default LessonPlan;
