import { Schema, model, models } from 'mongoose';

export interface IBranch {
    name: string;
    address: string;
    phone: string;
    email: string;
    managerName?: string;
    facilities: string[];
    active?: boolean;
    imageUrl?: string;
    openingHours?: string;
    createdAt?: Date;
}

const BranchSchema = new Schema<IBranch>(
    {
        name: { type: String, required: true },
        address: { type: String, required: true },
        phone: { type: String, required: true },
        email: { type: String, required: true },
        managerName: { type: String, default: '' },
        facilities: { type: [String], default: [] },
        active: { type: Boolean, default: true },
        imageUrl: { type: String, default: '' },
        openingHours: { type: String, default: '6:00 AM - 10:00 PM' },
        createdAt: { type: Date, default: () => new Date() },
    },
    { timestamps: true },
);

export const Branch = (models as any).Branch || model<IBranch>('Branch', BranchSchema);
