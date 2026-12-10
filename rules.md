# Reguły Rozgrywki: Soulstate

## 1. Cel gry i warunki zwycięstwa
Rozgrywka trwa **30 dni (tur)**. Wygrywasz, jeśli na koniec 30. dnia spełnisz jednocześnie wszystkie 4 warunki:
1. **Populacja** wynosi co najmniej `1` osobę.
2. **Zasoby (Żywność i Energia)** są większe niż `0`.
3. **Zadowolenie obu frakcji** (Naturalistów oraz Innowacyjnych) jest większe niż `0%`.
4. **Wskaźnik Człowieczeństwa** wynosi co najmniej **`50%`**. *(Przetrwanie z wynikiem poniżej 50% oznacza porażkę — miasto ocalało fizycznie, ale mieszkańcy utracili wolną wolę i prawa człowieka).*

## 2. Warunki natychmiastowej porażki
Gra kończy się natychmiastową przegraną w dowolnej turze, gdy wystąpi jeden z poniższych stanów:
* **Upadek cywilizacji:** `Zasoby <= 0` lub `Populacja <= 0`.
* **Zimna maszyna (utrata człowieczeństwa):** `Człowieczeństwo <= 0%`.
* **Wojna domowa:** Zadowolenie `Naturalistów <= 0%` lub `Innowacyjnych <= 0%`.
* **Przejęcie przez Dziką AI:** Ponad **50% postawionych budynków** w mieście jest jednocześnie zainfekowanych przez Dziką AI.

---

## 3. Stan początkowy (Dzień 1)
* **Plansza:** Siatka `7x7` (49 pól). Na centralnym polu `[3,3]` stoi niezniszczalny **Ratusz** (`+5 Zasobów` i `+1% Człowieczeństwa` co turę). Cztery darmowe, rozbieralne **Domy Mieszkalne** otaczają go od północy, wschodu, południa i zachodu.
* **Populacja:** `20` mieszkańców i `20` miejsc mieszkalnych. Każdy z czterech domów mieści `5` osób.
* **Zasoby:** `60` jednostek.
* **Człowieczeństwo:** `70%`.
* **Zadowolenie Naturalistów:** `60%`.
* **Zadowolenie Innowacyjnych:** `60%`.
* **Sygnał AI (ryzyko ataku z zewnątrz):** `0%`.

---

## 4. Przebieg pojedynczej tury (Dnia)
Każda tura składa się z dwóch następujących po sobie faz:

### Faza I: Decyzje Burmistrza (Akcje gracza)
1. **Decyzja w sprawie Fali Ocaleńców** *(jeśli pod bramą pojawiła się grupa uchodźców)*:
   * **Przyjmij wszystkich:** `Populacja +4 do +6`, `Człowieczeństwo +6%`, `Naturaliści +5%`. Istnieje `35%` szans, że w grupie ukrywa się **Sabotażysta**.
   * **Skan predykcyjny AI** *(wymaga posiadania w mieście co najmniej 1 budynku AI)*: Wpuszcza tylko część osób (`Populacja +2 do +3`), zapewnia `100%` ochrony przed sabotażem, ale powoduje: `Człowieczeństwo -8%`, `Naturaliści -7%`, `Innowacyjni +4%`.
   * **Zamknij bramy:** `0` nowych osób, brak ryzyka sabotażu, ale powoduje: `Człowieczeństwo -12%`, `Naturaliści -10%`.
2. **Zarządzanie zabudową miasta** *(do wyczerpania dostępnych Zasobów)*:
   * **Budowa:** Kliknięcie pustego pola na siatce stawia wybrany budynek z panelu budowy.
   * **Oczyszczanie:** Kliknięcie zainfekowanego budynku pozwala wydać **`15 Zasobów`**, aby usunąć infekcję Dzikiej AI i przywrócić jego działanie.
   * **Rozbiórka:** Kliknięcie własnego budynku (poza Ratuszem) pozwala go usunąć i odzyskać `50%` faktycznie zapłaconego kosztu. Darmowe domy początkowe nie dają zwrotu. Mieszkańcy nie znikają po rozbiórce domu — nadwyżka ponad pojemność staje się bezdomna.

### Faza II: Koniec Dnia (Przeliczenie po kliknięciu „Następny Dzień”)
1. **Produkcja i konsumpcja:**
   * Naliczana jest produkcja zasobów ze wszystkich aktywnych (niezainfekowanych) budynków.
   * Budynki ludzkie wymagają odpowiedniej liczby mieszkańców do obsługi; jeśli łączne zapotrzebowanie przekracza dostępną Populację, ich produkcja spada o `50%`.
   * Odejmuje się koszt utrzymania ludności: **`1 Zasób` na każdego mieszkańca**.
   * Każdy bezdomny mieszkaniec zużywa dodatkowo **`1 Zasób` na turę**. Za każde rozpoczęte `5` osób bezdomnych Człowieczeństwo oraz zadowolenie Naturalistów i Innowacyjnych spadają o `1 p.p.` na turę.
2. **Aktualizacja frakcji i Człowieczeństwa:**
   * Do statystyk doliczane są modyfikatory z wszystkich postawionych budynków.
   * **Reguła sąsiedztwa:** Każdy budynek AI znajdujący się w bezpośrednim sąsiedztwie (`8 pól wokół`) **Rady Etyki i Nadzoru** ma zredukowane kary do `Człowieczeństwa` i `Naturalistów` do `0`, a jego wkład w `Sygnał AI` spada o `50%`.
3. **Aktywność Sabotażystów i Resocjalizacja:**
   * Każdy ukryty sabotażysta w mieście ma `30%` szans na turę na przeprowadzenie ataku (utrata `25 Zasobów` lub infekcja losowego budynku), po czym zostaje zdemaskowany.
   * Jeśli w mieście działa co najmniej jedna **Agora Praw Człowieka**, istnieje `40%` szans na turę, że ukryty sabotażysta zrezygnuje z ataku pod wpływem integracji społecznej (`+3% Człowieczeństwa`).
4. **Atak Dzikiej AI z zewnątrz:**
   * Procentowa szansa na atak hakerski wynosi tyle, ile aktualny wskaźnik **`Sygnału AI %`**.
   * W przypadku udanego ataku losowy budynek AI zostaje zainfekowany (przestaje produkować zasoby i generuje stratę `-5 Zasobów` co turę).
5. **Kryzys Moralny (co 4 dni):**
   * W dniach `4, 8, 12, 16, 20, 24, 28` pojawia się obowiązkowe okno wyboru dotyczące fundamentalnych praw człowieka, natychmiast modyfikujące parametry miasta.

---

## 5. Katalog Budynków

| Nazwa budynku | Kategoria | Koszt | Wymagana Populacja | Pojemność mieszkalna | Produkcja (Zasoby/tura) | Efekty i modyfikatory na turę |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Dom Mieszkalny** | Mieszkalny | `10` | `0 os.` | `+5 osób` | `0` | Nie wymaga pracowników; rozbudowuje pojemność mieszkalną |
| **Farma Miejska** | Ludzki | `15` | `3 os.` | `—` | `+12` | `+1% Naturaliści` |
| **Agora Praw Człowieka** | Ludzki | `25` | `2 os.` | `—` | `+2` | `+3% Naturaliści`, `+2% Człowieczeństwo`, `-1% Innowacyjni`, szansa na resocjalizację sabotażystów |
| **Zautomatyzowana Szklarnia** | AI | `20` | `0 os.` | `—` | `+28` | `-2% Naturaliści`, `+2% Innowacyjni`, `-2% Człowieczeństwo`, `+10% Sygnał AI` |
| **Rdzeń Obliczeniowy** | AI | `35` | `0 os.` | `—` | `+45` | `-4% Naturaliści`, `+4% Innowacyjni`, `-3% Człowieczeństwo`, `+20% Sygnał AI` |
| **Rada Etyki i Nadzoru** | Regulacyjny | `30` | `2 os.` | `—` | `0` | Neutralizuje kary do `Człowieczeństwa` i `Naturalistów` z sąsiednich budynków AI (`8 pól wokół`) oraz zmniejsza ich `Sygnał AI` o połowę |
| **Strefa Offline / Firewall** | Obronny | `20` | `1 os.` | `—` | `-3` | Blokuje rozprzestrzenianie się infekcji na sąsiednie pola, `+1% Naturaliści`, `-5% Sygnał AI` |