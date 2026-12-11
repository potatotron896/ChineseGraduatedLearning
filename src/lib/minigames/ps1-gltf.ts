import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkeleton } from "three/examples/jsm/utils/SkeletonUtils.js";

const loader = new GLTFLoader();
const gltfCache = new Map<string, Promise<GLTF | null>>();

function applyPs1NearestFilter(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat) continue;
      const m = mat as THREE.MeshStandardMaterial & { map?: THREE.Texture | null };
      if (m.map) {
        m.map.magFilter = THREE.NearestFilter;
        m.map.minFilter = THREE.NearestFilter;
        m.map.generateMipmaps = false;
        m.map.needsUpdate = true;
      }
    }
  });
}

function loadGltfCached(url: string): Promise<GLTF | null> {
  let promise = gltfCache.get(url);
  if (!promise) {
    promise = loader
      .loadAsync(url)
      .then((gltf) => {
        applyPs1NearestFilter(gltf.scene);
        return gltf;
      })
      .catch(() => null);
    gltfCache.set(url, promise);
  }
  return promise;
}

export interface GltfCharacterInstance {
  group: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  actions: Record<string, THREE.AnimationAction>;
  activeAction: string | null;
  weaponSocket: THREE.Object3D | null;
  hitMaterials: THREE.MeshLambertMaterial[];
}

/**
 * Loads an optional .glb character/enemy model, normalizes its height to `targetHeight`,
 * and binds standardized animation clips (`idle`, `walk`, `aim`, `stagger`, `death`).
 * Returns null if the asset does not exist or fails to load, allowing clean procedural fallback.
 */
export async function loadPs1GltfCharacter(
  url: string,
  targetHeight: number,
  tint?: number
): Promise<GltfCharacterInstance | null> {
  const gltf = await loadGltfCached(url);
  if (!gltf) return null;

  const cloned = cloneSkeleton(gltf.scene) as THREE.Group;
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  box.getSize(size);
  if (size.y > 0.01) {
    const scale = targetHeight / size.y;
    cloned.scale.setScalar(scale);
    box.setFromObject(cloned);
    cloned.position.y -= box.min.y;
  }

  const hitMaterials: THREE.MeshLambertMaterial[] = [];
  if (tint !== undefined) {
    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && "color" in m && (m as THREE.MeshLambertMaterial).color) {
          (m as THREE.MeshLambertMaterial).color.multiply(new THREE.Color(tint));
        }
      }
    });
  }

  let weaponSocket: THREE.Object3D | null = null;
  cloned.traverse((obj) => {
    const name = obj.name.toLowerCase();
    if (name === "weapon_socket" || name === "weaponsocket" || name === "hand_r") {
      weaponSocket = obj;
    }
  });

  let mixer: THREE.AnimationMixer | null = null;
  const actions: Record<string, THREE.AnimationAction> = {};
  if (gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(cloned);
    for (const clip of gltf.animations) {
      const key = clip.name.toLowerCase();
      actions[key] = mixer.clipAction(clip);
    }
  }

  return {
    group: cloned,
    mixer,
    actions,
    activeAction: null,
    weaponSocket,
    hitMaterials,
  };
}

/**
 * Loads an optional .glb weapon/prop model and normalizes its longest dimension to `targetLength`.
 */
export async function loadPs1GltfAsset(url: string, targetLength: number): Promise<THREE.Group | null> {
  const gltf = await loadGltfCached(url);
  if (!gltf) return null;

  const cloned = gltf.scene.clone(true);
  const box = new THREE.Box3().setFromObject(cloned);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z);
  if (maxDim > 0.001) {
    cloned.scale.setScalar(targetLength / maxDim);
  }
  return cloned;
}

export function playGltfClip(inst: GltfCharacterInstance, name: string, fallbackName?: string): void {
  if (!inst.mixer) return;
  const primary = name.toLowerCase();
  const key = inst.actions[primary] ? primary : fallbackName?.toLowerCase() ?? primary;
  if (inst.activeAction === key) return;
  const next = inst.actions[key];
  if (!next) return;
  if (inst.activeAction && inst.actions[inst.activeAction]) {
    inst.actions[inst.activeAction].fadeOut(0.12);
  }
  next.reset().fadeIn(0.12).play();
  if (key === "death") {
    next.setLoop(THREE.LoopOnce, 1);
    next.clampWhenFinished = true;
  }
  inst.activeAction = key;
}

