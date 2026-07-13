import mongoose, { Document, Schema } from 'mongoose';

export interface IInsurance extends Document {
  id?: number;
  name: string;
  premium: number;
  coverage: string;
  features: string[];
  active: boolean;
}

const InsuranceSchema = new Schema<IInsurance>(
  {
    id:       { type: Number },
    name:     { type: String, required: true },
    premium:  { type: Number, required: true, min: 0 },
    coverage: { type: String, required: true },
    features: [{ type: String }],
    active:   { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const InsurancePlan = mongoose.model<IInsurance>('InsurancePlan', InsuranceSchema);

export interface IInsuranceClaim extends Document {
  id: string;
  planId: number;
  planName: string;
  amount: string;
  reason: string;
  status: 'পেন্ডিং' | 'অনুমোদিত' | 'প্রত্যাখ্যাত';
  date: string;
}

const InsuranceClaimSchema = new Schema<IInsuranceClaim>(
  {
    id:       { type: String, required: true, unique: true },
    planId:   { type: Number, required: true },
    planName: { type: String, required: true },
    amount:   { type: String, required: true },
    reason:   { type: String, required: true },
    status:   { type: String, enum: ['পেন্ডিং', 'অনুমোদিত', 'প্রত্যাখ্যাত'], default: 'পেন্ডিং' },
    date:     { type: String, required: true },
  },
  { timestamps: true }
);

export const InsuranceClaim = mongoose.model<IInsuranceClaim>('InsuranceClaim', InsuranceClaimSchema);

export default InsurancePlan;
