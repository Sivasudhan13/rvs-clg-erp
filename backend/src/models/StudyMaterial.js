import mongoose from 'mongoose';

const { Schema } = mongoose;

const studyMaterialSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    type: {
      type: String,
      enum: ['note', 'video', 'reference'],
      default: 'note',
      required: true,
    },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    semester: { type: Number },
    unit: { type: String, trim: true, default: 'Unit 1' },
    url: { type: String, trim: true, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const StudyMaterial = mongoose.model('StudyMaterial', studyMaterialSchema);
export default StudyMaterial;
