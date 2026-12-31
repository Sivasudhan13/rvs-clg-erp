import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    userId: { type: String, unique: true, sparse: true },
    userType: {
      type: String,
      enum: ['admin', 'faculty', 'student', 'staff'],
      default: 'staff',
    },
    prefix: { type: String, trim: true },
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, trim: true },
    lastName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Other', ''] },
    dateOfBirth: { type: Date },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    altMobile: { type: String, trim: true },
    motherTongue: { type: String, trim: true },
    religion: { type: String, trim: true },
    caste: { type: String, trim: true },
    geoArea: { type: String, trim: true },
    profilePhoto: { type: String },
    employeeId: { type: String, unique: true, sparse: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    designation: { type: String, trim: true },
    joiningDate: { type: Date },
    employmentStatus: {
      type: String,
      enum: ['permanent', 'contract', 'temporary', 'resigned', ''],
    },
    experience: { type: String },
    reportingManager: { type: Schema.Types.ObjectId, ref: 'User' },
    role: {
      type: String,
      enum: [
        'super_admin',
        'admin',
        'management',
        'principal',
        'vice_principal',
        'dean',
        'hod',
        'faculty',
        'academic_coordinator',
        'coe_admin',
        'accounts_admin',
        'admission_admin',
        'placement_officer',
        'training_officer',
        'librarian',
        'hr_admin',
        'inventory_admin',
        'lab_incharge',
        'student',
        'parent',
        'staff',
      ],
      default: 'staff',
    },
    password: { type: String, select: false },
    isActive: { type: Boolean, default: true },
    isLoginRequired: { type: Boolean, default: true },
    lastLogin: { type: Date },
    passwordResetRequired: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Hash password before saving if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare a candidate password with the stored hash
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
