import mongoose from 'mongoose';

const { Schema } = mongoose;

const academicYearSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isCurrent: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// When setting isCurrent=true, unset isCurrent on all other academic years
academicYearSchema.pre('save', async function (next) {
  if (this.isModified('isCurrent') && this.isCurrent === true) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { $set: { isCurrent: false } }
    );
  }
  next();
});

const AcademicYear = mongoose.model('AcademicYear', academicYearSchema);
export default AcademicYear;
