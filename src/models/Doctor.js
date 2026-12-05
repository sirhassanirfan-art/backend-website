import mongoose from 'mongoose';

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  specialty: { type: String, required: true },
  experienceYears: { type: Number, default: 0 },
  fee: { type: Number, default: 0 },
  workDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0 = Sunday ... 6 = Saturday
  languages: { type: [String], default: [] },
  color: { type: String, default: '#cfeee6' },
  bio: { type: String, default: '' },
});

export default mongoose.models.Doctor || mongoose.model('Doctor', doctorSchema);
