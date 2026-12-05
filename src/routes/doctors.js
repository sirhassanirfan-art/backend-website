import { Router } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { seedDoctors } from '../seed.js';
import { SLOT_TIMES, dateProblem } from '../slots.js';

const router = Router();

// GET /api/doctors
router.get('/', async (req, res) => {
  await connectDB();
  await seedDoctors();
  res.json({ doctors: await Doctor.find().sort({ name: 1 }).lean() });
});

// GET /api/doctors/:id/slots?date=YYYY-MM-DD
router.get('/:id/slots', async (req, res) => {
  await connectDB();
  const doctor = mongoose.isValidObjectId(req.params.id) ? await Doctor.findById(req.params.id) : null;
  if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });

  const date = String(req.query.date || '');
  const problem = dateProblem(date, doctor.workDays);
  if (problem) return res.json({ slots: [], message: problem });

  const taken = await Appointment.distinct('time', { doctor: doctor._id, date, status: 'booked' });
  res.json({ slots: SLOT_TIMES.map((time) => ({ time, available: !taken.includes(time) })) });
});

export default router;
