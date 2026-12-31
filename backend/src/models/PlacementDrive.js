import mongoose from 'mongoose';

const { Schema } = mongoose;

const applicantSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    attended: { type: Boolean, default: false },
    roundStatus: {
      type: String,
      enum: ['registered', 'aptitude', 'technical', 'hr', 'selected', 'rejected', 'absent'],
      default: 'registered',
    },
    packageLpa: { type: Number },
    remarks: { type: String, trim: true },
  },
  { _id: true }
);

const placementDriveSchema = new Schema(
  {
    company: { type: Schema.Types.ObjectId, ref: 'PlacementCompany', required: true },
    jobRole: { type: String, required: true, trim: true },
    packageLpa: { type: Number, required: true },
    driveDate: { type: Date, required: true },
    venue: { type: String, trim: true, default: 'RVS Placement Hall' },
    minCgpa: { type: Number, default: 6.0 },
    eligibilityNotes: { type: String, trim: true },
    coordinator: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    applicants: [applicantSchema],
  },
  { timestamps: true }
);

const PlacementDrive = mongoose.model('PlacementDrive', placementDriveSchema);
export default PlacementDrive;
