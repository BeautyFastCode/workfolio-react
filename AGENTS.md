# Repository Guidelines

## Project Structure & Module Organization

- `src/main.tsx` mounts the React application. `src/app/App.tsx` contains the root component. Global styles are loaded through `src/index.css` from `src/shared/styles/`.
- Keep component-specific styles in a plain `.css` file next to the component. Import the file from that component. Use the component name in kebab-case for its root class, such as `LanguageSwitcher` and `.language-switcher`. Name styled elements directly when the component has no single root.
- Put assets imported by components in `src/assets/`. Put static files served by URL, such as the favicon, in `public/`.
- Orval generates TanStack Query hooks in `src/api/generated.ts` and API types in `src/api/models/`. Make generation changes through the OpenAPI schema or `orval.config.ts`, then commit the regenerated files.

## Build, Test, and Development Commands

- `npm ci` installs dependencies from `package-lock.json`.
- `npm run dev` starts Vite with hot reload.
- `npm run lint` checks the repository with ESLint.
- `npm run build` type-checks the project and builds the production bundle into `dist/`.
- `npm run preview` serves the production bundle locally after a build.
- `npm run api:generate` regenerates API code. See `.env.example` for `OPENAPI_URL`. Use `npm run api:generate:local` only with a trusted local API that uses a self-signed certificate, since that command disables TLS verification.

## Coding Style & Naming Conventions

Use two-space indentation, PascalCase for React components such as `App`, and camelCase for functions and variables such as `setCount`. Use `.tsx` for JSX and `.ts` for TypeScript without JSX. Follow `src/main.tsx` for new app files by using single quotes and ending statements with semicolons. Use ESLint for checks and keep formatting changes scoped to your edit.

## Testing Guidelines

Vitest, React Testing Library, and Playwright are installed. There is currently no committed test suite, npm test script, or coverage threshold. For new component tests, use names such as `Component.test.tsx` and run `npx vitest run`. Before submitting, run lint and build, then exercise the affected UI with `npm run dev`.

## Commit & Pull Request Guidelines

Keep commit subjects short and descriptive, following examples such as `add orval` and `add example icons`. In pull requests, summarize what changed, link related issues when available, and report verification steps. Include screenshots for visible UI changes.
