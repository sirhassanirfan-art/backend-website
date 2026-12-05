import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateProfile, validateRegistration } from '../src/validate.js';
import { createToken, hashPassword, readToken, verifyPassword } from '../src/auth.js';
import { SLOT_TIMES, dateProblem } from '../src/slots.js';

process.env.AUTH_SECRET = 'test-secret';

const good = {
  fullName: '  Asha Rao ', email: 'Asha@Example.com', password: 'secret123', confirmPassword: 'secret123',
  phone: '+1 415 555 0132', dateOfBirth: '1990-04-12', gender: 'Female', address: '12 Market Street', city: 'San Jose',
  bloodGroup: 'O+', conditions: ['Asthma', 'Nope', 'Asthma'], allergies: 'Penicillin', medications: '',
  emergencyName: 'Ravi Rao', emergencyPhone: '4155550199', acceptTerms: true, role: 'admin',
};

test('accepts a valid registration and cleans it', () => {
  const { data, errors } = validateRegistration(good);
  assert.deepEqual(errors, {});
  assert.equal(data.fullName, 'Asha Rao');
  assert.equal(data.email, 'asha@example.com');
  assert.deepEqual(data.conditions, ['Asthma']);
  assert.equal(data.role, undefined);
});

test('flags every required field when empty', () => {
  assert.equal(Object.keys(validateRegistration({}).errors).length, 13);
});

test('rejects bad values and non-string input', () => {
  const { errors } = validateRegistration({ ...good, email: { $ne: null }, confirmPassword: 'x', dateOfBirth: '2090-01-01', acceptTerms: 'yes' });
  assert.deepEqual(Object.keys(errors).sort(), ['acceptTerms', 'confirmPassword', 'dateOfBirth', 'email']);
});

test('profile update does not need email or password', () => {
  assert.deepEqual(validateProfile(good).errors, {});
});

test('passwords verify, and wrong ones do not', async () => {
  const stored = await hashPassword('secret123');
  assert.ok(await verifyPassword('secret123', stored));
  assert.ok(!(await verifyPassword('secret124', stored)));
  assert.ok(!(await verifyPassword('secret123', '')));
});

test('tokens round-trip and reject tampering or expiry', () => {
  const token = createToken('abc123');
  assert.equal(readToken(token), 'abc123');
  assert.equal(readToken(token.slice(0, -2) + 'xx'), null);
  assert.equal(readToken('garbage'), null);
  const real = Date.now;
  Date.now = () => real() + 8 * 864e5;
  assert.equal(readToken(token), null);
  Date.now = real;
});

test('slots skip lunch and dates are checked', () => {
  assert.equal(SLOT_TIMES.length, 14);
  assert.ok(!SLOT_TIMES.includes('13:00') && SLOT_TIMES.includes('14:00'));
  const now = new Date('2026-12-05T12:00:00Z'); // a Saturday
  const week = [1, 2, 3, 4, 5];
  assert.match(dateProblem('2026-12-05', week, now), /tomorrow/);
  assert.match(dateProblem('2026-12-06', week, now), /does not see/); // Sunday
  assert.equal(dateProblem('2026-12-07', week, now), ''); // Monday
  assert.match(dateProblem('2027-03-01', week, now), /60 days/);
  assert.match(dateProblem('2026-02-30', week, now), /valid/);
});
