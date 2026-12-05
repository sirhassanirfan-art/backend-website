export const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Not sure'];
export const CONDITIONS = ['Diabetes', 'High blood pressure', 'Asthma', 'Heart condition', 'Thyroid', 'Arthritis', 'Migraine', 'Allergies'];

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function ageFrom(dateString) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return null;
  const dob = new Date(`${dateString}T00:00:00Z`);
  // Rejects impossible dates such as 2001-02-30
  if (Number.isNaN(dob.getTime()) || dob.toISOString().slice(0, 10) !== dateString) return null;
  const today = new Date();
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age;
}

function phoneOk(value) {
  const digits = value.replace(/\D/g, '').length;
  return /^\+?[\d\s()-]+$/.test(value) && digits >= 7 && digits <= 15;
}

/** Checks the profile fields used at sign-up and on the profile page. Returns { data, errors }. */
export function validateProfile(body = {}) {
  const errors = {};
  const data = {
    fullName: text(body.fullName),
    phone: text(body.phone),
    dateOfBirth: text(body.dateOfBirth),
    gender: text(body.gender),
    address: text(body.address),
    city: text(body.city),
    bloodGroup: text(body.bloodGroup),
    conditions: Array.isArray(body.conditions) ? [...new Set(body.conditions.filter((c) => CONDITIONS.includes(c)))] : [],
    allergies: text(body.allergies),
    medications: text(body.medications),
    emergencyName: text(body.emergencyName),
    emergencyPhone: text(body.emergencyPhone),
    insuranceProvider: text(body.insuranceProvider),
    insuranceId: text(body.insuranceId),
  };

  const between = (key, min, max, message) => {
    if (data[key].length < min || data[key].length > max) errors[key] = message;
  };

  between('fullName', 2, 60, 'Enter your full name (2 to 60 characters).');
  if (!phoneOk(data.phone)) errors.phone = 'Enter a valid phone number (7 to 15 digits).';
  const age = ageFrom(data.dateOfBirth);
  if (age === null || age < 0 || age > 120) errors.dateOfBirth = 'Enter a valid date of birth.';
  if (!GENDERS.includes(data.gender)) errors.gender = 'Choose an option.';
  between('address', 5, 120, 'Enter your street address (5 to 120 characters).');
  between('city', 2, 60, 'Enter your city.');
  if (!BLOOD_GROUPS.includes(data.bloodGroup)) errors.bloodGroup = 'Choose a blood group, or "Not sure".';
  between('allergies', 0, 200, 'Keep this under 200 characters.');
  between('medications', 0, 300, 'Keep this under 300 characters.');
  between('emergencyName', 2, 60, 'Enter your emergency contact\'s name.');
  if (!phoneOk(data.emergencyPhone)) errors.emergencyPhone = 'Enter a valid phone number (7 to 15 digits).';
  between('insuranceProvider', 0, 60, 'Keep this under 60 characters.');
  between('insuranceId', 0, 40, 'Keep this under 40 characters.');

  return { data, errors };
}

/** Profile fields plus email, password and consent. */
export function validateRegistration(body = {}) {
  const { data, errors } = validateProfile(body);
  const email = text(body.email).toLowerCase();
  // Spaces in a password are kept exactly as typed
  const password = typeof body.password === 'string' ? body.password : '';

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';
  if (password.length < 8 || password.length > 72 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'Use 8 to 72 characters with at least one letter and one number.';
  }
  if (body.confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';
  if (body.acceptTerms !== true) errors.acceptTerms = 'Please agree so we can store your health details.';

  return { data: { ...data, email, password }, errors };
}
