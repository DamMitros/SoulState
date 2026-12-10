export type BuildingId =
  | 'townHall'
  | 'residentialHouse'
  | 'urbanFarm'
  | 'humanRightsAgora'
  | 'automatedGreenhouse'
  | 'computeCore'
  | 'ethicsCouncil'
  | 'offlineZone'

export type BuildingCategory = 'human' | 'ai' | 'regulatory' | 'defense' | 'residential'

export interface BuildingDefinition {
  id: BuildingId
  name: string
  category: BuildingCategory
  cost: number
  workers: number
  resources: number
  naturalists: number
  innovators: number
  humanity: number
  aiSignal: number
  populationCapacity: number
  description: string
}

export interface CityCell {
  x: number
  y: number
  buildingId: BuildingId | null
  infected: boolean
  purchaseCost?: number
}

export interface CityStats {
  population: number
  resources: number
  humanity: number
  naturalists: number
  innovators: number
  aiSignal: number
  hiddenSaboteurs: number
}

export interface WaveEvent {
  id: string
  kind: 'wave'
  count: number
}

export interface CrisisEvent {
  id: string
  kind: 'crisis'
  crisisId: string
}

export type PendingEvent = WaveEvent | CrisisEvent
export type GameStatus = 'won' | 'lost' | null

export interface GameState extends CityStats {
  day: number
  grid: CityCell[]
  pendingEvents: PendingEvent[]
  logs: string[]
  randomSeed: number
  status: GameStatus
  endReason: string | null
  housingInitialized?: boolean
}

export interface CrisisChoice {
  label: string
  description: string
  effects: Partial<Pick<CityStats, 'resources' | 'humanity' | 'naturalists' | 'innovators'>>
}

export interface MoralCrisis {
  id: string
  title: string
  story: string
  right: string
  choices: [CrisisChoice, CrisisChoice]
}

export type RefugeeDecision = 'accept' | 'scan' | 'close'
