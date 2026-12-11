# Workfolio React

Publiczne portfolio Workfolio w React i React Bootstrap. Treści PL/EN oraz formularz kontaktowy korzystają z publicznego API Symfony.

## Uruchomienie lokalne

Skopiuj `.env.example` do `.env` i ustaw `VITE_BACKEND_URL` na adres backendu z protokołem i ewentualnym portem, np. `https://localhost`. Uruchom backend, a w tym katalogu wykonaj `npm ci` i `npm run dev`. Vite przekazuje `/api/v1` i `/uploads/images` pod ustawiony adres. Proxy deweloperskie akceptuje certyfikat self-signed. Po zmianie adresu uruchom ponownie Vite.

`npm run build` tworzy katalog `dist/`. Przy hostowaniu buildu ścieżki `/api/v1` kieruj do Symfony, a wejścia na podstrony React do `index.html`. Obrazy w produkcji korzystają z adresów zwracanych przez API.

Hooki i modele generuje Orval. Adres schematu można ustawić przez `OPENAPI_URL`. Uruchom `npm run api:generate` lub `npm run api:generate:local` dla zaufanego backendu lokalnego z certyfikatem self-signed.

Teksty interfejsu PL i EN są w `src/shared/i18n/pl.json` i `src/shared/i18n/en.json`. i18next wybiera język na podstawie trasy. Treści portfolio dostarcza API.

## Weryfikacja

- `npm test` uruchamia testy Vitest z `tests/unit/`.
- `npm run test:coverage` pokazuje pokrycie instrukcji, gałęzi, funkcji i linii w kodzie aplikacji. Raport pomija generowane `src/api/` i wymaga 100% w każdej kategorii.
- `npm run test:e2e` uruchamia Playwright w zainstalowanym Google Chrome, na desktopie i telefonie. Testy podstawiają odpowiedzi API, więc mogą działać bez backendu. Ustaw `PLAYWRIGHT_BASE_URL`, aby użyć działającego już serwera Vite.
- `npm run lint`, `npm run format:check` i `npm run build` sprawdzają kod.

[Plan odtworzenia frontu](docs/plans/odtworzenie-frontu-workfolio.md)
