# Workfolio React

[Polska wersja](README.pl.md)

Workfolio is a developer portfolio in English and Polish. This repository contains the site's React frontend.

## Main features

- Switch the site between English and Polish.
- Browse descriptions of tasks, the technologies used, and portfolio statistics.
- The contact page has links and a form. If a field needs attention, the form tells you which one and what to fix.
- The invitation to get in touch changes as you browse the site.
- Choose a light or dark theme. The browser remembers your choice.

## Quick start

To run the site on your computer, you need Node.js 24.x with npm and a running Workfolio backend, the service that provides the site's content.

1. From the repository root, copy the example settings file.

   ```bash
   cp .env.example .env
   ```

2. Open `.env` and set `VITE_BACKEND_URL` to the backend address, for example `https://localhost`. Include the scheme and any custom port.
3. Install the dependencies and start the site.

   ```bash
   npm ci
   npm run dev
   ```

4. Open [the English homepage](http://localhost:5173/en) or [the Polish homepage](http://localhost:5173/pl). If Vite prints a different port in the terminal, use the address it shows. The backend needs a published homepage in the language you choose.

Vite forwards requests for `/api/v1` and `/uploads/images` to the configured backend. The local proxy accepts a self-signed certificate from the backend. Restart Vite after changing the address in `.env`.

### Production build

Run `npm run build` to prepare the files for publishing. You'll find them in `dist/`. Use `npm run preview` to see the built site on your computer.

On the web server, serve the contents of `dist/` and forward requests under `/api/v1` to Symfony. The browser should make those requests using the same scheme, domain, and port as the site.

## Technology stack

- **Pages in the browser.** `React` builds the views, and `React Router` opens the view that matches the address. The code is written in `TypeScript`. `Vite` runs it locally and prepares the files for publishing.
- **Design and language.** `Bootstrap` and `React Bootstrap` provide interface elements, `Font Awesome` supplies icons, and `i18next` selects text in the right language.
- **Content and contact form.** `TanStack Query` manages data fetching. `Orval` generates the code that talks to the backend. `React Hook Form` manages the form fields, and `Zod` checks what visitors enter.
- **Project checks.** `Vitest` and `React Testing Library` test application code and parts of the page, while `Playwright` opens the full site in a browser. `ESLint` checks code rules, and `Prettier` handles formatting.

## How the application works

When you open an address starting with `/en` or `/pl`, the site picks the language for menus and buttons, then loads published content in that language. Symfony provides the content through its API. React uses the response to display text, HTML, and the relevant portfolio sections.

The browser checks contact form entries before sending them to Symfony and shows errors next to the relevant fields. TanStack Query keeps fetched data in memory so the site can reuse it as you browse. While the tab is active, the site fetches a contact invitation every five seconds.

```mermaid
flowchart LR
    Browser["Site in the browser"] -->|Loads content| API["Workfolio backend in Symfony"]
    Browser -->|Sends a message| API
```

### Generate the API client

The API client is the code the frontend uses to fetch data from Symfony and submit contact messages. Orval generates it from the OpenAPI schema, which describes the available operations and their data. The output lives in `src/api/generated.ts` (TanStack Query hooks) and `src/api/models/` (data types).

The backend exposes the schema at `/api/docs.jsonopenapi`. If your address differs from the example, set `OPENAPI_URL` in `.env` to the full URL. Run `npm run api:generate` to refresh the client.

Use `npm run api:generate:local` for a trusted local backend with a self-signed certificate. It disables TLS verification during generation.

## Code architecture

Code for each feature lives together. To change the contact form, start in `src/features/contact/`. The header and footer are part of the shared page layout in `src/app/`.

`src/main.tsx` starts the React app and sets up routing and the client that fetches and caches data.

## Directory structure

| Where to look   | What you'll find                                                         |
| --------------- | ------------------------------------------------------------------------ |
| `src/app/`      | Page layout, routes, and theme handling                                  |
| `src/features/` | Code for individual features, including page content and contact         |
| `src/api/`      | Code and data types generated from the API schema                        |
| `src/shared/`   | Code shared across the site, including interface translations in `i18n/` |
| `src/assets/`   | Files imported by the application, such as fonts                         |
| `public/`       | Files served directly from the site, such as browser tab icons           |
| `tests/`        | Tests for individual parts in `unit/` and full browser tests in `e2e/`   |

## Tests and code quality

The browser tests open the portfolio in Chrome at desktop and mobile screen sizes. They check that visitors can switch languages, open a page from a link, and keep their chosen theme after a reload. They also check that the contact form keeps the message if sending fails.

### Developer commands

- `npm test` checks individual parts of the site and application logic.
- `npm run test:coverage` shows how much code the tests exercise and requires full coverage of the code included in the report. The generated code in `src/api/` is excluded.
- `npm run test:e2e` runs the browser tests and requires Google Chrome. Playwright starts Vite and uses sample responses in place of the backend. Set `PLAYWRIGHT_BASE_URL` to use an already running server.
- `npm run lint` checks code rules, and `npm run build` checks types and prepares the files for publishing.
- `npx prettier --check src tests README.md README.pl.md` checks formatting for source files, tests, and both READMEs.

## License

You can use the code under the terms of the [MIT License](LICENSE).
