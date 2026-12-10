# SoulState: Ostatni Bastion

Minimalistyczna, turowa gra strategiczna typu city-builder rozgrywana na siatce **7×7**, osadzona w świecie zdominowanym przez autonomiczną, niekontrolowaną sztuczną inteligencję (**Dziką AI**).

Gracz wciela się w **Burmistrza** ostatniego wolnego miasta. Celem kampanii jest przetrwanie **30 dni (tur)** i ocalenie cywilizacji, balansując między fizycznym przetrwaniem mieszkańców a ochroną fundamentalnych praw człowieka - wolnej woli, prywatności, godności pracy oraz prawa do azylu.

---

## Główne mechaniki rozgrywki

* **Balans frakcji i Człowieczeństwa** - zarządzaj nastrojami dwóch zwalczających się grup: **Naturalistów** (anty-AI, rzemiosło, prywatność) oraz **Innowacyjnych** (pro-AI, automatyzacja, wydajność), utrzymując wskaźnik **Człowieczeństwa** na poziomie minimum **50%** do końca 30. dnia.
* **Technologia pod kontrolą etyki (sąsiedztwo 8 pól)** - budynki AI zapewniają wysoką produkcję zasobów bez udziału pracowników, ale obniżają Człowieczeństwo i generują **Sygnał AI**, który przyciąga ataki hakerskie z zewnątrz. Budowa **Rady Etyki i Nadzoru** neutralizuje kary pobliskich systemów AI i zmniejsza ich sygnał o połowę, a **Strefa Offline / Firewall** chroni sąsiednie pola przed infekcją.
* **Fale ocaleńców i sabotażyści** - co kilka dni pod bramami miasta pojawiają się uchodźcy z Dzikiej Strefy. Możesz otworzyć bramy (ryzykując infiltrację przez sabotażystę), przeprowadzić **skan predykcyjny AI** (wymaga budynku AI, kosztem Człowieczeństwa) lub zamknąć miasto.
* **Mieszkalnictwo i bezdomność** - brak wystarczającej liczby miejsc w **Domach Mieszkalnych** generuje bezdomność, co zwiększa zużycie zasobów i co turę obniża morale obu frakcji oraz Człowieczeństwo.
* **Kryzysy moralne** - co 4 dni (dni `4, 8, 12, 16, 20, 24, 28`) wybuchają spory dotyczące konkretnych praw człowieka, wymuszające jednoznaczne wybory polityczne i surowcowe.
* **Widok 2.5D / 2D i skróty klawiszowe** - możliwość przełączania perspektywy izometrycznej, szybki wybór budynków klawiszami `1–7`, przełączanie doku budowy (`B`) oraz panelu inspekcji i logów (`L`).
* **Automatyczny zapis** - stan rozgrywki jest na bieżąco serializowany w `localStorage` przeglądarki.

---

## Katalog budynków

| Budynek | Kategoria | Koszt | Pracownicy | Pojemność | Produkcja / tura | Kluczowe działanie |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Ratusz** | Regulacyjny | - | `0` | - | `+5` | Niezniszczalne centrum miasta, `+1% Człowieczeństwa` / turę |
| **Dom Mieszkalny** | Mieszkalny | `10` | `0` | `+5 os.` | `0` | Zwiększa pojemność mieszkalną miasta |
| **Farma Miejska** | Ludzki | `15` | `3` | - | `+12` | `+1% Naturaliści` |
| **Agora Praw Człowieka** | Ludzki | `25` | `2` | - | `+2` | `+3% Naturaliści`, `+2% Człowieczeństwo`, `-1% Innowacyjni`, szansa na resocjalizację sabotażystów |
| **Zautomatyzowana Szklarnia** | AI | `20` | `0` | - | `+28` | `-2% Naturaliści`, `+2% Innowacyjni`, `-2% Człowieczeństwo`, `+10% Sygnał AI` |
| **Rdzeń Obliczeniowy** | AI | `35` | `0` | - | `+45` | `-4% Naturaliści`, `+4% Innowacyjni`, `-3% Człowieczeństwo`, `+20% Sygnał AI` |
| **Rada Etyki i Nadzoru** | Regulacyjny | `30` | `2` | - | `0` | Zeruje kary sąsiednich budynków AI (8 pól wokół) i zmniejsza ich `Sygnał AI` o 50% |
| **Strefa Offline / Firewall** | Obronny | `20` | `1` | - | `-3` | Chroni sąsiednie pola przed infekcją, `+1% Naturaliści`, `-5% Sygnał AI` |

---

## Struktura repozytorium

* `soulstate-docs/` - dokumentacja projektowa gry:
  * `idea.md` - koncepcja gry (Game Design Document)
  * `rules.md` - szczegółowe reguły rozgrywki i balans
* `soulstate-web/` - aplikacja webowa (SPA):
  * `public/` - zasoby statyczne (ikony, favicon)
  * `src/components/` - komponenty UI (siatka 7×7, dok budowy, panele, modale wydarzeń)
  * `src/constants/` - definicje budynków, kryzysów moralnych i stałych balansu
  * `src/engine/` - deterministyczny silnik turowy i logika gry
  * `src/types/` - typy TypeScript stanu gry i wydarzeń

---

## Stack technologiczny

* **React 19** + **TypeScript**
* **Vite 8**
* **Tailwind CSS v4**
* **Lucide React** (ikony interfejsu)

---

## Uruchomienie lokalne

1. Przejdź do katalogu aplikacji webowej: `cd soulstate-web`
2. Zainstaluj zależności: `npm install`
3. Uruchom serwer deweloperski: `npm run dev`
4. Otwórz wyświetlony w terminalu adres (domyślnie `http://localhost:5173`) w przeglądarce.

### Dostępne skrypty (`soulstate-web`)

* `npm run dev` - uruchamia środowisko deweloperskie Vite z HMR
* `npm run build` - kompiluje TypeScript i buduje produkcyjną paczkę w katalogu `dist/`
* `npm run preview` - uruchamia lokalny podgląd zbudowanej wersji produkcyjnej
* `npm run lint` - sprawdza kod za pomocą ESLint

---

## Dokumentacja

* Pełna specyfikacja założeń oraz zasad znajduje się w katalogu [`soulstate-docs/`](./soulstate-docs/) (`idea.md` oraz `rules.md`).
