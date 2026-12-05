import { Router } from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../db.js';
import Doctor from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { requireAuth } from '../auth.js';
import { SLOT_TIMES, dateProblem } from '../slots.js';

const router = Router();
router.use(requireAuth); // every route below needs a signed-in patient

const slotTaken = (res) =>
  res.status(409).json({ message: 'That time was just booked. Please choose another slot.', errors: { time: 'That time is no longer free.' } });

// GET /api/appointments  (the signed-in patient's appointments)
router.get('/', async (req, res) => {
  await connectDB();
  res.json({ appointments: await Appointment.find({ patient: req.patientId }).sort({ date: 1, time: 1 }).lean() });
});

// POST /api/appointments
router.post('/', async (req, res) => {
  const { doctorId, date, time } = req.body || {};
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';

  await connectDB();
  await Appointment.init(); // makes sure the double-booking protection exists

  const doctor = mongoose.isValidObjectId(doctorId) ? await Doctor.findById(doctorId) : null;
  if (!doctor) return res.status(400).json({ message: 'Choose a doctor.', errors: { doctor: 'Choose a doctor.' } });

  const errors = {};
  const problem = dateProblem(String(date), doctor.workDays);
  if (problem) errors.date = problem;
  if (!SLOT_TIMES.includes(time)) errors.time = 'Choose a time.';
  if (reason.length < 3 || reason.length > 300) errors.reason = 'Tell the doctor why you are coming (3 to 300 characters).';
  if (Object.keys(errors).length > 0) return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });

  // The same patient can't be in two places at once
  if (await Appointment.exists({ patient: req.patientId, date, time, status: 'booked' })) {
    return res.status(409).json({ message: 'You already have an appointment at that time.', errors: { time: 'You already have an appointment then.' } });
  }

  try {
    const appointment = await Appointment.create({
      patient: req.patientId,
      doctor: doctor._id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      date,
      time,
      reason,
    });
    res.status(201).json({ appointment });
  } catch (error) {
    if (error.code === 11000) return slotTaken(res); // someone else took it a moment ago
    throw error;
  }
});

// PATCH /api/appointments/:id/cancel
router.patch('/:id/cancel', async (req, res) => {
  await connectDB();
  const appointment = mongoose.isValidObjectId(req.params.id)
    ? await Appointment.findOneAndUpdate(
        { _id: req.params.id, patient: req.patientId, status: 'booked' },
        { status: 'cancelled', cancelledAt: new Date() },
        { new: true }
      )
    : null;
  if (!appointment) return res.status(404).json({ message: 'Appointment not found or already cancelled.' });
  res.json({ appointment });
});

export default router;
