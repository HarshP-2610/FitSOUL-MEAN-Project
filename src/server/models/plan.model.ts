import { Schema, model, models } from 'mongoose';

export interface IPlan {
  name: string;
  priceUSD: number;
  features: string[];
  durationMonths: number;
  description?: string;
  isPopular?: boolean;
  active?: boolean;
  displayOrder?: number;
  badge?: string;
  imageUrl?: string;
  createdAt?: Date;
}

const PlanSchema = new Schema<IPlan>(
  {
    name: { type: String, required: true },
    priceUSD: { type: Number, required: true },
    features: { type: [String], default: [] },
    durationMonths: { type: Number, default: 1 },
    description: { type: String, default: '' },
    isPopular: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
    badge: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    createdAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true },
);

export const Plan = (models as any).Plan || model<IPlan>('Plan', PlanSchema);
