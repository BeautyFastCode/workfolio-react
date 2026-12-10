import { expect, test } from '@playwright/test';
import type { Page, Route } from '@playwright/test';

const section = (content: string) => ({ name: content, type: 'section', content });

const contactMessage = {
  fullName: 'Test Sender',
  email: 'sender@example.org',
  subject: 'Test portfolio inquiry',
  message: 'This is a test message.',
};

async function mockApi(
  page: Page,
  overrides: Record<string, (route: Route) => Promise<void>> = {},
) {
  await page.route('**/api/v1/**', async (route) => {
    const [, locale, endpoint] =
      new URL(route.request().url()).pathname.match(/\/api\/v1\/([^/]+)\/(.+)/) ?? [];
    const pl = locale === 'pl';
    const about = pl ? 'o-mnie' : 'about';
    const contact = pl ? 'kontakt' : 'contact';
    const tasks = pl ? 'zadania' : 'tasks';
    const pages = {
      [about]: {
        slug: about,
        title: pl ? 'O mnie' : 'About me',
        menuTitle: pl ? 'O mnie' : 'About',
        blocks: [{ type: 'html', name: 'intro', content: '<p>Example biography</p>' }],
      },
      technologies: {
        slug: 'technologies',
        title: 'Technologies',
        blocks: [
          { type: 'text', name: 'first', content: 'Key technologies' },
          section('highlightedTechnologies'),
          { type: 'text', name: 'second', content: 'Other technologies' },
          section('otherTechnologies'),
        ],
      },
      [contact]: {
        slug: contact,
        title: pl ? 'Kontakt' : 'Contact',
        blocks: [section('contactLinks'), section('contactForm')],
      },
      [tasks]: {
        slug: tasks,
        title: pl ? 'Zadania' : 'Tasks',
        blocks: [section('tasks')],
      },
    };
    const data: Record<string, object> = {
      home: pages[about],
      layout: {
        header: {
          siteName: 'portfolio.example.test',
          title: 'Example Developer',
          subtitle: 'Developer',
        },
        footer: { copyright: 'Example Portfolio' },
      },
      navigation: {
        items: Object.values(pages).map(({ slug, title }) => ({ slug, menuTitle: title })),
      },
      technologies: {
        highlighted: [{ name: 'Main', items: [{ name: 'React' }] }],
        other: [{ name: 'Database', items: [{ name: 'PostgreSQL' }] }],
      },
      statistics: { groups: [{ name: 'Projects', items: [{ name: 'APIs', value: '12' }] }] },
      tasks: {
        items: [
          {
            name: 'Sample integration',
            description: 'Example task description.',
            tools: 'Example tool',
            impact: 'Example result',
          },
        ],
      },
      'contact-links': { items: [{ name: 'Email', href: 'mailto:portfolio@example.org' }] },
      'cta/random': { message: 'Sample message' },
    };
    if (overrides[endpoint]) return overrides[endpoint](route);
    const result = endpoint?.startsWith('pages/') ? pages[endpoint.slice(6)] : data[endpoint];
    return result
      ? route.fulfill({ json: result })
      : route.fulfill({
          status: 404,
          json: { title: 'Not Found', type: 'about:blank', status: 404 },
        });
  });
}

async function fillContact(page: Page) {
  await page.getByLabel('Full name').fill(contactMessage.fullName);
  await page.getByLabel('Email address').fill(contactMessage.email);
  await page.getByLabel('Subject').fill(contactMessage.subject);
  await page.getByLabel('Message', { exact: true }).fill(contactMessage.message);
}

test('routes, restores the theme after reload and switches language', async ({ page }) => {
  await mockApi(page);
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await expect(page).toHaveTitle('About | portfolio.example.test');
  await expect(
    page.getByRole('navigation').getByRole('link', { name: 'About me' }),
  ).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Switch light/dark theme' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-bs-theme', 'light');
  await page.getByRole('button', { name: 'Switch site language' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('link', { name: 'Polski' }).click();
  await expect(page).toHaveURL(/\/pl$/);
  await expect(page).toHaveTitle('O mnie | portfolio.example.test');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('heading', { name: 'O mnie', exact: true })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Kontakt' }).click();
  await expect(page.getByLabel('Imię i nazwisko')).toBeVisible();
  await page.getByRole('button', { name: 'Wyślij wiadomość' }).click();
  await expect(page.getByLabel('Imię i nazwisko')).toBeFocused();
  await expect(page.getByText('To pole jest wymagane.').first()).toBeVisible();
});

test('navigates from the header and returns to the top or home', async ({ page }) => {
  await mockApi(page);
  await page.goto('/en');
  await page.getByRole('banner').getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/en\/contact$/);
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('button', { name: 'Scroll to top' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.getByRole('contentinfo').getByRole('link', { name: 'Home page' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('loads a direct link, expands technologies and renders an API 404', async ({ page }) => {
  await mockApi(page);
  await page.goto('/en/technologies');
  await expect(page).toHaveTitle('Technologies | portfolio.example.test');
  await expect(page.getByText('React', { exact: true })).toBeVisible();
  await expect(page.getByText('PostgreSQL')).toBeHidden();
  await page.getByRole('button', { name: 'Show more' }).click();
  await expect(page.getByText('PostgreSQL')).toBeVisible();
  await page.getByRole('button', { name: 'Show less' }).click();
  await expect(page.getByText('PostgreSQL')).toBeHidden();
  await page.goto('/en/missing');
  await expect(page).toHaveTitle('404 | Not Found');
  await expect(page.getByRole('heading', { name: 'Not Found' })).toBeVisible();
  await page.getByRole('link', { name: 'Return to the homepage' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('shows a localized 404 for an invalid route', async ({ page }) => {
  await mockApi(page);
  await page.goto('/unsupported');
  await expect(page).toHaveTitle('404 | Not Found');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await page.goto('/pl/missing/extra');
  await expect(page).toHaveTitle('404 | Nie znaleziono strony');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await expect(page.getByRole('link', { name: 'Wróć do strony głównej' })).toHaveAttribute(
    'href',
    '/pl',
  );
});

test('renders tasks and statistics from the portfolio API', async ({ page }) => {
  await mockApi(page);
  await page.goto('/en/tasks');
  const article = page.getByRole('article');
  await expect(article.getByRole('heading', { name: 'Sample integration' })).toBeVisible();
  await expect(article.getByText('Tools: Example tool')).toBeVisible();
  await expect(article.getByText('Measurable Impact: Example result')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Statistics' })).toBeVisible();
  await expect(page.getByText('APIs', { exact: true })).toBeVisible();
  await expect(page.getByText('12', { exact: true })).toBeVisible();
});

test('rotates CTA and retains the last message on a failed refresh', async ({ page }) => {
  let message = 'CTA 1';
  let fail = false;
  let failedRefreshes = 0;
  await mockApi(page, {
    'cta/random': (route) => {
      if (!fail) return route.fulfill({ json: { message } });
      failedRefreshes += 1;
      return route.fulfill({ status: 500, json: { status: 500 } });
    },
  });
  await page.clock.install();
  await page.goto('/en');
  await expect(page.getByText('CTA 1')).toBeVisible();
  message = 'CTA 2';
  await page.clock.fastForward(5200);
  await expect(page.getByText('CTA 2')).toBeVisible();
  fail = true;
  await page.clock.fastForward(5200);
  await expect.poll(() => failedRefreshes).toBeGreaterThan(0);
  await expect(page.getByText('CTA 2')).toBeVisible();
});

test('preserves inputs on 422, 429 and a network failure, then accepts 204', async ({ page }) => {
  let requests = 0;
  await mockApi(page, {
    'contact-messages': async (route) => {
      requests += 1;
      expect(route.request().method()).toBe('POST');
      expect(route.request().postDataJSON()).toEqual(contactMessage);
      if (requests === 1)
        return route.fulfill({
          status: 422,
          json: {
            status: 422,
            violations: [
              { propertyPath: 'email', code: 'invalid', message: 'Email rejected by API' },
            ],
          },
        });
      if (requests === 2)
        return route.fulfill({
          status: 429,
          headers: { 'Retry-After': '2' },
          json: { status: 429 },
        });
      if (requests === 3) return route.abort('failed');
      return route.fulfill({ status: 204 });
    },
  });
  await page.goto('/en/contact');
  const send = page.getByRole('button', { name: 'Send message' });
  await send.click();
  await expect(page.getByLabel('Full name')).toBeFocused();
  expect(requests).toBe(0);
  await fillContact(page);
  await send.click();
  await expect(page.getByText('Email rejected by API')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeFocused();
  await send.click();
  await expect(page.getByText('Too many attempts.')).toBeVisible();
  await expect(send).toBeDisabled();
  await expect(send).toBeEnabled();
  await send.click();
  await expect(page.getByText('Could not send the message.')).toBeVisible();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue(contactMessage.message);
  await send.click();
  await expect(page.getByText('Thank you for your message.')).toBeVisible();
  expect(requests).toBe(4);
});
