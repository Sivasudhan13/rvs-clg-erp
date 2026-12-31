import mongoose from 'mongoose';

const { Schema } = mongoose;

const coItemSchema = new Schema(
  {
    code: { type: String, required: true, trim: true }, // CO1, CO2...
    description: { type: String, trim: true },
    targetPercentage: { type: Number, default: 60 },
    directAttainment: { type: Number, default: 0 },
    indirectAttainment: { type: Number, default: 0 },
    overallAttainment: { type: Number, default: 0 },
    po1: { type: Number, default: 0, min: 0, max: 3 },
    po2: { type: Number, default: 0, min: 0, max: 3 },
    po3: { type: Number, default: 0, min: 0, max: 3 },
    pso1: { type: Number, default: 0, min: 0, max: 3 },
    pso2: { type: Number, default: 0, min: 0, max: 3 },
  },
  { _id: false }
);

const outcomeMappingSchema = new Schema(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    semester: { type: Number, default: 3 },
    courseOutcomes: [coItemSchema],
    gapIdentified: { type: String, trim: true },
    correctiveAction: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

const OutcomeMapping = mongoose.model('OutcomeMapping', outcomeMappingSchema);
export default OutcomeMapping;
