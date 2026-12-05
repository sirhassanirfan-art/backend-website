import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    // Account
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },

    // Personal
    phone: { type: String, required: true },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },

    // Health
    bloodGroup: { type: String, required: true },
    conditions: { type: [String], default: [] },
    allergies: { type: String, default: '' },
    medications: { type: String, default: '' },

    // Emergency contact and insurance
    emergencyName: { type: String, required: true },
    emergencyPhone: { type: String, required: true },
    insuranceProvider: { type: String, default: '' },
    insuranceId: { type: String, default: '' },

    consentAcceptedAt: { type: Date, required: true },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

export default mongoose.models.Patient || mongoose.model('Patient', patientSchema);
