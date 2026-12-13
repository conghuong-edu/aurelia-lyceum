import * as THREE from 'three';
import type { MythosHeroProfile } from './heroes-lore';
import type { WorldCoords3D } from './types';

export interface CameraGlideState {
  active: boolean;
  targetPosition: THREE.Vector3;
  targetLookAt: THREE.Vector3;
  speed: number;
  epsilon: number;
}

export const OVERVIEW_CAMERA_POSE: { position: WorldCoords3D; lookAt: WorldCoords3D } = {
  position: { x: 0, y: 15, z: 26 },
  lookAt: { x: 0, y: 1.5, z: -4 },
};

export function createCameraGlide(
  position: WorldCoords3D,
  lookAt: WorldCoords3D,
  speed = 4.2
): CameraGlideState {
  return {
    active: true,
    targetPosition: new THREE.Vector3(position.x, position.y, position.z),
    targetLookAt: new THREE.Vector3(lookAt.x, lookAt.y, lookAt.z),
    speed,
    epsilon: 0.05,
  };
}

export function createHeroCameraGlide(hero: MythosHeroProfile): CameraGlideState {
  return createCameraGlide(hero.cameraFocusPos, hero.cameraLookAt, 4.5);
}

export function createOverviewCameraGlide(): CameraGlideState {
  return createCameraGlide(OVERVIEW_CAMERA_POSE.position, OVERVIEW_CAMERA_POSE.lookAt, 3.6);
}

export function stepCameraGlide(
  glide: CameraGlideState,
  cameraPosition: THREE.Vector3,
  controlsTarget: THREE.Vector3,
  deltaSec: number
): boolean {
  if (!glide.active) return false;

  const safeDelta = Math.max(0.001, Math.min(0.1, deltaSec));
  const alpha = 1 - Math.exp(-glide.speed * safeDelta);

  cameraPosition.lerp(glide.targetPosition, alpha);
  controlsTarget.lerp(glide.targetLookAt, alpha);

  const posDist = cameraPosition.distanceTo(glide.targetPosition);
  const lookDist = controlsTarget.distanceTo(glide.targetLookAt);

  if (posDist <= glide.epsilon && lookDist <= glide.epsilon) {
    cameraPosition.copy(glide.targetPosition);
    controlsTarget.copy(glide.targetLookAt);
    glide.active = false;
    return false;
  }

  return true;
}
