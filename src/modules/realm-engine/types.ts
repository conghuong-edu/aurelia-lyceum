import type { WeatherMode } from '@/i18n/AppProviders';

export type ArchitectureZone = 'lyceum' | 'alexandria' | 'atlantis';

export interface WorldCoords3D {
  x: number;
  y: number;
  z: number;
}

export interface MapCoords2D {
  x: number;
  y: number;
}

export interface RealmRecord {
  id: string;
  slug: string;
  mythos_title_vi: string;
  mythos_title_en: string;
  architecture_zone: string;
  world_coords_3d?: WorldCoords3D | null;
  map_coords_2d?: MapCoords2D | null;
  unlock_rule?: { min_mastery_score?: number } | null;
  sort_order?: number | null;
  is_demo_public: boolean;
}

export interface RealmProgressRecord {
  realmId: string;
  masteryScore: number;
  completedSteps: number[];
  isUnlocked: boolean;
}

export interface ComputedRealmState {
  realm: RealmRecord;
  zone: ArchitectureZone;
  coords3d: WorldCoords3D;
  coords2d: MapCoords2D;
  minMasteryScore: number;
  masteryScore: number;
  completedSteps: number[];
  isUnlocked: boolean;
  isMastered: boolean;
}

export interface WeatherPreset {
  mode: WeatherMode;
  skyHex: string;
  horizonHex: string;
  fogHex: string;
  fogDensity: number;
  sunHex: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  ambientHex: string;
  ambientIntensity: number;
  waterHex: string;
  particleHex: string;
  particleCount: number;
  particleDriftY: number;
}

export interface LoopQuestion {
  id: string;
  promptVi: string;
  promptEn: string;
  options: string[];
  correctIndex: number;
  hintVi: string;
  hintEn: string;
}

export interface SanctuaryCurriculumPack {
  zone: ArchitectureZone;
  lectureTitleVi: string;
  lectureTitleEn: string;
  lectureBulletsVi: string[];
  lectureBulletsEn: string[];
  diagnostic: LoopQuestion[];
  duel: LoopQuestion[];
  masteryTest: LoopQuestion[];
}
