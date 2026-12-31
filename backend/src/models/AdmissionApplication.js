import mongoose from 'mongoose';

const { Schema } = mongoose;

const admissionApplicationSchema = new Schema(
  {
    applicationNumber: { type: String, unique: true, trim: true },
    admissionNumber: { type: String, unique: true, sparse: true, trim: true },
    applicantName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''], default: 'Male' },
    bloodGroup: { type: String, trim: true },
    aadharNumber: { type: String, trim: true },
    address: { type: String, trim: true },

    // Parent Details
    fatherName: { type: String, trim: true },
    motherName: { type: String, trim: true },
    parentPhone: { type: String, trim: true },
    parentOccupation: { type: String, trim: true },

    // Academic & TNEA Cutoff
    tenthSchool: { type: String, trim: true },
    tenthMarks: { type: Number, min: 0, max: 500 },
    hscSchool: { type: String, trim: true },
    hscTotalMarks: { type: Number, min: 0, max: 600 },
    mathsMarks: { type: Number, min: 0, max: 100, default: 0 },
    physicsMarks: { type: Number, min: 0, max: 100, default: 0 },
    chemistryMarks: { type: Number, min: 0, max: 100, default: 0 },
    tneaCutoff: { type: Number, min: 0, max: 200, default: 0 },

    // Quota & Allocation
    community: {
      type: String,
      enum: ['OC', 'BC', 'BCM', 'MBC', 'SC', 'SCA', 'ST'],
      default: 'BC',
    },
    quota: {
      type: String,
      enum: ['TNEA Government', 'Management', 'NRI', 'Lateral Entry'],
      default: 'TNEA Government',
    },
    preferredDepartment: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    targetBatch: { type: Schema.Types.ObjectId, ref: 'Batch' },

    // Document Verification Checklist
    documentsVerified: {
      tenthMarksheet: { type: Boolean, default: false },
      hscMarksheet: { type: Boolean, default: false },
      transferCertificate: { type: Boolean, default: false },
      communityCertificate: { type: Boolean, default: false },
      aadharCopy: { type: Boolean, default: false },
      allotmentOrder: { type: Boolean, default: false },
    },

    status: {
      type: String,
      enum: ['enquiry', 'submitted', 'under_verification', 'approved', 'waitlisted', 'rejected', 'confirmed'],
      default: 'enquiry',
    },
    remarks: { type: String, trim: true },
    enrolledStudent: { type: Schema.Types.ObjectId, ref: 'Student' },
    processedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

admissionApplicationSchema.pre('save', function (next) {
  if (!this.applicationNumber) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    this.applicationNumber = `RVS-APP-${new Date().getFullYear()}-${rand}`;
  }
  // Auto-calculate Anna University TNEA Cutoff (/200): Maths(100) + (Physics + Chemistry)/2
  const m = Number(this.mathsMarks || 0);
  const p = Number(this.physicsMarks || 0);
  const c = Number(this.chemistryMarks || 0);
  if (m > 0 || p > 0 || c > 0) {
    this.tneaCutoff = Number((m + (p + c) / 2).toFixed(2));
  }
  next();
});

const AdmissionApplication = mongoose.model('AdmissionApplication', admissionApplicationSchema);
export default AdmissionApplication;
