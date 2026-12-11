// @vitest-environment jsdom
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ContactForm } from '../../../../src/features/contact/ContactForm';
import { fetchApi, json, renderPage } from '../../render';

const payload = {
  fullName: 'Test Sender',
  email: 'sender@example.org',
  subject: 'Test subject',
  message: 'A message about a project.',
};

function openForm() {
  renderPage(<ContactForm locale="en" />);
  const name = screen.getByLabelText('Full name');
  const submit = screen.getByRole('button', { name: 'Send message' });
  return { name, submit, form: name.closest('form')! };
}

function fillForm() {
  for (const [label, value] of [
    ['Full name', payload.fullName],
    ['Email address', payload.email],
    ['Subject', payload.subject],
    ['Message', payload.message],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value: ` ${value} ` } });
}

it('validates input, prevents duplicate submission and focuses a successful result', async () => {
  let complete!: (response: Response) => void;
  fetchApi.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        complete = resolve;
      }),
  );
  const { name, submit, form } = openForm();
  fireEvent.submit(form);
  await screen.findAllByText('This field is required.');
  expect(document.activeElement).toBe(name);
  expect(name.getAttribute('aria-describedby')).toBe('contact-fullName-error');
  expect(fetchApi).not.toHaveBeenCalled();

  fillForm();
  fireEvent.submit(form);
  await screen.findByRole('button', { name: 'Sending…' });
  expect((submit as HTMLButtonElement).disabled).toBe(true);
  await act(async () => {
    fireEvent.submit(form);
  });
  expect(fetchApi).toHaveBeenCalledExactlyOnceWith(
    '/api/v1/en/contact-messages',
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify(payload),
      headers: expect.objectContaining({ Accept: 'application/json' }),
    }),
  );
  await act(async () => {
    complete(new Response(null, { status: 204 }));
  });
  const result = await screen.findByRole('status');
  expect(result.textContent).toContain('Thank you for your message');
  expect(document.activeElement).toBe(result);
});

it('maps known API errors to fields and focuses the first known error', async () => {
  fetchApi.mockImplementationOnce(async () =>
    json(
      {
        violations: [
          { propertyPath: 'unknown', message: 'Ignored' },
          { propertyPath: 'email', message: 'Email rejected' },
          { propertyPath: 'subject', message: 'Subject rejected' },
        ],
      },
      422,
    ),
  );
  const { form } = openForm();
  fillForm();
  fireEvent.submit(form);
  await screen.findByText('Email rejected');
  expect(screen.getByText('Subject rejected')).toBeTruthy();
  expect(screen.queryByText('Ignored')).toBeNull();
  expect(document.activeElement).toBe(screen.getByLabelText('Email address'));
});

it.each([422, 500, 'network'] as const)(
  'shows a general failure for %s and keeps input',
  async (failure) => {
    fetchApi.mockImplementationOnce(async () => {
      if (failure === 'network') throw new TypeError('Connection failed');
      return json({}, failure);
    });
    const { form, name } = openForm();
    fillForm();
    fireEvent.submit(form);
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Could not send the message. Please try again.',
    );
    expect((name as HTMLInputElement).value.trim()).toBe(payload.fullName);
  },
);

it.each(['invalid', '0'])('allows retry without a cooldown for Retry-After %s', async (value) => {
  fetchApi.mockImplementationOnce(async () => json({}, 429, { 'Retry-After': value }));
  const { form, submit } = openForm();
  fillForm();
  fireEvent.submit(form);
  expect((await screen.findByRole('alert')).textContent).toContain('Too many attempts');
  await waitFor(() => expect((submit as HTMLButtonElement).disabled).toBe(false));
});

it('blocks submissions during a valid cooldown and enables retry when it expires', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  fetchApi.mockImplementationOnce(async () => json({}, 429, { 'Retry-After': '2' }));
  const { form, submit } = openForm();
  fillForm();
  await act(async () => {
    fireEvent.submit(form);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1);
  });
  expect(screen.getByRole('alert').textContent).toContain('Too many attempts');
  expect((submit as HTMLButtonElement).disabled).toBe(true);
  await act(async () => {
    fireEvent.submit(form);
  });
  expect(fetchApi).toHaveBeenCalledTimes(1);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2000);
  });
  expect((submit as HTMLButtonElement).disabled).toBe(false);
});
