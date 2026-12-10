# Workfolio React

Publiczne portfolio Workfolio w React i React Bootstrap. Treści PL/EN oraz formularz kontaktowy korzystają z publicznego API Symfony.

## Uruchomienie lokalne

Uruchom backend Workfolio pod `https://localhost`, a w tym katalogu wykonaj `npm ci` i `npm run dev`. Vite przekazuje `/api/v1` i lokalne pliki z `/uploads/images` do backendu. Proxy deweloperskie akceptuje lokalny certyfikat self-signed.

`npm run build` tworzy katalog `dist/`. Przy hostowaniu buildu ścieżki `/api/v1` kieruj do Symfony, a wejścia na podstrony React do `index.html`. Obrazy w produkcji korzystają z adresów zwracanych przez API.

Hooki i modele generuje Orval. Adres schematu można ustawić przez `OPENAPI_URL`. Uruchom `npm run api:generate` lub `npm run api:generate:local` dla zaufanego backendu lokalnego z certyfikatem self-signed.

## Weryfikacja

- `npm test` uruchamia testy Vitest.
- `npm run test:e2e` uruchamia Playwright w zainstalowanym Google Chrome, na desktopie i telefonie. Testy podstawiają odpowiedzi API, więc mogą działać bez backendu. Ustaw `PLAYWRIGHT_BASE_URL`, aby użyć działającego już serwera Vite.
- `npm run lint`, `npm run format:check` i `npm run build` sprawdzają kod.

[Plan odtworzenia frontu](docs/plans/odtworzenie-frontu-workfolio.md)
