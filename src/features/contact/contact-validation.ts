import type { ContactMessageInput } from '../../api/models';

export const contactFields = ['fullName', 'email', 'subject', 'message'] as const;
export type ContactField = (typeof contactFields)[number];

const fieldLimits: Record<ContactField, { min: number; max: number }> = {
  fullName: { min: 2, max: 150 },
  email: { min: 1, max: 180 },
  subject: { min: 2, max: 200 },
  message: { min: 10, max: 5000 },
};

export function validateContactField(field: ContactField, input: string) {
  const value = input.trim();
  const length = Array.from(value).length;
  const { min, max } = fieldLimits[field];
  if (!length) return 'required';
  if (length < min) return 'short';
  if (length > max) return 'long';
  if (field === 'email' && !/^[^\s@]+@[^\s@]+$/.test(value)) return 'email';
}

export function normalizeContact(values: Record<ContactField, string>): ContactMessageInput {
  return {
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    subject: values.subject.trim(),
    message: values.message.trim(),
  };
}
