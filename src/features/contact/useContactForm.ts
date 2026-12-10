import { useEffect, useRef, useState } from 'react';
import type { SubmitEventHandler } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { submitContactMessage, useSubmitContactMessage } from '../../api/generated';
import { ApiError, expectStatus } from '../../shared/lib/api-response';
import type { Locale } from '../../shared/lib/locale';
import { contactFields, normalizeContact, validateContactField } from './contact-validation';
import type { ContactField } from './contact-validation';

export function useContactForm(locale: Locale) {
  const { t } = useTranslation('translation', { lng: locale });
  const [message, setMessage] = useState('');
  const [retryDelay, setRetryDelay] = useState(0);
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

  const onSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
    void handleSubmit(send)(event);
  };

  return {
    onSubmit,
    registerField: (field: ContactField) =>
      register(field, {
        validate: (value) => {
          const issue = validateContactField(field, value);
          return issue ? t(`contact.validation.${issue}`) : true;
        },
      }),
    errors,
    message,
    isSubmitting,
    isSuccess: mutation.isSuccess,
    isRateLimited: Boolean(retryDelay),
  };
}
