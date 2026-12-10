import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import {
  listContactLinks,
  submitContactMessage,
  useListContactLinks,
  useSubmitContactMessage,
} from '../../api/generated';
import { ApiError, expectStatus, readQuery } from '../../shared/lib/api-response';
import { Icon } from '../../shared/components/Icon';
import type { Locale } from '../../shared/lib/locale';
import { DataLoadingPlaceholder } from '../../shared/components/DataLoadingPlaceholder';
import { contactFields, normalizeContact, validateContactField } from './contact-validation';
import type { ContactField } from './contact-validation';

type ContactLinksProps = {
  locale: Locale;
};

export function ContactLinks({ locale }: ContactLinksProps) {
  const query = useListContactLinks(locale, {
    query: readQuery((options) => listContactLinks(locale, options)),
  });
  const items = query.data?.data.items?.filter(
    ({ href }) => href && /^(https?:\/\/|mailto:|tel:)/i.test(href),
  );
  if (!items?.length) return <DataLoadingPlaceholder locale={locale} query={query} />;

  return (
    <Row className="contact-data g-2 mt-3 text-center">
      {items.map(({ name, href, icon }, index) => (
        <Col md={4} key={`${href}-${index}`}>
          <a href={href} target="_blank" rel="noopener noreferrer">
            <Icon name={icon} className="text-accent" />
            <span className="fs-5">{name}</span>
          </a>
        </Col>
      ))}
    </Row>
  );
}

type ContactFormProps = {
  locale: Locale;
};

export function ContactForm({ locale }: ContactFormProps) {
  const { t } = useTranslation('translation', { lng: locale });
  const [message, setMessage] = useState('');
  const [retryDelay, setRetryDelay] = useState(0);
  const success = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<Record<ContactField, string>>({
    defaultValues: { fullName: '', email: '', subject: '', message: '' },
  });
  const mutation = useSubmitContactMessage<Error>({
    mutation: {
      retry: false,
      mutationFn: async ({ locale, data }) =>
        expectStatus(
          await submitContactMessage(locale, data, {
            headers: { Accept: 'application/json' },
          }),
          204,
        ),
    },
  });

  useEffect(() => {
    if (!retryDelay) return;
    const timeout = window.setTimeout(() => setRetryDelay(0), retryDelay);
    return () => window.clearTimeout(timeout);
  }, [retryDelay]);

  useEffect(() => {
    if (mutation.isSuccess) success.current?.focus();
  }, [mutation.isSuccess]);

  const send = async (values: Record<ContactField, string>) => {
    if (sending.current || retryDelay) return;
    sending.current = true;
    setMessage('');
    clearErrors();
    try {
      await mutation.mutateAsync({ locale, data: normalizeContact(values) });
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        let firstField: ContactField | undefined;
        for (const violation of error.problem?.violations ?? []) {
          const field = contactFields.find((name) => name === violation.propertyPath);
          if (!field) continue;
          setError(field, { type: 'server', message: violation.message });
          firstField ??= field;
        }
        if (firstField) {
          setFocus(firstField);
          return;
        }
      }
      if (error instanceof ApiError && error.status === 429) {
        const seconds = Number(error.headers.get('Retry-After'));
        if (Number.isFinite(seconds) && seconds > 0)
          setRetryDelay(Math.min(seconds * 1000, 2_147_483_647));
        setMessage(t('contact.limited'));
        return;
      }
      setMessage(t('contact.failure'));
    } finally {
      sending.current = false;
    }
  };

  return (
    <Card className="contact-form mt-5 text-start">
      <Card.Body className="p-4 p-md-5">
        {mutation.isSuccess ? (
          <div ref={success} tabIndex={-1} role="status" className="alert alert-success">
            {t('contact.success')}
          </div>
        ) : (
          <Form
            noValidate
            onSubmit={(event) => void handleSubmit(send)(event)}
            aria-busy={isSubmitting}
          >
            {message && <Alert variant="danger">{message}</Alert>}
            {contactFields.map((field) => {
              const errorId = `contact-${field}-error`;
              return (
                <Form.Group controlId={`contact-${field}`} className="mb-3" key={field}>
                  <Form.Label>{t(`contact.fields.${field}.label`)}</Form.Label>
                  <Form.Control
                    as={field === 'message' ? 'textarea' : 'input'}
                    type={field === 'email' ? 'email' : 'text'}
                    {...(field === 'message' ? { rows: 8 } : {})}
                    autoComplete={
                      field === 'fullName' ? 'name' : field === 'email' ? 'email' : undefined
                    }
                    required
                    placeholder={t(`contact.fields.${field}.placeholder`)}
                    isInvalid={Boolean(errors[field])}
                    aria-invalid={Boolean(errors[field])}
                    aria-describedby={errors[field] ? errorId : undefined}
                    {...register(field, {
                      validate: (value) => {
                        const issue = validateContactField(field, value);
                        return issue ? t(`contact.validation.${issue}`) : true;
                      },
                    })}
                  />
                  {errors[field] && (
                    <Form.Control.Feedback type="invalid" id={errorId}>
                      {errors[field]?.message}
                    </Form.Control.Feedback>
                  )}
                </Form.Group>
              );
            })}
            <Button
              type="submit"
              size="lg"
              className="text-uppercase w-100"
              disabled={isSubmitting || Boolean(retryDelay)}
            >
              {isSubmitting ? t('contact.pending') : t('contact.submit')}
            </Button>
          </Form>
        )}
      </Card.Body>
    </Card>
  );
}
