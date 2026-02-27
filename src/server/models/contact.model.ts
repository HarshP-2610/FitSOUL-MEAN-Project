import { Schema, model, models } from 'mongoose';

export interface IContact {
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt?: Date;
  resolved?: boolean;
}

const ContactSchema = new Schema<IContact>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    resolved: { type: Boolean, default: false },
    createdAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

export const Contact = (models as any).Contact || model<IContact>('Contact', ContactSchema);
