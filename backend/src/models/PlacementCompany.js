import mongoose from 'mongoose';

const { Schema } = mongoose;

const followUpSchema = new Schema(
  {
    contactedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    contactDate: { type: Date, default: Date.now },
    mode: { type: String, enum: ['Call', 'Email', 'Meeting', 'LinkedIn'], default: 'Call' },
    notes: { type: String, required: true, trim: true },
    response: { type: String, trim: true },
    nextFollowUpDate: { type: Date },
  },
  { _id: true }
);

const placementCompanySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    industry: { type: String, trim: true },
    hrName: { type: String, trim: true },
    hrPhone: { type: String, trim: true },
    hrEmail: { type: String, trim: true },
    location: { type: String, trim: true },
    minCgpa: { type: Number, default: 6.0 },
    maxArrears: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['prospect', 'contacted', 'confirmed', 'on_hold'],
      default: 'contacted',
    },
    assignedCoordinator: { type: Schema.Types.ObjectId, ref: 'User' },
    nextFollowUpDate: { type: Date },
    followUps: [followUpSchema],
  },
  { timestamps: true }
);

const PlacementCompany = mongoose.model('PlacementCompany', placementCompanySchema);
export default PlacementCompany;
