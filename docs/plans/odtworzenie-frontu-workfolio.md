# Odtworzenie publicznego frontu Workfolio w React

Odtworzyć portfolio z `https://localhost` w React, TypeScript i React Bootstrap. Zakres obejmuje publiczne widoki, PL i EN, jasny i ciemny motyw oraz układ desktopowy i mobilny.

1. Przygotować szkielet, usunąć zasoby startera i zebrać zrzuty wzorca w obu motywach przy 1440 × 900 i 390 × 844. Podzielić kod na moduły content, portfolio, contact i call-to-action. Uruchamiać Vitest i Playwright od pierwszego etapu.
2. Podłączyć hooki i typy Orval, proxy Vite do lokalnego API, React Router oraz QueryClientProvider. Odtworzyć wspólny nagłówek, sticky menu, stopkę, przewijanie, przełączniki i zasoby wizualne. Poprawnie rozróżniać błędy HTTP i sieci.
3. Renderować strony i bloki z API oraz odtworzyć listy technologii, zadań i statystyki. Obsłużyć oba warianty obrazów, ładowanie, brak danych oraz 404.
4. Podłączyć dane kontaktowe i formularz. Sprawdzić walidację, potwierdzenie po 204, błędy pól po 422, limit 429 z Retry-After i awarię sieci. Odświeżać CTA co pięć sekund w aktywnej karcie.
5. Ustabilizować testy i porównać efekt ze wzorcem. Uruchomić kontrolę formatowania, ESLint, build, Vitest i Playwright. Sprawdzić odczyt z żywego API. Po etapie można zrobić commit.

Playwright używa zainstalowanego Google Chrome i kontrolowanych odpowiedzi API. Vitest sprawdza logikę w Node. React Testing Library wymagałaby środowiska DOM lub dodatku Vitest Browser Mode. Wdrożenie korzysta z istniejących zależności. Podczas serwowania buildu produkcyjnego trasy API trafiają do Symfony, a publiczne ścieżki React do dokumentu SPA.
