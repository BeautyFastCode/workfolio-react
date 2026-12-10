import { useEffect, useRef } from 'react';
import { Alert, Button, Card, Form } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import type { Locale } from '../../shared/lib/locale';
import { ContactFormField } from './ContactFormField';
import { contactFields } from './contact-validation';
import { useContactForm } from './useContactForm';
import './ContactForm.css';

type ContactFormProps = {
  locale: Locale;
};

export function ContactForm({ locale }: ContactFormProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const { onSubmit, registerField, errors, message, isSubmitting, isSuccess, isRateLimited } =
    useContactForm(locale);
  const success = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSuccess) success.current?.focus();
  }, [isSuccess]);

  return (
    <Card className="contact-form mt-5 text-start">
      <Card.Body className="p-4 p-md-5">
        {isSuccess ? (
          <div ref={success} tabIndex={-1} role="status" className="alert alert-success">
            {t('contact.success')}
          </div>
        ) : (
          <Form noValidate onSubmit={onSubmit} aria-busy={isSubmitting}>
            {message && <Alert variant="danger">{message}</Alert>}
            {contactFields.map((field) => (
              <ContactFormField
                key={field}
                field={field}
                locale={locale}
                registration={registerField(field)}
                error={errors[field]}
              />
            ))}
            <Button
              type="submit"
              size="lg"
              className="text-uppercase w-100"
              disabled={isSubmitting || isRateLimited}
            >
              {isSubmitting ? t('contact.pending') : t('contact.submit')}
            </Button>
          </Form>
        )}
      </Card.Body>
    </Card>
  );
}
