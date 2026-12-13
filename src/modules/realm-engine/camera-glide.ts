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

/**
 * Rule-of-Thirds offset: shifts camera lookAt slightly to the right of the hero
 * so the 3D hero is framed cleanly on the left 55% while the right drawer is open.
 */
export function createHeroCameraGlide(
  hero: MythosHeroProfile,
  currentWorldPos?: WorldCoords3D
): CameraGlideState {
  const basePos = currentWorldPos ?? hero.worldPos;
  const dx = hero.cameraFocusPos.x - hero.worldPos.x;
  const dy = hero.cameraFocusPos.y - hero.worldPos.y;
  const dz = hero.cameraFocusPos.z - hero.worldPos.z;

  const camPos = new THREE.Vector3(basePos.x + dx, basePos.y + dy, basePos.z + dz);
  const heroCenter = new THREE.Vector3(basePos.x, basePos.y + 1.5, basePos.z);

  const forward = new THREE.Vector3().subVectors(heroCenter, camPos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  // Shift lookAt to the right by 1.35 units -> hero appears cleanly on the left side
  const shiftedLookAt = heroCenter.clone().addScaledVector(right, 1.35);

  return createCameraGlide(
    { x: camPos.x, y: camPos.y, z: camPos.z },
    { x: shiftedLookAt.x, y: shiftedLookAt.y, z: shiftedLookAt.z },
    4.6
  );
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
