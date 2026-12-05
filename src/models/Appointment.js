import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    // Copied from the doctor so the history stays correct even if the doctor changes
    doctorName: { type: String, required: true },
    specialty: { type: String, required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:MM
    reason: { type: String, required: true },
    status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' },
    cancelledAt: { type: Date },
  },
  { timestamps: true }
);

// Two people can't hold the same doctor, day and time. A cancelled slot becomes free again.
appointmentSchema.index(
  { doctor: 1, date: 1, time: 1 },
  { unique: true, partialFilterExpression: { status: 'booked' } }
);

export default mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
