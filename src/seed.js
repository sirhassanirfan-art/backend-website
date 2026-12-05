import Doctor from './models/Doctor.js';

const WEEK = [1, 2, 3, 4, 5];

// These doctors are fictional sample data. Edit freely, or manage them in Compass.
const DOCTORS = [
  { name: 'Dr. Meera Iyer', specialty: 'General physician', experienceYears: 14, fee: 40, workDays: WEEK, languages: ['English', 'Hindi'], color: '#cfeee6', bio: 'First stop for fevers, check-ups and long-term health plans.' },
  { name: 'Dr. Daniel Okafor', specialty: 'Cardiologist', experienceYears: 18, fee: 90, workDays: [1, 3, 5], languages: ['English'], color: '#e4defd', bio: 'Heart rhythm, blood pressure and cholesterol care.' },
  { name: 'Dr. Sofia Alvarez', specialty: 'Pediatrician', experienceYears: 11, fee: 55, workDays: WEEK, languages: ['English', 'Spanish'], color: '#ffe3d6', bio: 'Newborns to teenagers: growth, vaccines and everyday illness.' },
  { name: 'Dr. Kenji Watanabe', specialty: 'Dermatologist', experienceYears: 9, fee: 70, workDays: [2, 4, 6], languages: ['English', 'Japanese'], color: '#fdf0c4', bio: 'Acne, eczema, hair loss and skin checks.' },
  { name: 'Dr. Amara Nwosu', specialty: 'Gynecologist', experienceYears: 16, fee: 80, workDays: [1, 2, 4], languages: ['English', 'Igbo'], color: '#fbd9e6', bio: 'Women\'s health, pregnancy care and screenings.' },
  { name: 'Dr. Rahul Mehta', specialty: 'Orthopedist', experienceYears: 20, fee: 85, workDays: [2, 3, 5], languages: ['English', 'Hindi', 'Gujarati'], color: '#d7e8fb', bio: 'Joint pain, sports injuries and fracture follow-up.' },
  { name: 'Dr. Lena Fischer', specialty: 'Psychiatrist', experienceYears: 12, fee: 95, workDays: [1, 2, 3, 4], languages: ['English', 'German'], color: '#e3f1c9', bio: 'Anxiety, sleep, low mood and stress support.' },
  { name: 'Dr. Priya Raman', specialty: 'Dentist', experienceYears: 8, fee: 50, workDays: WEEK, languages: ['English', 'Tamil'], color: '#d3f0f4', bio: 'Cleanings, fillings and tooth pain.' },
];

let done = false;

/** Adds the sample doctors the first time the app runs. Safe to call many times. */
export async function seedDoctors() {
  if (done) return;
  if ((await Doctor.countDocuments()) === 0) {
    await Doctor.bulkWrite(DOCTORS.map((d) => ({ updateOne: { filter: { name: d.name }, update: { $setOnInsert: d }, upsert: true } })));
  }
  done = true;
}
