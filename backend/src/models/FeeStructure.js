import mongoose from 'mongoose';

const { Schema } = mongoose;

const feeStructureSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department' },
    batch: { type: Schema.Types.ObjectId, ref: 'Batch' },
    semester: { type: Number, default: 1 },
    quota: {
      type: String,
      enum: ['TNEA Government', 'Management', 'NRI', 'Lateral Entry', 'All'],
      default: 'All',
    },
    tuitionFee: { type: Number, default: 0, min: 0 },
    examFee: { type: Number, default: 0, min: 0 },
    labLibraryFee: { type: Number, default: 0, min: 0 },
    transportFee: { type: Number, default: 0, min: 0 },
    otherFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, default: 0, min: 0 },
    dueDate: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

feeStructureSchema.pre('save', function (next) {
  this.totalAmount =
    Number(this.tuitionFee || 0) +
    Number(this.examFee || 0) +
    Number(this.labLibraryFee || 0) +
    Number(this.transportFee || 0) +
    Number(this.otherFee || 0);
  next();
});

const FeeStructure = mongoose.model('FeeStructure', feeStructureSchema);
export default FeeStructure;
