# Soulstate
**Koncepcja gry i założenia projektowe (Game Design Document)**

## 1. Opis ogólny
**Soulstate** to minimalistyczny, turowy city-builder rozgrywany na siatce `7x7`, osadzony w świecie zdominowanym przez niekontrolowaną, autonomiczną sztuczną inteligencję (**Dziką AI**). 

Gracz wciela się w Burmistrza (Mayora) ostatniego wolnego miasta. Celem jest przetrwanie **30 dni (tur)** i ocalenie cywilizacji, balansując między fizycznym przetrwaniem mieszkańców a ochroną **fundamentalnych praw człowieka** — wolnej woli, prywatności, godności pracy oraz prawa do azylu.

## 2. Główne filary rozgrywki

### A. Balans dwóch frakcji i Człowieczeństwa
Społeczeństwo miasta jest podzielone na dwie grupy o sprzecznych wizjach przetrwania, których nastroje gracz musi utrzymywać powyżej zera:
* **Naturaliści (Anty-AI):** Obrońcy tradycyjnych wartości, rzemiosła, prywatności i autonomii jednostki. Sprzeciwiają się automatyzacji i nadzorowi algorytmicznemu.
* **Innowacyjni (Pro-AI):** Naukowcy i inżynierowie przekonani, że bez zaawansowanej automatyzacji miasto nie zdoła wykarmić obywateli ani obronić się przed zagrożeniami z zewnątrz.
* **Wskaźnik Człowieczeństwa (`0–100%`):** Kluczowy parametr określający, czy mieszkańcy wciąż są wolnymi ludźmi, czy stali się bezwolnymi trybikami w algorytmicznej maszynie.

### B. Technologia pod kontrolą etyki (Mechanika sąsiedztwa)
Gracz nie jest w stanie wygrać, stawiając wyłącznie budynki ludzkie (zbyt mała wydajność w obliczu rosnącej populacji) ani wyłącznie budynki AI (utrata Człowieczeństwa, bunt Naturalistów oraz wysoka podatność na ataki hakerskie Dzikiej AI z zewnątrz). Kluczem do sukcesu jest budowanie **Rad Etyki i Nadzoru**, które regulują sąsiednie systemy AI, neutralizując ich negatywny wpływ na społeczeństwo.

### C. Fale Ocaleńców i Sabotażyści
Co kilka tur pod bramami miasta pojawiają się uchodźcy z Dzikiej Strefy. Gracz staje przed bezpośrednim dylematem z zakresu praw człowieka:
* **Otworzyć bramy (Prawo do azylu):** Przyjąć wszystkich bez dyskryminacji, zyskując ręce do pracy i poparcie społeczne, ale ryzykując, że wraz z uchodźcami do miasta przeniknie ukryty sabotażysta.
* **Użyć predykcyjnego skanu AI (Profilowanie):** Zapewnić 100% bezpieczeństwa poprzez algorytmiczną selekcję, skazując jednak niewinnych, odrzuconych ludzi na śmierć poza murami i obniżając wskaźnik Człowieczeństwa.
* **Zamknąć bramy (Izolacjonizm):** Odmówić pomocy, chroniąc zasoby kosztem moralnego upadku miasta.

### D. Mieszkalnictwo i bezdomność
* Gra rozpoczyna się z czterema darmowymi, rozbieralnymi Domami Mieszkalnymi ustawionymi wokół Ratusza. Każdy zapewnia miejsce dla `5` osób, co daje początkową pojemność `20` mieszkańców.
* Kolejny Dom Mieszkalny kosztuje `10` zasobów, nie wymaga pracowników i zwiększa pojemność o `5` osób. Pozostałe budynki nie zapewniają miejsc mieszkalnych.
* Rozbiórka nie usuwa mieszkańców. Jeśli liczba mieszkańców przekracza pojemność domów, nadwyżka staje się bezdomna. Każda osoba bezdomna zużywa dodatkowo `1` zasób na turę.
* Za każde rozpoczęte `5` osób bezdomnych Człowieczeństwo oraz zadowolenie obu frakcji spadają o `1` punkt procentowy na turę. Rozbiórka zwraca połowę faktycznie zapłaconego kosztu; darmowe domy początkowe nie dają zwrotu.

### E. Kryzysy Moralne (Eventy)
W regularnych odstępach czasu w mieście wybuchają spory dotyczące konkretnych praw człowieka (m.in. prawo do prywatności vs. inwigilacja biometryczna, domniemanie niewinności vs. predykcyjna sprawiedliwość, prawo do pracy i twórczości). Każda decyzja niesie wymierne konsekwencje polityczne i surowcowe.

## 3. Architektura techniczna i deployment
* **Model aplikacji:** Lekka aplikacja typu Single Page Application (SPA) działająca w 100% po stronie klienta (frontend-only), bez konieczności utrzymywania serwera czy bazy danych.
* **Stack technologiczny:** React + TypeScript + Vite + Tailwind CSS.
* **Zapis stanu gry:** Automatyczna serializacja stanu rozgrywki w przeglądarce za pomocą `localStorage` (z opcją natychmiastowego resetu i rozpoczęcia nowej gry).
* **Wdrożenie (Deployment):** Hosting statyczny (np. Vercel, Netlify lub GitHub Pages) zapewniający natychmiastowy dostęp przez przeglądarkę.

## 4. Transparentność wykorzystania AI (AI Disclosure)
Projekt zawiera wbudowany w interfejs moduł **„Raport Transparentności AI”**, w którym jawnie udokumentowano podział pracy między twórcą gry (architektura, logika silnika turowego, mechanika rozgrywki, kodowanie, wdrożenie) a narzędziami sztucznej inteligencji (wsparcie koncepcyjne przy tworzeniu scenariuszy kryzysów moralnych oraz konsultacja balansu liczbowego).