"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  ArrowLeft,
  Box as BoxIcon,
  Eye,
  Grid,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  createDocumentMesh,
  createEnemyRig,
  createItemMesh,
  createPlayerRig,
  createPropMesh,
  createWeaponMesh,
} from "@/lib/minigames/ps1-models";
import { loadPs1GltfCharacter, playGltfClip, type GltfCharacterInstance } from "@/lib/minigames/ps1-gltf";
import type { ItemCategory, PropPreset, WeaponId } from "@/types/minigame";

type CategoryTab = "glb" | "props" | "items";

interface GlbEntry {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  targetHeight: number;
  fallbackKind: "player" | "zombie";
}

const BUILTIN_GLBS: GlbEntry[] = [
  {
    id: "protagonist",
    label: "Protagonista",
    subtitle: "protagonist.glb · 1.72 m · weapon_socket",
    url: "/models/minigames/protagonist.glb",
    targetHeight: 1.72,
    fallbackKind: "player",
  },
  {
    id: "infected_walker",
    label: "Zumbi (Infected Walker)",
    subtitle: "infected_walker.glb · 1.72 m",
    url: "/models/minigames/infected_walker.glb",
    targetHeight: 1.72,
    fallbackKind: "zombie",
  },
  {
    id: "office_chair",
    label: "Prop GLB: Cadeira de Escritório",
    subtitle: "props/office_chair.glb · 0.92 m",
    url: "/models/minigames/props/office_chair.glb",
    targetHeight: 0.92,
    fallbackKind: "player",
  },
  {
    id: "dead_tree",
    label: "Prop GLB: Árvore Externa",
    subtitle: "props/dead_tree.glb · 3.4 m",
    url: "/models/minigames/props/dead_tree.glb",
    targetHeight: 3.4,
    fallbackKind: "player",
  },
  {
    id: "statue_bust",
    label: "Prop GLB: Estátua / Busto R.P.D.",
    subtitle: "props/statue_bust.glb · 1.9 m",
    url: "/models/minigames/props/statue_bust.glb",
    targetHeight: 1.9,
    fallbackKind: "player",
  },
  {
    id: "vending_machine_glb",
    label: "Prop GLB: Máquina de Refrigerante (Photo-Textured)",
    subtitle: "props/vending_machine.glb · 2.0 m · 128×128 RGB555",
    url: "/models/minigames/props/vending_machine.glb",
    targetHeight: 2.0,
    fallbackKind: "player",
  },
  {
    id: "crawler",
    label: "Inimigo: Crawler (Licker)",
    subtitle: "crawler.glb · 0.75 m · 5 clips",
    url: "/models/minigames/crawler.glb",
    targetHeight: 0.75,
    fallbackKind: "zombie",
  },
  {
    id: "desk_lamp",
    label: "Prop: Luminária de Banqueiro",
    subtitle: "props/desk_lamp.glb · 0.44 m · Lathe + cúpula curva",
    url: "/models/minigames/props/desk_lamp.glb",
    targetHeight: 0.44,
    fallbackKind: "player",
  },
  {
    id: "typewriter",
    label: "Prop: Máquina de Escrever (Save)",
    subtitle: "props/typewriter.glb · 0.28 m · Composta + rolo + papel",
    url: "/models/minigames/props/typewriter.glb",
    targetHeight: 0.28,
    fallbackKind: "player",
  },
  {
    id: "police_car",
    label: "Prop: Viatura Policial 90s",
    subtitle: "props/police_car.glb · 1.35 m · 312 tris · 256×256 RGB555 Bake",
    url: "/models/minigames/props/police_car.glb",
    targetHeight: 1.35,
    fallbackKind: "player",
  },
];

interface PropCatalogItem {
  preset: PropPreset;
  label: string;
  defaultSize: { w: number; h: number; d: number };
  defaultLabel?: string;
}

const PROP_CATALOG: PropCatalogItem[] = [
  { preset: "monitor_desk", label: "Mesa com Monitor CRT", defaultSize: { w: 2.0, h: 0.85, d: 1.0 }, defaultLabel: "警察局" },
  { preset: "desk", label: "Mesa de Escritório", defaultSize: { w: 1.8, h: 0.8, d: 0.9 } },
  { preset: "radio_table", label: "Mesa de Rádio", defaultSize: { w: 1.2, h: 0.8, d: 0.85 } },
  { preset: "cabinet", label: "Armário de Arquivos", defaultSize: { w: 1.1, h: 1.8, d: 0.75 } },
  { preset: "locker", label: "Armário Metálico (Locker)", defaultSize: { w: 0.9, h: 1.95, d: 0.65 } },
  { preset: "shelf", label: "Estante com Livros", defaultSize: { w: 1.6, h: 1.9, d: 0.55 } },
  { preset: "server_rack", label: "Rack de Servidor", defaultSize: { w: 0.9, h: 2.0, d: 0.85 } },
  { preset: "vending_machine", label: "Máquina de Refrigerante", defaultSize: { w: 1.1, h: 2.0, d: 0.85 } },
  { preset: "poster_board", label: "Mural de Cortiça", defaultSize: { w: 1.6, h: 1.1, d: 0.12 } },
  { preset: "crate", label: "Caixa / Caixote", defaultSize: { w: 0.9, h: 0.9, d: 0.9 } },
  { preset: "generator", label: "Gerador Industrial", defaultSize: { w: 1.4, h: 1.2, d: 0.9 } },
  { preset: "counter", label: "Balcão", defaultSize: { w: 2.2, h: 1.0, d: 0.75 } },
  { preset: "pillar", label: "Pilar Estrutural", defaultSize: { w: 0.6, h: 2.6, d: 0.6 } },
  { preset: "chair_fallen", label: "Cadeira Tombada", defaultSize: { w: 0.55, h: 0.85, d: 0.55 } },
];

type ItemInspectorEntry =
  | { id: string; kind: "weapon"; weaponId: WeaponId; label: string }
  | { id: string; kind: "item"; category: ItemCategory; label: string }
  | { id: string; kind: "doc"; isSecret: boolean; label: string };

const ITEM_CATALOG: ItemInspectorEntry[] = [
  { id: "w-knife", kind: "weapon", weaponId: "knife", label: "Arma: Faca Tática" },
  { id: "w-pistol", kind: "weapon", weaponId: "pistol", label: "Arma: Pistola 9mm" },
  { id: "w-shotgun", kind: "weapon", weaponId: "shotgun", label: "Arma: Escopeta" },
  { id: "i-key", kind: "item", category: "key", label: "Item: Chave" },
  { id: "i-ammo", kind: "item", category: "ammo", label: "Item: Munição Pistola" },
  { id: "i-shotgun", kind: "item", category: "shotgun_ammo", label: "Item: Cartuchos Escopeta" },
  { id: "i-heal", kind: "item", category: "heal", label: "Item: Erva / Cura" },
  { id: "i-battery", kind: "item", category: "battery", label: "Item: Bateria Lanterna" },
  { id: "i-weapon", kind: "item", category: "weapon", label: "Pickup: Arma" },
  { id: "i-upgrade", kind: "item", category: "upgrade", label: "Pickup: Upgrade" },
  { id: "i-quest", kind: "item", category: "quest", label: "Item: Objeto de Missão" },
  { id: "d-normal", kind: "doc", isSecret: false, label: "Documento / Bilhete" },
  { id: "d-secret", kind: "doc", isSecret: true, label: "Arquivo Secreto" },
];

interface ModelStats {
  triangles: number;
  meshes: number;
  materials: number;
  clips: string[];
  hasWeaponSocket: boolean;
  dimensions: { w: number; h: number; d: number };
}

function computeModelStats(obj: THREE.Object3D, clips: string[]): ModelStats {
  let triangles = 0;
  let meshes = 0;
  const matSet = new Set<THREE.Material>();
  let hasWeaponSocket = false;

  obj.traverse((child) => {
    const n = child.name.toLowerCase();
    if (n === "weapon_socket" || n === "weaponsocket" || n === "hand_r") {
      hasWeaponSocket = true;
    }
    if (child instanceof THREE.Mesh) {
      meshes++;
      const geo = child.geometry;
      if (geo) {
        if (geo.index) {
          triangles += Math.round(geo.index.count / 3);
        } else if (geo.attributes.position) {
          triangles += Math.round(geo.attributes.position.count / 3);
        }
      }
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m) matSet.add(m);
      }
    }
  });

  const box = new THREE.Box3().setFromObject(obj);
  const size = new THREE.Vector3();
  box.getSize(size);

  return {
    triangles,
    meshes,
    materials: matSet.size,
    clips,
    hasWeaponSocket,
    dimensions: {
      w: Number(size.x.toFixed(2)),
      h: Number(size.y.toFixed(2)),
      d: Number(size.z.toFixed(2)),
    },
  };
}

export function Ps1AssetInspector() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tab, setTab] = useState<CategoryTab>("glb");
  const [selectedGlbId, setSelectedGlbId] = useState<string>("protagonist");
  const [customGlb, setCustomGlb] = useState<{ name: string; url: string } | null>(null);
  const [showProceduralFallback, setShowProceduralFallback] = useState(false);

  const [selectedPropPreset, setSelectedPropPreset] = useState<PropPreset>("monitor_desk");
  const [propSize, setPropSize] = useState<{ w: number; h: number; d: number }>({ w: 2.0, h: 0.85, d: 1.0 });
  const [propLabel, setPropLabel] = useState<string>("警察局");

  const [selectedItemId, setSelectedItemId] = useState<string>("w-pistol");

  // Viewport options
  const [ps1Mode, setPs1Mode] = useState(true);
  const [wireframe, setWireframe] = useState(false);
  const [showBounds, setShowBounds] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [horrorLighting, setHorrorLighting] = useState(false);

  // Animation & weapon socket
  const [activeClip, setActiveClip] = useState<string>("idle");
  const [isPlaying, setIsPlaying] = useState(true);
  const [socketWeapon, setSocketWeapon] = useState<WeaponId | "none">("pistol");

  const [stats, setStats] = useState<ModelStats | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Three.js refs
  const threeRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    subjectGroup: THREE.Group;
    gridHelper: THREE.GridHelper;
    axesHelper: THREE.AxesHelper;
    ambientLight: THREE.AmbientLight;
    dirLight: THREE.DirectionalLight;
    rimLight: THREE.PointLight;
    boxHelper: THREE.Box3Helper | null;
    gltfInst: GltfCharacterInstance | null;
    customMixer: THREE.AnimationMixer | null;
    customActions: Record<string, THREE.AnimationAction>;
    activeCustomClip: string | null;
  } | null>(null);

  const stateRef = useRef({
    ps1Mode,
    wireframe,
    showBounds,
    showGrid,
    autoRotate,
    horrorLighting,
    isPlaying,
  });
  stateRef.current = {
    ps1Mode,
    wireframe,
    showBounds,
    showGrid,
    autoRotate,
    horrorLighting,
    isPlaying,
  };

  // Select prop preset updates default size & label
  const handleSelectProp = useCallback((item: PropCatalogItem) => {
    setSelectedPropPreset(item.preset);
    setPropSize({ ...item.defaultSize });
    setPropLabel(item.defaultLabel ?? "");
  }, []);

  // Load local .glb file
  const handleFileUpload = useCallback((file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomGlb((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return { name: file.name, url };
    });
    setTab("glb");
    setSelectedGlbId("custom");
    setShowProceduralFallback(false);
  }, []);

  // Initialize Three.js scene
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x0c1016, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0c1016, 0.045);

    const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.05, 60);
    camera.position.set(1.8, 1.6, 2.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.85, 0);
    controls.update();

    const ambientLight = new THREE.AmbientLight(0xd8e4f0, 0.75);
    const dirLight = new THREE.DirectionalLight(0xfff4e0, 1.35);
    dirLight.position.set(3, 5, 4);
    const rimLight = new THREE.PointLight(0x4080c0, 0.9, 12);
    rimLight.position.set(-2.5, 2.2, -2.5);
    scene.add(ambientLight, dirLight, rimLight);

    const gridHelper = new THREE.GridHelper(10, 20, 0x2a3a4a, 0x18222c);
    const axesHelper = new THREE.AxesHelper(0.6);
    axesHelper.position.y = 0.005;
    scene.add(gridHelper, axesHelper);

    const subjectGroup = new THREE.Group();
    scene.add(subjectGroup);

    threeRef.current = {
      renderer,
      scene,
      camera,
      controls,
      subjectGroup,
      gridHelper,
      axesHelper,
      ambientLight,
      dirLight,
      rimLight,
      boxHelper: null,
      gltfInst: null,
      customMixer: null,
      customActions: {},
      activeCustomClip: null,
    };

    const syncSize = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      if (stateRef.current.ps1Mode) {
        const aspect = w / h;
        const ps1H = 270;
        const ps1W = Math.max(320, Math.round(ps1H * aspect));
        renderer.setPixelRatio(1);
        renderer.setSize(ps1W, ps1H, false);
        camera.aspect = ps1W / ps1H;
      } else {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
      }
      camera.updateProjectionMatrix();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const t = threeRef.current;
      if (!t) return;

      t.controls.autoRotate = stateRef.current.autoRotate;
      t.controls.autoRotateSpeed = 2.0;
      t.controls.update();

      if (stateRef.current.isPlaying) {
        if (t.gltfInst?.mixer) t.gltfInst.mixer.update(dt);
        if (t.customMixer) t.customMixer.update(dt);
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      threeRef.current = null;
    };
  }, []);

  // Sync render mode (PS1 vs HD)
  useEffect(() => {
    const t = threeRef.current;
    const container = containerRef.current;
    if (!t || !container) return;
    const rect = container.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(200, Math.floor(rect.height));
    if (ps1Mode) {
      const aspect = w / h;
      const ps1H = 270;
      const ps1W = Math.max(320, Math.round(ps1H * aspect));
      t.renderer.setPixelRatio(1);
      t.renderer.setSize(ps1W, ps1H, false);
      t.camera.aspect = ps1W / ps1H;
      t.scene.fog = new THREE.FogExp2(0x0c1016, horrorLighting ? 0.095 : 0.04);
    } else {
      t.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      t.renderer.setSize(w, h, false);
      t.camera.aspect = w / h;
      t.scene.fog = horrorLighting ? new THREE.FogExp2(0x0c1016, 0.07) : null;
    }
    t.camera.updateProjectionMatrix();
  }, [ps1Mode, horrorLighting]);

  // Sync lighting, grid, wireframe, bounds
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    t.gridHelper.visible = showGrid;
    t.axesHelper.visible = showGrid;

    if (horrorLighting) {
      t.ambientLight.intensity = 0.25;
      t.ambientLight.color.setHex(0x608090);
      t.dirLight.intensity = 1.65;
      t.dirLight.color.setHex(0xfff0cc);
      t.rimLight.intensity = 0.65;
    } else {
      t.ambientLight.intensity = 0.78;
      t.ambientLight.color.setHex(0xd8e4f0);
      t.dirLight.intensity = 1.35;
      t.dirLight.color.setHex(0xfff4e0);
      t.rimLight.intensity = 0.9;
    }

    t.subjectGroup.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && "wireframe" in m) {
          (m as THREE.MeshStandardMaterial).wireframe = wireframe;
        }
      }
    });

    if (t.boxHelper) {
      t.scene.remove(t.boxHelper);
      t.boxHelper.dispose();
      t.boxHelper = null;
    }
    if (showBounds && t.subjectGroup.children.length > 0) {
      const box = new THREE.Box3().setFromObject(t.subjectGroup);
      t.boxHelper = new THREE.Box3Helper(box, 0x38e080);
      t.scene.add(t.boxHelper);
    }
  }, [showGrid, horrorLighting, wireframe, showBounds, stats]);

  // Load selected subject into subjectGroup
  useEffect(() => {
    const t = threeRef.current;
    if (!t) return;
    let cancelled = false;

    const clearSubject = () => {
      t.subjectGroup.clear();
      t.gltfInst = null;
      t.customMixer = null;
      t.customActions = {};
      t.activeCustomClip = null;
      setLoadError(null);
    };

    const frameObject = (obj: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(obj);
      const center = new THREE.Vector3();
      const size = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.5);
      t.controls.target.copy(center);
      t.camera.position.set(center.x + maxDim * 1.15, center.y + maxDim * 0.65, center.z + maxDim * 1.55);
      t.controls.update();
    };

    clearSubject();

    if (tab === "glb") {
      if (showProceduralFallback && selectedGlbId !== "custom") {
        const entry = BUILTIN_GLBS.find((g) => g.id === selectedGlbId) ?? BUILTIN_GLBS[0];
        const rig =
          entry.fallbackKind === "player"
            ? createPlayerRig()
            : createEnemyRig("infected_walker");
        t.subjectGroup.add(rig.root);
        frameObject(rig.root);
        setStats(computeModelStats(rig.root, []));
        return;
      }

      const isCustom = selectedGlbId === "custom" && customGlb;
      if (isCustom) {
        const loader = new GLTFLoader();
        loader
          .loadAsync(customGlb.url)
          .then((gltf: GLTF) => {
            if (cancelled) return;
            const sceneObj = gltf.scene;
            const box = new THREE.Box3().setFromObject(sceneObj);
            const size = new THREE.Vector3();
            box.getSize(size);
            if (size.y > 0.01) {
              const scale = 1.72 / size.y;
              sceneObj.scale.setScalar(scale);
              box.setFromObject(sceneObj);
              sceneObj.position.y -= box.min.y;
            }
            sceneObj.traverse((obj) => {
              if (obj instanceof THREE.Mesh) {
                const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                for (const m of mats) {
                  const std = m as THREE.MeshStandardMaterial;
                  if (std?.map) {
                    std.map.magFilter = THREE.NearestFilter;
                    std.map.minFilter = THREE.NearestFilter;
                    std.map.generateMipmaps = false;
                    std.map.needsUpdate = true;
                  }
                }
              }
            });
            t.subjectGroup.add(sceneObj);
            if (gltf.animations.length > 0) {
              const mixer = new THREE.AnimationMixer(sceneObj);
              t.customMixer = mixer;
              for (const clip of gltf.animations) {
                t.customActions[clip.name] = mixer.clipAction(clip);
              }
              const firstClip = gltf.animations[0].name;
              t.customActions[firstClip].play();
              t.activeCustomClip = firstClip;
              setActiveClip(firstClip);
            }
            frameObject(sceneObj);
            setStats(
              computeModelStats(
                sceneObj,
                gltf.animations.map((c) => c.name)
              )
            );
          })
          .catch((err) => {
            if (!cancelled) setLoadError(`Erro ao carregar GLB: ${String(err)}`);
          });
      } else {
        const entry = BUILTIN_GLBS.find((g) => g.id === selectedGlbId) ?? BUILTIN_GLBS[0];
        loadPs1GltfCharacter(`${entry.url}?v=${Date.now()}`, entry.targetHeight)
          .then((inst) => {
            if (cancelled) return;
            if (!inst) {
              setLoadError(`Não foi possível carregar ${entry.url}`);
              return;
            }
            t.gltfInst = inst;
            t.subjectGroup.add(inst.group);

            if (inst.weaponSocket && socketWeapon !== "none") {
              inst.weaponSocket.clear();
              inst.weaponSocket.add(createWeaponMesh(socketWeapon));
            }

            const clipNames = Object.keys(inst.actions);
            const initialClip = clipNames.includes(activeClip) ? activeClip : clipNames[0] ?? "idle";
            if (clipNames.length > 0) {
              playGltfClip(inst, initialClip);
              setActiveClip(initialClip);
            }

            frameObject(inst.group);
            setStats(computeModelStats(inst.group, clipNames));
          })
          .catch((err) => {
            if (!cancelled) setLoadError(`Erro ao carregar ${entry.url}: ${String(err)}`);
          });
      }
    } else if (tab === "props") {
      const mesh = createPropMesh({
        id: "inspector-prop",
        preset: selectedPropPreset,
        pos: { x: 0, y: 0, z: 0 },
        size: propSize,
        label: propLabel.trim() || undefined,
      });
      t.subjectGroup.add(mesh);
      frameObject(mesh);
      setStats(computeModelStats(mesh, []));
    } else {
      const item = ITEM_CATALOG.find((i) => i.id === selectedItemId) ?? ITEM_CATALOG[0];
      let mesh: THREE.Group;
      if (item.kind === "weapon") {
        mesh = createWeaponMesh(item.weaponId);
        mesh.position.y = 0.3;
      } else if (item.kind === "item") {
        mesh = createItemMesh(item.category);
        mesh.position.y = 0.25;
      } else {
        mesh = createDocumentMesh(item.isSecret);
        mesh.position.y = 0.1;
      }
      t.subjectGroup.add(mesh);
      frameObject(mesh);
      setStats(computeModelStats(mesh, []));
    }

    return () => {
      cancelled = true;
    };
  }, [tab, selectedGlbId, customGlb, showProceduralFallback, selectedPropPreset, propSize, propLabel, selectedItemId]);

  // Switch animation clip without reloading GLB
  useEffect(() => {
    const t = threeRef.current;
    if (!t || tab !== "glb") return;
    if (t.gltfInst) {
      playGltfClip(t.gltfInst, activeClip);
    } else if (t.customMixer && t.customActions[activeClip]) {
      if (t.activeCustomClip && t.customActions[t.activeCustomClip]) {
        t.customActions[t.activeCustomClip].fadeOut(0.12);
      }
      t.customActions[activeClip].reset().fadeIn(0.12).play();
      t.activeCustomClip = activeClip;
    }
  }, [activeClip, tab]);

  // Switch weapon on weapon_socket without reloading GLB
  useEffect(() => {
    const t = threeRef.current;
    if (!t || tab !== "glb" || !t.gltfInst?.weaponSocket) return;
    t.gltfInst.weaponSocket.clear();
    if (socketWeapon !== "none") {
      t.gltfInst.weaponSocket.add(createWeaponMesh(socketWeapon));
      // Auto-preview weapon-specific clip if available (e.g. aim_shotgun, idle_shotgun)
      const base = activeClip.split("_")[0] || "idle";
      const candidate = `${base}_${socketWeapon}`;
      if (t.gltfInst.actions[candidate]) {
        setActiveClip(candidate);
      } else if (t.gltfInst.actions[base]) {
        setActiveClip(base);
      }
    }
  }, [socketWeapon, tab]);

  const handleResetCamera = () => {
    const t = threeRef.current;
    if (!t) return;
    const box = new THREE.Box3().setFromObject(t.subjectGroup);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z, 0.5);
    t.controls.target.copy(center);
    t.camera.position.set(center.x + maxDim * 1.15, center.y + maxDim * 0.65, center.z + maxDim * 1.55);
    t.controls.update();
  };

  const activePropMeta = useMemo(
    () => PROP_CATALOG.find((p) => p.preset === selectedPropPreset),
    [selectedPropPreset]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/jogos"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-jade transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Voltar para /jogos
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Inspetor 3D · GLBs & Props PS1
          </h1>
          <p className="text-xs text-ink-muted">
            Inspecione modelos <code className="text-jade">.glb</code>, animações,{" "}
            <code className="text-jade">weapon_socket</code>, props compostos e itens no pipeline PS1.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-jade/60 transition-colors">
          <Upload className="h-3.5 w-3.5 text-jade" />
          <span>Carregar .glb local</span>
          <input
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      {/* Main Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* Left Sidebar */}
        <aside className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-4">
          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-canvas p-1 border border-border/60 text-xs font-medium">
            <button
              type="button"
              onClick={() => setTab("glb")}
              className={`rounded-md py-1.5 transition-colors ${
                tab === "glb" ? "bg-jade text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              GLBs
            </button>
            <button
              type="button"
              onClick={() => setTab("props")}
              className={`rounded-md py-1.5 transition-colors ${
                tab === "props" ? "bg-jade text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              Props ({PROP_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("items")}
              className={`rounded-md py-1.5 transition-colors ${
                tab === "items" ? "bg-jade text-white" : "text-ink-muted hover:text-ink"
              }`}
            >
              Itens
            </button>
          </div>

          {/* Tab Content */}
          {tab === "glb" && (
            <div className="flex flex-col gap-3">
              <div className="space-y-1.5">
                {BUILTIN_GLBS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setSelectedGlbId(g.id);
                      setShowProceduralFallback(false);
                    }}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      selectedGlbId === g.id
                        ? "border-jade bg-jade-soft/50 text-ink"
                        : "border-border bg-canvas text-ink-muted hover:border-jade/40"
                    }`}
                  >
                    <div className="text-sm font-semibold text-ink">{g.label}</div>
                    <div className="font-mono text-[11px] text-ink-muted">{g.subtitle}</div>
                  </button>
                ))}

                {customGlb && (
                  <button
                    type="button"
                    onClick={() => setSelectedGlbId("custom")}
                    className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                      selectedGlbId === "custom"
                        ? "border-jade bg-jade-soft/50 text-ink"
                        : "border-border bg-canvas text-ink-muted hover:border-jade/40"
                    }`}
                  >
                    <div className="text-sm font-semibold text-ink">Custom: {customGlb.name}</div>
                    <div className="font-mono text-[11px] text-ink-muted">Arquivo local</div>
                  </button>
                )}
              </div>

              {selectedGlbId !== "custom" && (
                <label className="flex items-center justify-between rounded-lg border border-border/70 bg-canvas px-3 py-2 text-xs text-ink-muted cursor-pointer">
                  <span>Comparar com fallback procedural</span>
                  <input
                    type="checkbox"
                    checked={showProceduralFallback}
                    onChange={(e) => setShowProceduralFallback(e.target.checked)}
                    className="accent-jade"
                  />
                </label>
              )}

              {/* Animation Clips */}
              {stats && stats.clips.length > 0 && (
                <div className="border-t border-border/60 pt-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      Animações ({stats.clips.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="inline-flex items-center gap-1 rounded border border-border px-2 py-0.5 text-[11px] text-ink hover:border-jade"
                    >
                      {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                      {isPlaying ? "Pausar" : "Tocar"}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stats.clips.map((clip) => (
                      <button
                        key={clip}
                        type="button"
                        onClick={() => setActiveClip(clip)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                          activeClip === clip
                            ? "border-jade bg-jade text-white"
                            : "border-border bg-canvas text-ink-muted hover:text-ink"
                        }`}
                      >
                        {clip}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Weapon Socket */}
              {stats?.hasWeaponSocket && (
                <div className="border-t border-border/60 pt-3">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-2">
                    Weapon Socket
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["none", "knife", "pistol", "shotgun"] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setSocketWeapon(w)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                          socketWeapon === w
                            ? "border-jade bg-jade-soft text-jade font-semibold"
                            : "border-border bg-canvas text-ink-muted hover:text-ink"
                        }`}
                      >
                        {w === "none" ? "Sem arma" : w}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "props" && (
            <div className="flex flex-col gap-3">
              <div className="max-h-64 space-y-1 overflow-y-auto pr-1">
                {PROP_CATALOG.map((item) => (
                  <button
                    key={item.preset}
                    type="button"
                    onClick={() => handleSelectProp(item)}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                      selectedPropPreset === item.preset
                        ? "border-jade bg-jade-soft/50 text-ink"
                        : "border-border bg-canvas text-ink-muted hover:border-jade/40"
                    }`}
                  >
                    <div className="text-xs font-semibold text-ink">{item.label}</div>
                    <div className="font-mono text-[10px] text-ink-muted">{item.preset}</div>
                  </button>
                ))}
              </div>

              {/* Prop Dimensions & Label */}
              <div className="border-t border-border/60 pt-3 space-y-2.5">
                <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  Parâmetros ({activePropMeta?.preset})
                </div>
                {(["w", "h", "d"] as const).map((axis) => (
                  <label key={axis} className="flex items-center gap-2 text-xs text-ink-muted">
                    <span className="w-6 font-mono uppercase">{axis}:</span>
                    <input
                      type="range"
                      min={0.1}
                      max={3.0}
                      step={0.05}
                      value={propSize[axis]}
                      onChange={(e) =>
                        setPropSize((s) => ({ ...s, [axis]: parseFloat(e.target.value) }))
                      }
                      className="flex-1 accent-jade"
                    />
                    <span className="w-10 text-right font-mono text-ink">
                      {propSize[axis].toFixed(2)}
                    </span>
                  </label>
                ))}

                <label className="block text-xs text-ink-muted">
                  <span className="font-mono text-[11px]">Placa / Label (opcional):</span>
                  <input
                    type="text"
                    value={propLabel}
                    onChange={(e) => setPropLabel(e.target.value)}
                    placeholder="Ex: 警察局 ou 出口"
                    className="mt-1 w-full rounded-md border border-border bg-canvas px-2.5 py-1.5 text-xs text-ink focus:border-jade focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {tab === "items" && (
            <div className="max-h-96 space-y-1 overflow-y-auto pr-1">
              {ITEM_CATALOG.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    selectedItemId === item.id
                      ? "border-jade bg-jade-soft/50 font-semibold text-ink"
                      : "border-border bg-canvas text-ink-muted hover:border-jade/40"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}

          {/* Telemetry */}
          {stats && (
            <div className="mt-auto border-t border-border/60 pt-3 font-mono text-[11px] text-ink-muted space-y-1">
              <div className="flex justify-between">
                <span>Triângulos:</span>
                <span className="text-ink font-semibold">{stats.triangles.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Meshes / Materiais:</span>
                <span className="text-ink">
                  {stats.meshes} / {stats.materials}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dimensões (L×A×P):</span>
                <span className="text-ink">
                  {stats.dimensions.w} × {stats.dimensions.h} × {stats.dimensions.d} m
                </span>
              </div>
            </div>
          )}
        </aside>

        {/* Right 3D Viewport */}
        <div className="flex flex-col gap-3">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPs1Mode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono transition-colors ${
                  ps1Mode
                    ? "border-jade bg-jade text-white"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {ps1Mode ? "Modo PS1 (270p)" : "Modo HD"}
              </button>

              <button
                type="button"
                onClick={() => setWireframe((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors ${
                  wireframe
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> Wireframe
              </button>

              <button
                type="button"
                onClick={() => setShowBounds((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors ${
                  showBounds
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <BoxIcon className="h-3.5 w-3.5" /> AABB
              </button>

              <button
                type="button"
                onClick={() => setShowGrid((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors ${
                  showGrid
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <Grid className="h-3.5 w-3.5" /> Grid
              </button>

              <button
                type="button"
                onClick={() => setHorrorLighting((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 transition-colors ${
                  horrorLighting
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" /> {horrorLighting ? "Luz Terror" : "Luz Estúdio"}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                className={`rounded-md border px-2.5 py-1 transition-colors ${
                  autoRotate
                    ? "border-jade bg-jade-soft text-jade"
                    : "border-border bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                Girar
              </button>
              <button
                type="button"
                onClick={handleResetCamera}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-canvas px-2.5 py-1 text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Resetar câmera
              </button>
            </div>
          </div>

          {/* Canvas Container */}
          <div
            ref={containerRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFileUpload(e.dataTransfer.files?.[0]);
            }}
            className="relative h-[560px] w-full overflow-hidden rounded-xl border border-border bg-[#0c1016]"
          >
            <canvas
              ref={canvasRef}
              className="h-full w-full block"
              style={{ imageRendering: ps1Mode ? "pixelated" : "auto" }}
            />

            {loadError && (
              <div className="absolute inset-x-4 top-4 rounded-lg border border-red-500/50 bg-red-950/80 px-3 py-2 text-xs text-red-200">
                {loadError}
              </div>
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/55 px-2.5 py-1 font-mono text-[10px] text-zinc-300">
              Arraste para girar · Scroll para zoom · Botão direito para mover · Solte um .glb aqui
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

