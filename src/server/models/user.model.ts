import { Schema, model, models } from 'mongoose';

export interface IUser {
  name: string;
  mobileNo: string;
  gender: string;
  dob: string;
  address: string;
  email: string;
  passwordHash: string;
  membership?: {
    planId?: any;
    planName?: string;
    startDate?: Date | string;
    endDate?: Date | string;
    status?: 'active' | 'inactive' | 'cancelled' | string;
    price?: string;
    transactionId?: string;
    paymentMethod?: string;
    purchaseDate?: Date | string;
  };
  createdAt?: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    mobileNo: { type: String, required: true },
    gender: { type: String, required: true },
    dob: { type: String, required: true },
    address: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
    // Optional membership fields for user subscriptions
    membership: {
      planId: { type: Schema.Types.ObjectId, ref: 'Plan' },
      planName: { type: String },
      startDate: { type: Date },
      endDate: { type: Date },
      status: { type: String, enum: ['active', 'inactive', 'cancelled'], default: 'inactive' },
      price: { type: String },
      transactionId: { type: String },
      paymentMethod: { type: String },
      purchaseDate: { type: Date },
    },
    createdAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

export const User = (models as any).User || model<IUser>('User', UserSchema);
