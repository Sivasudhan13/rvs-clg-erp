import mongoose from 'mongoose';

const { Schema } = mongoose;

const feeTransactionSchema = new Schema(
  {
    receiptNumber: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    paymentMode: {
      type: String,
      enum: ['Cash', 'Cheque', 'DD', 'Bank Transfer', 'UPI Ref'],
      default: 'Cash',
    },
    referenceNumber: { type: String, trim: true },
    bankName: { type: String, trim: true },
    paymentDate: { type: Date, default: Date.now },
    remarks: { type: String, trim: true },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: true }
);

const studentFeeLedgerSchema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    feeStructure: { type: Schema.Types.ObjectId, ref: 'FeeStructure' },
    academicYear: { type: String, default: '2024-25' },
    semester: { type: Number, default: 1 },
    totalFee: { type: Number, required: true, min: 0 },
    concessionAmount: { type: Number, default: 0, min: 0 },
    concessionReason: { type: String, trim: true },
    paidAmount: { type: Number, default: 0, min: 0 },
    balanceAmount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'overdue'],
      default: 'pending',
    },
    transactions: [feeTransactionSchema],
  },
  { timestamps: true }
);

studentFeeLedgerSchema.pre('save', function (next) {
  const paid = (this.transactions || []).reduce((sum, t) => sum + Number(t.amount || 0), 0);
  this.paidAmount = paid;
  const netPayable = Math.max(0, Number(this.totalFee || 0) - Number(this.concessionAmount || 0));
  this.balanceAmount = Math.max(0, netPayable - paid);
  if (this.balanceAmount === 0 && netPayable > 0) {
    this.status = 'paid';
  } else if (paid > 0) {
    this.status = 'partial';
  } else {
    this.status = 'pending';
  }
  next();
});

const StudentFeeLedger = mongoose.model('StudentFeeLedger', studentFeeLedgerSchema);
export default StudentFeeLedger;
