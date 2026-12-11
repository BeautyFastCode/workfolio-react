// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { ContactCta } from '../../../../src/features/call-to-action/ContactCta';
import { fetchApi, json, renderPage } from '../../render';

it('uses a localized CTA even when the API returns an empty message', async () => {
  fetchApi.mockImplementation(async () => json({ message: '' }));
  renderPage(<ContactCta locale="en" />);
  expect(screen.getByText('Please feel free to contact me.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('/en/contact');
});
