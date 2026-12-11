import { expect, it } from 'vitest';
import { createContactSchema } from '../../../../src/features/contact/contact-validation';
import type { ContactField } from '../../../../src/features/contact/contact-validation';

const schema = createContactSchema((issue) => issue);
const validContact = {
  fullName: 'Test Sender',
  email: 'sender@example.org',
  subject: 'Test subject',
  message: 'This is a test message.',
};

function fieldIssue(field: ContactField, input: string) {
  const result = schema.safeParse({ ...validContact, [field]: input });
  return result.error?.issues[0]?.message;
}

it('uses trimmed, Unicode-aware field lengths and checks email', () => {
  expect(fieldIssue('fullName', '   ')).toBe('required');
  expect(fieldIssue('fullName', ' 🐈 ')).toBe('short');
  expect(fieldIssue('subject', 'ż'.repeat(200))).toBeUndefined();
  expect(fieldIssue('subject', 'a'.repeat(201))).toBe('long');
  expect(fieldIssue('email', 'name@')).toBe('email');
  expect(fieldIssue('message', 'a'.repeat(9))).toBe('short');
});

it('trims all fields before submitting', () => {
  expect(
    schema.parse({
      fullName: ' Test Sender ',
      email: ' sender@example.org ',
      subject: ' Test subject ',
      message: ' This is a test message. ',
    }),
  ).toEqual(validContact);
});

it('accepts a trimmed valid email and counts supplementary characters once', () => {
  expect(fieldIssue('email', ' sender@example.org ')).toBeUndefined();
  expect(fieldIssue('fullName', '🐈🐈')).toBeUndefined();
  expect(fieldIssue('message', '🐈'.repeat(5000))).toBeUndefined();
  expect(fieldIssue('message', '🐈'.repeat(5001))).toBe('long');
});
