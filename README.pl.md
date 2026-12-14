# Workfolio React

[English version](README.md)

Workfolio to portfolio programisty po polsku i angielsku. To repozytorium zawiera frontend strony zbudowany w React.

## Główne funkcje

- Możesz przełączyć stronę między polskim a angielskim.
- W portfolio znajdziesz opisy zadań, zestawienie technologii i statystyki.
- W sekcji kontaktowej znajdziesz linki i formularz. Jeśli pole wymaga poprawki, wskazówka pojawi się tuż obok niego.
- Zachęta do kontaktu zmienia się w trakcie przeglądania strony.
- Możesz wybrać jasny lub ciemny motyw. Przeglądarka zapamięta wybór.

## Szybki start

Do uruchomienia strony na swoim komputerze potrzebujesz Node.js 24.x z npm oraz działającego backendu Workfolio, czyli usługi, z której strona pobiera treść.

1. W głównym katalogu repozytorium skopiuj plik z przykładową konfiguracją.

   ```bash
   cp .env.example .env
   ```

2. Otwórz `.env` i ustaw `VITE_BACKEND_URL` na adres backendu, np. `https://localhost`. Podaj protokół oraz port, jeśli jest niestandardowy.
3. Zainstaluj zależności i uruchom stronę.

   ```bash
   npm ci
   npm run dev
   ```

4. Otwórz [polską stronę główną](http://localhost:5173/pl) lub [angielską stronę główną](http://localhost:5173/en). Jeśli Vite poda w terminalu inny port, użyj podanego adresu. Backend musi mieć opublikowaną stronę główną w wybranym języku.

Vite przekazuje żądania do `/api/v1` i `/uploads/images` na ustawiony adres backendu. Lokalne proxy akceptuje certyfikat samopodpisany backendu. Po zmianie adresu w `.env` uruchom Vite ponownie.

### Wersja produkcyjna

Przygotuj pliki do publikacji poleceniem `npm run build`. Znajdziesz je w katalogu `dist/`. Polecenie `npm run preview` pozwala obejrzeć tę wersję lokalnie.

Na serwerze udostępnij zawartość `dist/` i skieruj żądania pod `/api/v1` do Symfony. Przeglądarka powinna wysyłać te żądania przez ten sam protokół, domenę i port, z których korzysta strona.

## Stos technologiczny

- **Strona w przeglądarce.** `React` buduje widoki, a `React Router` otwiera widok pasujący do adresu. Kod jest napisany w `TypeScript`, a `Vite` uruchamia go lokalnie i przygotowuje pliki do publikacji.
- **Wygląd i język.** `Bootstrap` i `React Bootstrap` odpowiadają za elementy interfejsu, `Font Awesome` dostarcza ikony, a `i18next` wybiera teksty we właściwym języku.
- **Treść i formularz.** `TanStack Query` zarządza pobieraniem danych. `Orval` generuje kod służący do komunikacji z backendem. `React Hook Form` obsługuje pola formularza, a `Zod` sprawdza wpisane dane.
- **Sprawdzanie projektu.** `Vitest` i `React Testing Library` służą do testowania kodu i elementów strony, a `Playwright` sprawdza całą stronę w przeglądarce. `ESLint` sprawdza reguły kodu, a `Prettier` jego formatowanie.

## Jak działa aplikacja

Gdy otwierasz adres zaczynający się od `/pl` lub `/en`, strona dobiera język menu i przycisków, a następnie pobiera opublikowaną treść w tym samym języku.
Backend w Symfony udostępnia treść przez API. Na podstawie odpowiedzi React składa stronę, wyświetlając tekst, HTML lub odpowiednią sekcję portfolio.

Przeglądarka sprawdza dane formularza przed wysłaniem ich do Symfony i pokazuje błędy przy polach, których dotyczą.
TanStack Query przechowuje pobrane dane w pamięci, by można było użyć ich ponownie podczas przeglądania strony.
Gdy karta jest aktywna, aplikacja co pięć sekund pobiera zachętę do kontaktu.

```mermaid
flowchart LR
    Browser["Strona w przeglądarce"] -->|Pobiera treść| API["Backend Workfolio w Symfony"]
    Browser -->|Wysyła wiadomość| API
```

### Generowanie klienta API

Klient API to kod, za pomocą którego frontend pobiera dane z Symfony i wysyła tam wiadomości z formularza.
Orval generuje ten kod na podstawie schematu OpenAPI, który opisuje dostępne operacje i dane.
Wynik znajdziesz w `src/api/generated.ts` (hooki TanStack Query) oraz w `src/api/models/` (typy danych).

Schemat jest dostępny na backendzie pod `/api/docs.jsonopenapi`.
Jeśli korzystasz z innego adresu niż przykładowy, wpisz pełny URL w `OPENAPI_URL` w pliku `.env`.
Aby odświeżyć klienta, uruchom `npm run api:generate`.

Wariant `npm run api:generate:local` jest przeznaczony dla zaufanego lokalnego backendu z certyfikatem samopodpisanym. Wyłącza weryfikację TLS na czas generowania.

## Architektura kodu

Kod związany z konkretną funkcją znajduje się w jednym miejscu. Jeśli chcesz zmienić formularz kontaktowy, zacznij w `src/features/contact/`.
Nagłówek i stopka należą do wspólnego układu strony w `src/app/`.

`src/main.tsx` uruchamia aplikację React i konfiguruje obsługę adresów oraz klienta, który pobiera dane i przechowuje je w pamięci.

## Struktura katalogów

| Gdzie szukać    | Co tam jest                                                                         |
| --------------- | ----------------------------------------------------------------------------------- |
| `src/app/`      | Układ strony, adresy podstron i obsługa motywu                                      |
| `src/features/` | Kod poszczególnych funkcji, m.in. prezentacji treści i kontaktu                     |
| `src/api/`      | Kod generowany na podstawie opisu API i typy danych                                 |
| `src/shared/`   | Elementy używane w różnych częściach strony, w tym tłumaczenia interfejsu w `i18n/` |
| `src/assets/`   | Zasoby importowane w kodzie, np. fonty                                              |
| `public/`       | Pliki dostępne bezpośrednio pod adresem strony, np. ikony kart przeglądarki         |
| `tests/`        | Testy poszczególnych elementów w `unit/` i całej strony w `e2e/`                    |

## Testy i jakość kodu

Testy przeglądarkowe otwierają portfolio w Chrome w widoku komputera i telefonu.
Sprawdzają, czy można zmienić język, wejść na podstronę z linku i zachować wybrany motyw po odświeżeniu.
Sprawdzają też, czy po błędzie wysyłki formularz zachowuje wpisaną wiadomość.

### Polecenia dla osób pracujących nad kodem

- `npm test` sprawdza poszczególne elementy strony i logikę aplikacji.
- `npm run test:coverage` pokazuje, ile kodu sprawdzają testy, i wymaga pełnego pokrycia kodu objętego pomiarem. Raport pomija kod wygenerowany w `src/api/`.
- `npm run test:e2e` uruchamia testy przeglądarkowe i wymaga zainstalowanego Google Chrome. Playwright sam uruchamia Vite i podstawia przykładowe odpowiedzi backendu. Aby użyć działającego już serwera, ustaw `PLAYWRIGHT_BASE_URL`.
- `npm run lint` sprawdza reguły kodu, a `npm run build` sprawdza typy i przygotowuje pliki do publikacji.
- `npx prettier --check src tests README.md README.pl.md` sprawdza formatowanie kodu, testów i obu plików README.

## Licencja

Z kodu można korzystać na warunkach [licencji MIT](LICENSE).
