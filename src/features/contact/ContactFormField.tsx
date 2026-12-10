import { Form } from 'react-bootstrap';
import type { FieldError, UseFormRegisterReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { Locale } from '../../shared/lib/locale';
import type { ContactField } from './contact-validation';
import './ContactFormField.css';

type ContactFormFieldProps = {
  field: ContactField;
  locale: Locale;
  registration: UseFormRegisterReturn<ContactField>;
  error?: FieldError;
};

export function ContactFormField({ field, locale, registration, error }: ContactFormFieldProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const errorId = `contact-${field}-error`;

  return (
    <Form.Group controlId={`contact-${field}`} className="contact-form-field mb-3">
      <Form.Label>{t(`contact.fields.${field}.label`)}</Form.Label>
      <Form.Control
        as={field === 'message' ? 'textarea' : 'input'}
        type={field === 'email' ? 'email' : 'text'}
        {...(field === 'message' ? { rows: 8 } : {})}
        autoComplete={field === 'fullName' ? 'name' : field === 'email' ? 'email' : undefined}
        required
        placeholder={t(`contact.fields.${field}.placeholder`)}
        isInvalid={Boolean(error)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...registration}
      />
      {error && (
        <Form.Control.Feedback type="invalid" id={errorId}>
          {error.message}
        </Form.Control.Feedback>
      )}
    </Form.Group>
  );
}
