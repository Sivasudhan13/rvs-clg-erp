import mongoose from 'mongoose';

const { Schema } = mongoose;

const ACTIONS = [
  'create',
  'read',
  'update',
  'delete',
  'approve',
  'reject',
  'export',
  'import',
  'print',
  'publish',
];

const modulePermissionSchema = new Schema(
  {
    module: { type: String, required: true, trim: true },
    actions: [{ type: String, enum: ACTIONS }],
  },
  { _id: false }
);

const rolePermissionSchema = new Schema(
  {
    role: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    portal: { type: String, required: true, trim: true },
    permissions: [modulePermissionSchema],
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const RolePermission = mongoose.model('RolePermission', rolePermissionSchema);
export { ACTIONS };
export default RolePermission;
