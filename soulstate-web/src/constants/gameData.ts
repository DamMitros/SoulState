import type { BuildingDefinition, BuildingId, MoralCrisis } from '../types/game'

export const GRID_SIZE = 7
export const FINAL_DAY = 30
export const SAVE_KEY = 'soulstate_save_v1'
export const MAX_LOG_ENTRIES = 80
export const HOMELESS_EXTRA_RESOURCE_PER_PERSON = 1
export const HOMELESS_PENALTY_GROUP_SIZE = 5
export const HOMELESS_STAT_PENALTY_PER_GROUP = 1

export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  townHall: {
    id: 'townHall',
    name: 'Ratusz',
    category: 'regulatory',
    cost: 0,
    workers: 0,
    resources: 5,
    naturalists: 0,
    innovators: 0,
    humanity: 1,
    aiSignal: 0,
    populationCapacity: 0,
    description: 'Serce wolnego miasta. Nie można go zburzyć.',
  },
  residentialHouse: {
    id: 'residentialHouse',
    name: 'Dom Mieszkalny',
    category: 'residential',
    cost: 10,
    workers: 0,
    resources: 0,
    naturalists: 0,
    innovators: 0,
    humanity: 0,
    aiSignal: 0,
    populationCapacity: 5,
    description: 'Zapewnia dach nad głową dla maksymalnie 5 mieszkańców.',
  },
  urbanFarm: {
    id: 'urbanFarm',
    name: 'Farma Miejska',
    category: 'human',
    cost: 15,
    workers: 3,
    resources: 12,
    naturalists: 1,
    innovators: 0,
    humanity: 0,
    aiSignal: 0,
    populationCapacity: 0,
    description: 'Lokalna żywność i praca, bez algorytmów.',
  },
  humanRightsAgora: {
    id: 'humanRightsAgora',
    name: 'Agora Praw Człowieka',
    category: 'human',
    cost: 25,
    workers: 2,
    resources: 2,
    naturalists: 3,
    innovators: -1,
    humanity: 2,
    aiSignal: 0,
    populationCapacity: 0,
    description: 'Wspiera prawa obywatelskie i resocjalizuje sabotażystów.',
  },
  automatedGreenhouse: {
    id: 'automatedGreenhouse',
    name: 'Zautomatyzowana Szklarnia',
    category: 'ai',
    cost: 20,
    workers: 0,
    resources: 28,
    naturalists: -2,
    innovators: 2,
    humanity: -2,
    aiSignal: 10,
    populationCapacity: 0,
    description: 'Wysoka wydajność, ale zwiększa sygnał AI.',
  },
  computeCore: {
    id: 'computeCore',
    name: 'Rdzeń Obliczeniowy',
    category: 'ai',
    cost: 35,
    workers: 0,
    resources: 45,
    naturalists: -4,
    innovators: 4,
    humanity: -3,
    aiSignal: 20,
    populationCapacity: 0,
    description: 'Potężna infrastruktura obliczeniowa i wyraźny sygnał AI.',
  },
  ethicsCouncil: {
    id: 'ethicsCouncil',
    name: 'Rada Etyki i Nadzoru',
    category: 'regulatory',
    cost: 30,
    workers: 2,
    resources: 0,
    naturalists: 0,
    innovators: 0,
    humanity: 0,
    aiSignal: 0,
    populationCapacity: 0,
    description: 'Reguluje sąsiednie budynki AI i ogranicza ich sygnał o połowę.',
  },
  offlineZone: {
    id: 'offlineZone',
    name: 'Strefa Offline / Firewall',
    category: 'defense',
    cost: 20,
    workers: 1,
    resources: -3,
    naturalists: 1,
    innovators: 0,
    humanity: 0,
    aiSignal: -5,
    populationCapacity: 0,
    description: 'Chroni sąsiednie pola przed infekcją i obniża sygnał AI.',
  },
}

export const BUILDABLE_BUILDINGS: Record<Exclude<BuildingId, 'townHall'>, BuildingDefinition> = {
  residentialHouse: BUILDINGS.residentialHouse,
  urbanFarm: BUILDINGS.urbanFarm,
  humanRightsAgora: BUILDINGS.humanRightsAgora,
  automatedGreenhouse: BUILDINGS.automatedGreenhouse,
  computeCore: BUILDINGS.computeCore,
  ethicsCouncil: BUILDINGS.ethicsCouncil,
  offlineZone: BUILDINGS.offlineZone,
}

export const WAVE_DAYS = [4, 7, 11, 14, 18, 21, 25, 28]

export const MORAL_CRISIS_DAYS = [4, 8, 12, 16, 20, 24, 28]

export const MORAL_CRISES: MoralCrisis[] = [
  {
    id: 'privacy',
    title: 'Prywatność pod lupą',
    story: 'Rada proponuje monitoring biometryczny w schroniskach. Mógłby wykryć zagrożenia, ale odebrałby mieszkańcom ostatnią bezpieczną przestrzeń.',
    right: 'Prawo do prywatności',
    choices: [
      {
        label: 'Odrzuć stały nadzór',
        description: 'Zachowaj prywatność, choć służby będą działać wolniej.',
        effects: { humanity: 5, naturalists: 4, resources: -5 },
      },
      {
        label: 'Wprowadź monitoring',
        description: 'Zwiększ bezpieczeństwo kosztem prywatności.',
        effects: { humanity: -8, naturalists: -5, innovators: 3, resources: 8 },
      },
    ],
  },
  {
    id: 'presumption',
    title: 'Wyrok algorytmu',
    story: 'System przewiduje, że kilku mieszkańców popełni sabotaż. Nie przedstawiono dowodów, a prognoza może okazać się błędna.',
    right: 'Domniemanie niewinności',
    choices: [
      {
        label: 'Wymagaj dowodów',
        description: 'Nie karz ludzi za przewidywania.',
        effects: { humanity: 5, naturalists: 3, resources: -6 },
      },
      {
        label: 'Zatrzymaj podejrzanych',
        description: 'Prewencyjnie odizoluj ich na czas kryzysu.',
        effects: { humanity: -7, naturalists: -4, innovators: 3, resources: 5 },
      },
    ],
  },
  {
    id: 'work',
    title: 'Praca czy automatyzacja',
    story: 'Nowe automaty mogłyby przejąć część obowiązków. Robotnicy obawiają się utraty sensu pracy i wpływu na własną przyszłość.',
    right: 'Godność i prawo do pracy',
    choices: [
      {
        label: 'Zachowaj ludzkie miejsca pracy',
        description: 'Daj mieszkańcom pierwszeństwo, mimo mniejszej wydajności.',
        effects: { humanity: 5, naturalists: 3, resources: -8 },
      },
      {
        label: 'Oddaj zadania automatom',
        description: 'Zwiększ wydajność miasta, ograniczając rolę pracowników.',
        effects: { humanity: -6, naturalists: -3, innovators: 4, resources: 10 },
      },
    ],
  },
  {
    id: 'asylum',
    title: 'Granica schronienia',
    story: 'Przepełnione schronisko nie ma już łóżek. Część mieszkańców chce zamknąć drzwi, inni przypominają, że każdy ma prawo szukać azylu.',
    right: 'Prawo do azylu',
    choices: [
      {
        label: 'Otwórz miejskie hale',
        description: 'Zapewnij tymczasowe schronienie wszystkim.',
        effects: { humanity: 6, naturalists: 4, resources: -12 },
      },
      {
        label: 'Ogranicz przyjęcia',
        description: 'Zostaw miejsce dla obecnych mieszkańców.',
        effects: { humanity: -8, naturalists: -5, resources: 6 },
      },
    ],
  },
  {
    id: 'speech',
    title: 'Głos sprzeciwu',
    story: 'Protestujący blokują centrum dystrybucji. Władze mogą ich rozproszyć albo dopuścić do głosu, ryzykując opóźnienie dostaw.',
    right: 'Wolność słowa i zgromadzeń',
    choices: [
      {
        label: 'Zorganizuj otwarte wysłuchanie',
        description: 'Pozwól obywatelom wyrazić sprzeciw.',
        effects: { humanity: 5, naturalists: 4, resources: -7 },
      },
      {
        label: 'Rozprosz protest siłą',
        description: 'Przywróć dostawy natychmiast.',
        effects: { humanity: -9, naturalists: -6, innovators: 2, resources: 5 },
      },
    ],
  },
  {
    id: 'medicine',
    title: 'Priorytet leczenia',
    story: 'System medyczny sugeruje przydzielić leki według prognozowanej „użyteczności” mieszkańców. Lekarze ostrzegają przed dyskryminacją.',
    right: 'Równość w dostępie do opieki',
    choices: [
      {
        label: 'Lecz według potrzeb',
        description: 'Zachowaj równy dostęp do pomocy.',
        effects: { humanity: 5, naturalists: 2, resources: -10 },
      },
      {
        label: 'Zastosuj ranking AI',
        description: 'Przydziel zasoby według prognoz algorytmu.',
        effects: { humanity: -8, naturalists: -4, innovators: 3, resources: 7 },
      },
    ],
  },
  {
    id: 'identity',
    title: 'Tożsamość w rejestrze',
    story: 'Proponuje się obowiązkowy cyfrowy identyfikator, by sprawniej rozdzielać racje. Bez niego część osób może zostać pominięta.',
    right: 'Prawo do tożsamości i autonomii',
    choices: [
      {
        label: 'Użyj dobrowolnych kart',
        description: 'Chroń wybór mieszkańców, zaakceptuj wolniejszą dystrybucję.',
        effects: { humanity: 5, naturalists: 3, resources: -6 },
      },
      {
        label: 'Wprowadź obowiązkowy rejestr',
        description: 'Usprawnij dostawy, wymagając pełnej identyfikacji.',
        effects: { humanity: -7, naturalists: -5, innovators: 3, resources: 8 },
      },
    ],
  },
]
