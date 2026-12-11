import { z } from 'zod';

export const contactFields = ['fullName', 'email', 'subject', 'message'] as const;
export type ContactField = (typeof contactFields)[number];

type ContactValidationIssue = 'required' | 'short' | 'long' | 'email';

export function createContactSchema(translate: (issue: ContactValidationIssue) => string) {
  const textField = (min: number, max: number) =>
    z
      .string()
      .trim()
      .refine((value) => value.length > 0, { error: translate('required'), abort: true })
      .refine((value) => Array.from(value).length >= min, {
        error: translate('short'),
        abort: true,
      })
      .refine((value) => Array.from(value).length <= max, {
        error: translate('long'),
        abort: true,
      });

  return z.object({
    fullName: textField(2, 150),
    email: textField(1, 180).regex(/^[^\s@]+@[^\s@]+$/, { error: translate('email') }),
    subject: textField(2, 200),
    message: textField(10, 5000),
  });
}

export type ContactFormValues = z.output<ReturnType<typeof createContactSchema>>;
