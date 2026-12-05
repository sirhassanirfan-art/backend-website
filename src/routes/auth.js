import { Router } from 'express';
import { connectDB } from '../db.js';
import Patient from '../models/Patient.js';
import { createToken, hashPassword, requireAuth, verifyPassword } from '../auth.js';
import { validateProfile, validateRegistration } from '../validate.js';

const router = Router();

// Removes the password hash and Mongo's internal version field before sending
const toProfile = (patient) => {
  const { passwordHash, __v, ...profile } = patient.toObject();
  return profile;
};

const emailTaken = (res) =>
  res.status(409).json({
    message: 'That email is already registered.',
    errors: { email: 'That email is already registered. Sign in instead.' },
  });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { data, errors } = validateRegistration(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  }

  await connectDB();
  await Patient.init(); // makes sure the unique email index exists
  if (await Patient.exists({ email: data.email })) return emailTaken(res);

  const { password, ...details } = data;
  try {
    const patient = await Patient.create({
      ...details,
      passwordHash: await hashPassword(password),
      consentAcceptedAt: new Date(),
    });
    res.status(201).json({ token: createToken(patient.id), patient: toProfile(patient) });
  } catch (error) {
    if (error.code === 11000) return emailTaken(res); // two sign-ups at the same moment
    throw error;
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  await connectDB();
  const patient = email ? await Patient.findOne({ email }).select('+passwordHash') : null;

  if (!patient || !(await verifyPassword(password, patient.passwordHash))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  res.json({ token: createToken(patient.id), patient: toProfile(patient) });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  await connectDB();
  const patient = await Patient.findById(req.patientId);
  if (!patient) return res.status(401).json({ message: 'Please sign in to continue.' });
  res.json({ patient: toProfile(patient) });
});

// PUT /api/auth/me  (edit profile)
router.put('/me', requireAuth, async (req, res) => {
  const { data, errors } = validateProfile(req.body);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  }

  await connectDB();
  const patient = await Patient.findByIdAndUpdate(req.patientId, data, { new: true, runValidators: true });
  if (!patient) return res.status(401).json({ message: 'Please sign in to continue.' });
  res.json({ patient: toProfile(patient) });
});

export default router;
