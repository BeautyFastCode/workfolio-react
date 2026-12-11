import { expect, it } from 'vitest';
import {
  normalizeContact,
  validateContactField,
} from '../../../../src/features/contact/contact-validation';

it('uses trimmed, Unicode-aware field lengths and checks email', () => {
  expect(validateContactField('fullName', '   ')).toBe('required');
  expect(validateContactField('fullName', ' 🐈 ')).toBe('short');
  expect(validateContactField('subject', 'ż'.repeat(200))).toBeUndefined();
  expect(validateContactField('subject', 'a'.repeat(201))).toBe('long');
  expect(validateContactField('email', 'name@')).toBe('email');
  expect(validateContactField('message', 'a'.repeat(9))).toBe('short');
});

it('trims all fields before submitting', () => {
  expect(
    normalizeContact({
      fullName: ' Test Sender ',
      email: ' sender@example.org ',
      subject: ' Test subject ',
      message: ' This is a test message. ',
    }),
  ).toEqual({
    fullName: 'Test Sender',
    email: 'sender@example.org',
    subject: 'Test subject',
    message: 'This is a test message.',
  });
});

it('accepts a trimmed valid email and counts supplementary characters once', () => {
  expect(validateContactField('email', ' sender@example.org ')).toBeUndefined();
  expect(validateContactField('fullName', '🐈🐈')).toBeUndefined();
  expect(validateContactField('message', '🐈'.repeat(5000))).toBeUndefined();
  expect(validateContactField('message', '🐈'.repeat(5001))).toBe('long');
});
