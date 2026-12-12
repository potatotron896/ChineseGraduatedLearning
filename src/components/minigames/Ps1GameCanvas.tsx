"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import * as THREE from "three";
import {
  BookOpen,
  Crosshair,
  Eye,
  Flashlight,
  Map as MapIcon,
  Maximize2,
  Pause,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ARCHETYPE_DEFAULTS,
  HEAL_AMOUNT,
  WEAPON_SPECS,
  type DialogueDef,
  type DocumentDef,
  type EnemyDef,
  type GamePhase,
  type GameSaveState,
  type GameTextToken,
  type MinigameEpisode,
  type MinigameRank,
  type PuzzleDef,
  type RoomDef,
  type RoomProp,
  type RoomSign,
  type UpgradeKind,
  type WeaponId,
} from "@/types/minigame";
import { getLanguageAdapter } from "@/lib/minigames/language-adapter";
import { getDoorTexture, getSignTexture, getSurfaceTexture } from "@/lib/minigames/ps1-textures";
import {
  createDocumentMesh,
  createDustParticles,
  createEnemyRig,
  createItemMesh,
  createPlayerRig,
  createPropMesh,
  createRoomAtmosphereDetails,
  createSavePointMesh,
  createStorageBoxMesh,
  setPlayerWeapon,
  type ArticulatedRig,
} from "@/lib/minigames/ps1-models";
import { playGltfClip } from "@/lib/minigames/ps1-gltf";
import { MinigameAudioEngine } from "@/lib/minigames/audio-engine";
import {
  getPromptGlyph,
  triggerGamepadRumble,
  UnifiedInputManager,
  type InputDeviceKind,
} from "@/lib/minigames/input-manager";
import {
  computeRank,
  deleteEpisodeSaveEverywhere,
  fetchEpisodeSave,
  getDifficultyMultipliers,
  loadEpisodeSave,
  loadPlayerMinigameProfile,
  persistEpisodeSave,
  recordEpisodeCompletion,
  savePlayerMinigameProfile,
  syncEpisodeSaveToServer,
  updateProfileAfterRun,
} from "@/lib/minigames/storage";
import { useBackgroundMusic } from "@/context/BackgroundMusicContext";
import { InteractiveTokenLine, MiniWordInspector } from "./TokenInspectorBar";
import { Ps1EkgMonitor, Ps1InventoryModal } from "./Ps1InventoryModal";
import { RetroMapModal } from "./RetroMapModal";
import "./ps1-ui.css";

interface EnemyRuntime {
  def: EnemyDef;
  rig: ArticulatedRig;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  x: number;
  z: number;
  yaw: number;
  state: "idle" | "chase" | "searching" | "staggered" | "dead";
  stateTimer: number;
  attackCooldown: number;
  lastKnownX: number;
  lastKnownZ: number;
  spottedHidePropId: string | null;
  patrolIdx: number;
}

interface InteractableHint {
  kind: "door" | "item" | "document" | "puzzle" | "dialogue" | "sign" | "hide" | "save-point" | "storage-box";
  id: string;
  label: string;
  x: number;
  z: number;
}

function pointInRect(x: number, z: number, rect: { minX: number; maxX: number; minZ: number; maxZ: number }) {
  return x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function angleDiff(a: number, b: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function Ps1GameCanvas({ episode }: { episode: MinigameEpisode }) {
  const searchParams = useSearchParams();
  const isDebug = searchParams?.get("debug") === "1";

  const adapter = useMemo(() => getLanguageAdapter(episode.language), [episode.language]);
  const bgm = useBackgroundMusic();

  // Pause global WenDu BGM while playing
  useEffect(() => {
    const wasPlaying = bgm.isPlaying;
    if (wasPlaying) bgm.togglePlay();
    return () => {
      if (wasPlaying && !bgm.isPlaying) bgm.togglePlay();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<MinigameAudioEngine | null>(null);
  const inputRef = useRef<UnifiedInputManager | null>(null);

  // Settings & profile
  const [profile, setProfile] = useState(() => loadPlayerMinigameProfile());
  const diff = useMemo(() => getDifficultyMultipliers(profile), [profile]);
  const [tankControls, setTankControls] = useState(false);
  const [classicRes, setClassicRes] = useState(false);
  const [muted, setMuted] = useState(false);
  const [rumbleEnabled, setRumbleEnabled] = useState(true);

  // UI React state synced from simulation
  const [phase, setPhase] = useState<GamePhase>("exploring");
  const phaseRef = useRef<GamePhase>("exploring");
  const setGamePhase = useCallback((next: GamePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const [currentRoomId, setCurrentRoomId] = useState(episode.startRoomId);
  const [visitedRoomIds, setVisitedRoomIds] = useState<string[]>([episode.startRoomId]);
  const [activeCamId, setActiveCamId] = useState("");
  const [hp, setHp] = useState(100);
  const [ammo, setAmmo] = useState(episode.startingAmmo);
  const [shotgunAmmo, setShotgunAmmo] = useState(0);
  const [equippedWeapon, setEquippedWeapon] = useState<WeaponId>(episode.startingWeapon ? "pistol" : "knife");
  const [hasLaserSight, setHasLaserSight] = useState(false);
  const [battery, setBattery] = useState(100);
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [inventory, setInventory] = useState<Array<{ itemId: string; quantity: number }>>([]);
  const [storageBox, setStorageBox] = useState<Array<{ itemId: string; quantity: number }>>([]);
  const [storageOpen, setStorageOpen] = useState(false);
  const [device, setDevice] = useState<InputDeviceKind>("keyboard");
  const [prompt, setPrompt] = useState<InteractableHint | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [damageFlash, setDamageFlash] = useState(false);
  const [debugPos, setDebugPos] = useState({ x: 0, z: 0 });
  const [forcedCamId, setForcedCamId] = useState<string | null>(null);
  const forcedCamRef = useRef<string | null>(null);

  // Overlay states
  const [activeDoc, setActiveDoc] = useState<DocumentDef | null>(null);
  const [activeSign, setActiveSign] = useState<RoomSign | null>(null);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleDef | null>(null);
  const [puzzleSelection, setPuzzleSelection] = useState<string[]>([]);
  const [activeDialogue, setActiveDialogue] = useState<{ def: DialogueDef; nodeId: string } | null>(null);
  const [inspectedToken, setInspectedToken] = useState<GameTextToken | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [victorySummary, setVictorySummary] = useState<{
    rank: MinigameRank;
    elapsed: number;
    hintsUsed: number;
    deaths: number;
    firstTimeReward: boolean;
    words: GameTextToken[];
  } | null>(null);

  // Mutable simulation state (no React re-render per frame!)
  const simRef = useRef({
    roomId: episode.startRoomId,
    playerX: episode.startSpawn.x,
    playerZ: episode.startSpawn.z,
    playerYaw: episode.startSpawn.yaw,
    hp: 100,
    ammo: episode.startingAmmo,
    shotgunAmmo: 0,
    equippedWeapon: (episode.startingWeapon ? "pistol" : "knife") as WeaponId,
    unlockedWeapons: (episode.startingWeapon ? ["knife", "pistol"] : ["knife"]) as WeaponId[],
    upgrades: new Set<UpgradeKind>(),
    battery: 100,
    flashlightOn: true,
    isAiming: false,
    shootCooldown: 0,
    muzzleTimer: 0,
    lightningTimer: 7.0,
    lightningFlash: 0,
    heartbeatTimer: 0,
    groanTimer: 4.0,
    stepTimer: 0,
    walkCycle: 0,
    isMoving: false,
    elapsedSeconds: 0,
    hintsUsed: 0,
    deaths: 0,
    damageTaken: 0,
    shotsFired: 0,
    // Camera cut movement continuity
    activeCamId: "",
    cutBasisYaw: 0,
    holdingMoveAcrossCut: false,
    // Hiding spot
    hidingProp: null as RoomProp | null,
    hidingYawOffset: 0,
    // Room entry snapshot & grace period (prevents instant ambush on frame 1)
    roomEntrySpawn: { x: episode.startSpawn.x, z: episode.startSpawn.z, yaw: episode.startSpawn.yaw },
    roomGraceTimer: 1.6,
    // World flags
    collectedItems: new Set<string>(),
    unlockedDoors: new Set<string>(),
    solvedPuzzles: new Set<string>(),
    defeatedEnemies: new Set<string>(),
    readFiles: new Set<string>(),
    flags: new Set<string>(),
    encounteredWords: new Set<string>(),
    inventory: [] as Array<{ itemId: string; quantity: number }>,
    storageBox: [] as Array<{ itemId: string; quantity: number }>,
    saveCount: 0,
  });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const recordEncounteredTokens = useCallback(
    (tokens: string[]) => {
      for (const tok of tokens) {
        const found = adapter.lookup(tok);
        if (found) simRef.current.encounteredWords.add(found.surface);
      }
    },
    [adapter]
  );

  const handleInspectToken = useCallback(
    (tok: GameTextToken) => {
      simRef.current.hintsUsed += 1;
      simRef.current.encounteredWords.add(tok.surface);
      setInspectedToken(tok);
      audioRef.current?.playSfx("ui");
      audioRef.current?.speakText(tok.surface, episode.language);
    },
    [episode.language]
  );

  const handleSpeak = useCallback(
    (text: string, audioUrl?: string) => {
      audioRef.current?.speakText(text, episode.language, audioUrl);
    },
    [episode.language]
  );

  // Scene refs for room rebuilding
  const sceneCtxRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    roomGroup: THREE.Group;
    playerRig: ArticulatedRig;
    flashlight: THREE.SpotLight;
    flashlightTarget: THREE.Object3D;
    emergencyLight: THREE.PointLight;
    enemies: EnemyRuntime[];
    itemMeshes: Map<string, THREE.Group>;
    docMeshes: Map<string, THREE.Group>;
    doorMeshes: Map<string, THREE.Mesh>;
    loadRoom: (roomId: string, spawn: { x: number; z: number; yaw: number }) => void;
  } | null>(null);

  const tankControlsRef = useRef(tankControls);
  tankControlsRef.current = tankControls;
  const rumbleRef = useRef(rumbleEnabled);
  rumbleRef.current = rumbleEnabled;
  const diffRef = useRef(diff);
  diffRef.current = diff;

  const buildSaveSnapshot = useCallback((): GameSaveState => {
    const s = simRef.current;
    return {
      saveVersion: 1,
      episodeId: episode.id,
      episodeVersion: episode.episodeVersion,
      language: episode.language,
      savedAt: new Date().toISOString(),
      player: {
        roomId: s.roomId,
        x: s.playerX,
        z: s.playerZ,
        yaw: s.playerYaw,
        hp: s.hp,
        maxHp: 100,
        ammo: s.ammo,
        shotgunAmmo: s.shotgunAmmo,
        battery: Math.round(s.battery),
        hasWeapon: s.unlockedWeapons.includes("pistol") || s.unlockedWeapons.includes("shotgun"),
        equippedWeapon: s.equippedWeapon,
        unlockedWeapons: [...s.unlockedWeapons],
        upgrades: Array.from(s.upgrades),
      },
      inventory: s.inventory.map((slot) => ({ ...slot })),
      storageBox: s.storageBox.map((slot) => ({ ...slot })),
      worldFlags: {
        collectedItems: Array.from(s.collectedItems),
        unlockedDoors: Array.from(s.unlockedDoors),
        solvedPuzzles: Array.from(s.solvedPuzzles),
        defeatedEnemies: Array.from(s.defeatedEnemies),
        readFiles: Array.from(s.readFiles),
        heardRadios: [],
        customVars: {},
      },
      stats: {
        elapsedSeconds: Math.round(s.elapsedSeconds),
        hintsUsed: s.hintsUsed,
        deaths: s.deaths,
        shotsFired: s.shotsFired,
        damageTaken: s.damageTaken,
        saveCount: s.saveCount,
      },
    };
  }, [episode.episodeVersion, episode.id, episode.language]);

  const applySaveSnapshot = useCallback(
    (save: GameSaveState, relocated: boolean) => {
      const s = simRef.current;
      s.roomId = save.player.roomId;
      s.playerX = save.player.x;
      s.playerZ = save.player.z;
      s.playerYaw = save.player.yaw;
      s.hp = save.player.hp;
      s.ammo = save.player.ammo;
      s.shotgunAmmo = save.player.shotgunAmmo ?? 0;
      s.battery = save.player.battery;
      s.equippedWeapon = save.player.equippedWeapon ?? (save.player.hasWeapon ? "pistol" : "knife");
      s.unlockedWeapons = save.player.unlockedWeapons ?? (save.player.hasWeapon ? ["knife", "pistol"] : ["knife"]);
      s.upgrades = new Set(save.player.upgrades ?? []);
      s.inventory = save.inventory.map((slot) => ({ ...slot }));
      s.storageBox = (save.storageBox ?? []).map((slot) => ({ ...slot }));
      s.collectedItems = new Set(save.worldFlags.collectedItems);
      s.unlockedDoors = new Set(save.worldFlags.unlockedDoors);
      s.solvedPuzzles = new Set(save.worldFlags.solvedPuzzles);
      s.defeatedEnemies = new Set(save.worldFlags.defeatedEnemies);
      s.readFiles = new Set(save.worldFlags.readFiles);
      s.elapsedSeconds = save.stats.elapsedSeconds;
      s.hintsUsed = save.stats.hintsUsed;
      s.deaths = save.stats.deaths;
      s.shotsFired = save.stats.shotsFired;
      s.damageTaken = save.stats.damageTaken;
      s.saveCount = save.stats.saveCount;

      setCurrentRoomId(s.roomId);
      setHp(s.hp);
      setAmmo(s.ammo);
      setShotgunAmmo(s.shotgunAmmo);
      setBattery(Math.round(s.battery));
      setEquippedWeapon(s.equippedWeapon);
      setHasLaserSight(s.upgrades.has("laser_sight"));
      setInventory([...s.inventory]);
      setStorageBox([...s.storageBox]);
      setVisitedRoomIds((prev) => (prev.includes(s.roomId) ? prev : [...prev, s.roomId]));

      sceneCtxRef.current?.loadRoom(s.roomId, { x: s.playerX, z: s.playerZ, yaw: s.playerYaw });
      showToast(
        relocated
          ? "Mapa atualizado — progresso restaurado na entrada."
          : `Progresso restaurado (Save #${s.saveCount || 1}).`
      );
    },
    [showToast]
  );

  const handleDepositToBox = useCallback(
    (itemId: string) => {
      const s = simRef.current;
      const idx = s.inventory.findIndex((x) => x.itemId === itemId);
      if (idx === -1) return;
      const [removed] = s.inventory.splice(idx, 1);
      const existing = s.storageBox.find((x) => x.itemId === itemId);
      if (existing) existing.quantity += removed.quantity;
      else s.storageBox.push({ ...removed });
      setInventory([...s.inventory]);
      setStorageBox([...s.storageBox]);
    },
    []
  );

  const handleWithdrawFromBox = useCallback(
    (itemId: string) => {
      const s = simRef.current;
      if (s.inventory.length >= 6 && !s.inventory.some((x) => x.itemId === itemId)) {
        showToast("Inventário cheio (6/6 slots). Guarde algo primeiro.");
        return;
      }
      const idx = s.storageBox.findIndex((x) => x.itemId === itemId);
      if (idx === -1) return;
      const [removed] = s.storageBox.splice(idx, 1);
      const existing = s.inventory.find((x) => x.itemId === itemId);
      if (existing) existing.quantity += removed.quantity;
      else s.inventory.push({ ...removed });
      setInventory([...s.inventory]);
      setStorageBox([...s.storageBox]);
    },
    [showToast]
  );

  const triggerVictory = useCallback(() => {
    const s = simRef.current;
    const rank = computeRank({
      deaths: s.deaths,
      hintsUsed: s.hintsUsed,
      damageTaken: s.damageTaken,
      elapsedSeconds: Math.round(s.elapsedSeconds),
      targetTimeSeconds: episode.targetTimeSeconds,
    });
    const { firstTimeReward } = recordEpisodeCompletion({
      episodeId: episode.id,
      language: episode.language,
      rank,
      elapsedSeconds: Math.round(s.elapsedSeconds),
      hintsUsed: s.hintsUsed,
    });
    const updatedProfile = updateProfileAfterRun({
      deaths: s.deaths,
      hintsUsed: s.hintsUsed,
      rank,
    });
    setProfile(updatedProfile);

    const words = Array.from(s.encounteredWords)
      .map((w) => adapter.lookup(w))
      .filter((x): x is GameTextToken => Boolean(x));

    setVictorySummary({
      rank,
      elapsed: Math.round(s.elapsedSeconds),
      hintsUsed: s.hintsUsed,
      deaths: s.deaths,
      firstTimeReward,
      words,
    });
    // Sync completion with server if logged in (non-blocking)
    fetch("/api/minigames/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        episodeId: episode.id,
        language: episode.language,
        rank,
        elapsedSeconds: Math.round(s.elapsedSeconds),
        hintsUsed: s.hintsUsed,
        deaths: s.deaths,
      }),
    }).catch(() => {});
    audioRef.current?.playSfx("unlock");
    if (episode.saveMode === "save-room") {
      deleteEpisodeSaveEverywhere(episode.id);
    }
    setGamePhase("victory");
  }, [adapter, episode, setGamePhase]);

  const restartEpisode = useCallback(() => {
    const s = simRef.current;
    s.roomId = episode.startRoomId;
    s.playerX = episode.startSpawn.x;
    s.playerZ = episode.startSpawn.z;
    s.playerYaw = episode.startSpawn.yaw;
    s.hp = 100;
    s.ammo = episode.startingAmmo;
    s.shotgunAmmo = 0;
    s.equippedWeapon = episode.startingWeapon ? "pistol" : "knife";
    s.unlockedWeapons = episode.startingWeapon ? ["knife", "pistol"] : ["knife"];
    s.upgrades.clear();
    s.battery = 100;
    s.flashlightOn = true;
    s.elapsedSeconds = 0;
    s.hintsUsed = 0;
    s.deaths = 0;
    s.damageTaken = 0;
    s.shotsFired = 0;
    s.hidingProp = null;
    s.collectedItems.clear();
    s.unlockedDoors.clear();
    s.solvedPuzzles.clear();
    s.defeatedEnemies.clear();
    s.readFiles.clear();
    s.flags.clear();
    s.encounteredWords.clear();
    s.inventory = [];
    s.storageBox = [];
    s.saveCount = 0;

    setHp(100);
    setAmmo(episode.startingAmmo);
    setShotgunAmmo(0);
    setEquippedWeapon(episode.startingWeapon ? "pistol" : "knife");
    setHasLaserSight(false);
    setBattery(100);
    setFlashlightOn(true);
    setInventory([]);
    setStorageBox([]);
    setStorageOpen(false);
    setVisitedRoomIds([episode.startRoomId]);
    setVictorySummary(null);
    setActiveDoc(null);
    setActiveSign(null);
    setActivePuzzle(null);
    setActiveDialogue(null);
    setInspectedToken(null);
    setGamePhase("exploring");
    sceneCtxRef.current?.loadRoom(episode.startRoomId, episode.startSpawn);
  }, [episode, setGamePhase]);

  const retryCurrentRoom = useCallback(() => {
    const s = simRef.current;
    s.hp = 50;
    s.hidingProp = null;
    setHp(50);
    setGamePhase("exploring");
    sceneCtxRef.current?.loadRoom(s.roomId, s.roomEntrySpawn);
  }, [setGamePhase]);

  // Update renderer resolution on classicRes toggle
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    const w = classicRes ? 320 : 480;
    const h = classicRes ? 180 : 270;
    ctx.renderer.setSize(w, h, false);
  }, [classicRes]);

  // Main Three.js + Game Loop setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const audio = new MinigameAudioEngine();
    audioRef.current = audio;
    const input = new UnifiedInputManager();
    inputRef.current = input;
    input.attach(canvas);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(1);
    renderer.setSize(classicRes ? 320 : 480, classicRes ? 180 : 270, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.1, 35);

    const roomGroup = new THREE.Group();
    scene.add(roomGroup);

    const playerRig = createPlayerRig(episode.playerModelUrl);
    setPlayerWeapon(playerRig, simRef.current.equippedWeapon);
    scene.add(playerRig.root);

    const flashlight = new THREE.SpotLight(0xfff4dc, 3.6, 11, Math.PI / 5.2, 0.45, 1.3);
    const flashlightTarget = new THREE.Object3D();
    scene.add(flashlight, flashlightTarget);
    flashlight.target = flashlightTarget;

    const emergencyLight = new THREE.PointLight(0x90a8c0, 0.8, 3.5);
    scene.add(emergencyLight);

    // VFX: Dynamic muzzle flash light, storm lightning light, 3D red laser sight & hit spark burst
    const muzzleLight = new THREE.PointLight(0xffb850, 0, 7.5);
    scene.add(muzzleLight);

    const lightningLight = new THREE.DirectionalLight(0xa8d0ff, 0);
    lightningLight.position.set(-4, 6, 2);
    scene.add(lightningLight);

    const laserGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 1),
    ]);
    const laserLine = new THREE.Line(
      laserGeo,
      new THREE.LineBasicMaterial({ color: 0xff1828, transparent: true, opacity: 0.9 })
    );
    laserLine.visible = false;
    const laserDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xff3040 })
    );
    laserDot.visible = false;
    scene.add(laserLine, laserDot);

    const hitBurst = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color: 0xb81018, transparent: true, opacity: 0 })
    );
    scene.add(hitBurst);
    let hitBurstTimer = 0;
    let dustPoints: THREE.Points | null = null;

    const enemies: EnemyRuntime[] = [];
    const itemMeshes = new Map<string, THREE.Group>();
    const docMeshes = new Map<string, THREE.Group>();
    const doorMeshes = new Map<string, THREE.Mesh>();

    let ambientLight: THREE.AmbientLight | null = null;
    let roomAccentLight: THREE.PointLight | null = null;

    const getRoom = (id: string): RoomDef => episode.rooms.find((r) => r.id === id) ?? episode.rooms[0];

    const hasLineOfSight = (room: RoomDef, ax: number, az: number, bx: number, bz: number): boolean => {
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = ax + (bx - ax) * t;
        const pz = az + (bz - az) * t;
        for (const pr of room.props) {
          if (pr.size.h < 1.1) continue;
          const hw = pr.size.w / 2;
          const hd = pr.size.d / 2;
          if (px >= pr.pos.x - hw && px <= pr.pos.x + hw && pz >= pr.pos.z - hd && pz <= pr.pos.z + hd) {
            return false;
          }
        }
      }
      return true;
    };

    const resolveCollision = (room: RoomDef, x: number, z: number, radius: number): { x: number; z: number } => {
      const hw = room.size.w / 2 - radius - 0.05;
      const hd = room.size.d / 2 - radius - 0.05;
      let nx = clamp(x, -hw, hw);
      let nz = clamp(z, -hd, hd);

      for (const pr of room.props) {
        const minX = pr.pos.x - pr.size.w / 2 - radius;
        const maxX = pr.pos.x + pr.size.w / 2 + radius;
        const minZ = pr.pos.z - pr.size.d / 2 - radius;
        const maxZ = pr.pos.z + pr.size.d / 2 + radius;
        if (nx > minX && nx < maxX && nz > minZ && nz < maxZ) {
          const dxL = Math.abs(nx - minX);
          const dxR = Math.abs(maxX - nx);
          const dzT = Math.abs(nz - minZ);
          const dzB = Math.abs(maxZ - nz);
          const m = Math.min(dxL, dxR, dzT, dzB);
          if (m === dxL) nx = minX;
          else if (m === dxR) nx = maxX;
          else if (m === dzT) nz = minZ;
          else nz = maxZ;
        }
      }
      return { x: nx, z: nz };
    };

    const loadRoom = (roomId: string, spawn: { x: number; z: number; yaw: number }) => {
      const room = getRoom(roomId);
      const s = simRef.current;
      s.roomId = room.id;
      s.playerX = spawn.x;
      s.playerZ = spawn.z;
      s.playerYaw = spawn.yaw;
      s.roomEntrySpawn = { ...spawn };
      s.roomGraceTimer = 1.6;
      s.hidingProp = null;
      setCurrentRoomId(room.id);
      setVisitedRoomIds((prev) => (prev.includes(room.id) ? prev : [...prev, room.id]));
      setForcedCamId(null);
      forcedCamRef.current = null;

      // Clear previous room geometry
      while (roomGroup.children.length > 0) {
        const child = roomGroup.children[0];
        roomGroup.remove(child);
      }
      enemies.length = 0;
      itemMeshes.clear();
      docMeshes.clear();
      doorMeshes.clear();

      // Fog & Lighting
      const fogColor = new THREE.Color(room.lighting.fogColor ?? "#090d12");
      scene.background = fogColor;
      scene.fog = new THREE.FogExp2(fogColor, room.lighting.fogDensity);

      if (ambientLight) scene.remove(ambientLight);
      ambientLight = new THREE.AmbientLight(0xd8e4f0, room.lighting.ambient);
      scene.add(ambientLight);

      if (roomAccentLight) scene.remove(roomAccentLight);
      roomAccentLight = new THREE.PointLight(
        new THREE.Color(room.lighting.accentColor ?? "#4a6c90"),
        1.1,
        Math.max(room.size.w, room.size.d) * 1.1
      );
      roomAccentLight.position.set(0, room.size.h - 0.4, 0);
      scene.add(roomAccentLight);

      const { w, d, h } = room.size;
      const isOutdoor = room.environment === "outdoor";

      // Floor (always); Ceiling & 4 Walls (indoor rooms only)
      const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(w, d),
        new THREE.MeshLambertMaterial({ map: getSurfaceTexture("floor", room.theme, w / 2, d / 2) })
      );
      floor.rotation.x = -Math.PI / 2;
      roomGroup.add(floor);

      if (!isOutdoor) {
        const ceiling = new THREE.Mesh(
          new THREE.PlaneGeometry(w, d),
          new THREE.MeshLambertMaterial({ map: getSurfaceTexture("ceiling", room.theme, w / 2, d / 2) })
        );
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = h;
        roomGroup.add(ceiling);

        const wallNS = new THREE.MeshLambertMaterial({ map: getSurfaceTexture("wall", room.theme, w / 2.5, 1) });
        const wallEW = new THREE.MeshLambertMaterial({ map: getSurfaceTexture("wall", room.theme, d / 2.5, 1) });

        const northWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallNS);
        northWall.position.set(0, h / 2, -d / 2);
        const southWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallNS);
        southWall.position.set(0, h / 2, d / 2);
        southWall.rotation.y = Math.PI;
        if (room.weather === "rain" && d >= 4) {
          // Real window cutout on west wall (-w/2, z=-0.4, width=2.2, y=1.1..2.5)
          const winZ = -0.4;
          const winW = 2.2;
          const winBot = 1.1;
          const winTop = 2.5;
          const leftZMin = -d / 2;
          const leftZMax = winZ - winW / 2;
          const rightZMin = winZ + winW / 2;
          const rightZMax = d / 2;

          if (leftZMax > leftZMin) {
            const wLeft = new THREE.Mesh(new THREE.PlaneGeometry(leftZMax - leftZMin, h), wallEW);
            wLeft.position.set(-w / 2, h / 2, (leftZMin + leftZMax) / 2);
            wLeft.rotation.y = Math.PI / 2;
            roomGroup.add(wLeft);
          }
          if (rightZMax > rightZMin) {
            const wRight = new THREE.Mesh(new THREE.PlaneGeometry(rightZMax - rightZMin, h), wallEW);
            wRight.position.set(-w / 2, h / 2, (rightZMin + rightZMax) / 2);
            wRight.rotation.y = Math.PI / 2;
            roomGroup.add(wRight);
          }
          const wBelow = new THREE.Mesh(new THREE.PlaneGeometry(winW, winBot), wallEW);
          wBelow.position.set(-w / 2, winBot / 2, winZ);
          wBelow.rotation.y = Math.PI / 2;
          roomGroup.add(wBelow);
          if (h > winTop) {
            const wAbove = new THREE.Mesh(new THREE.PlaneGeometry(winW, h - winTop), wallEW);
            wAbove.position.set(-w / 2, winTop + (h - winTop) / 2, winZ);
            wAbove.rotation.y = Math.PI / 2;
            roomGroup.add(wAbove);
          }
        } else {
          const westWall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wallEW);
          westWall.position.set(-w / 2, h / 2, 0);
          westWall.rotation.y = Math.PI / 2;
          roomGroup.add(westWall);
        }
        const eastWall = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wallEW);
        eastWall.position.set(w / 2, h / 2, 0);
        eastWall.rotation.y = -Math.PI / 2;
        roomGroup.add(northWall, southWall, eastWall);
      }

      // Props & Atmospheric Room Details (pillars, baseboards, pipes, puddles, rain windows, dust)
      roomGroup.add(createRoomAtmosphereDetails(room));
      dustPoints = createDustParticles(room);
      roomGroup.add(dustPoints);
      for (const prop of room.props) {
        roomGroup.add(createPropMesh(prop));
      }

      // Save Room: Typewriter Save Point & Item Storage Chest
      if (room.isSaveRoom) {
        const sp = room.savePointPos ?? { x: -1.4, y: 0, z: -d / 2 + 1.1 };
        const spMesh = createSavePointMesh();
        spMesh.position.set(sp.x, sp.y, sp.z);
        roomGroup.add(spMesh);

        const sb = room.storageBoxPos ?? { x: 1.4, y: 0, z: -d / 2 + 1.1 };
        const sbMesh = createStorageBoxMesh();
        sbMesh.position.set(sb.x, sb.y, sb.z);
        roomGroup.add(sbMesh);
      }

      // Signs (256x128 high-legibility Hanzi/native textures)
      for (const sign of room.signs) {
        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(sign.width ?? 1.2, sign.height ?? 0.56),
          new THREE.MeshBasicMaterial({ map: getSignTexture(sign.text, sign.style ?? "room") })
        );
        mesh.position.set(sign.pos.x, sign.pos.y, sign.pos.z);
        mesh.rotation.y = sign.yaw;
        roomGroup.add(mesh);
      }

      // Doors
      for (const door of room.doors) {
        const locked =
          !s.unlockedDoors.has(door.id) &&
          Boolean(door.lockedByItemId || door.lockedByPuzzleId || door.lockedByFlag);
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 2.2, 0.1),
          new THREE.MeshLambertMaterial({ map: getDoorTexture(locked, door.isExitGoal) })
        );
        mesh.position.set(door.pos.x, 1.1, door.pos.z);
        mesh.rotation.y = door.yaw;
        roomGroup.add(mesh);
        doorMeshes.set(door.id, mesh);
      }

      // Items in room
      for (const item of episode.items) {
        if (item.roomId !== room.id || s.collectedItems.has(item.id)) continue;
        const m = createItemMesh(item.category);
        m.position.set(item.pos.x, item.pos.y, item.pos.z);
        roomGroup.add(m);
        itemMeshes.set(item.id, m);
      }

      // Documents in room
      for (const doc of episode.documents) {
        if (doc.roomId !== room.id) continue;
        const m = createDocumentMesh(doc.isSecret);
        m.position.set(doc.pos.x, doc.pos.y, doc.pos.z);
        roomGroup.add(m);
        docMeshes.set(doc.id, m);
      }

      // Puzzle panels
      for (const puz of episode.puzzles) {
        if (puz.roomId !== room.id) continue;
        const solved = s.solvedPuzzles.has(puz.id);
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.55, 0.08),
          new THREE.MeshLambertMaterial({
            color: solved ? 0x266840 : 0x38404a,
            emissive: solved ? 0x185830 : 0x402020,
            emissiveIntensity: 0.6,
          })
        );
        panel.position.set(puz.pos.x, puz.pos.y, puz.pos.z);
        roomGroup.add(panel);
      }

      // Enemies in room
      for (const enDef of episode.enemies) {
        if (enDef.roomId !== room.id) continue;
        const defaults = ARCHETYPE_DEFAULTS[enDef.archetype];
        const rig = createEnemyRig(enDef.archetype, {
          tint: enDef.tint,
          modelUrl: enDef.modelUrl,
        });
        const isDead = s.defeatedEnemies.has(enDef.id);
        rig.root.position.set(enDef.spawn.x, isDead ? 0.14 : 0, enDef.spawn.z);
        if (isDead) rig.root.rotation.x = -Math.PI / 2;
        roomGroup.add(rig.root);

        enemies.push({
          def: enDef,
          rig,
          hp: isDead ? 0 : enDef.hp ?? defaults.hp,
          maxHp: enDef.hp ?? defaults.hp,
          speed: (enDef.speed ?? defaults.speed) * diffRef.current.enemySpeedMult,
          damage: Math.round((enDef.damage ?? defaults.damage) * diffRef.current.enemyDamageMult),
          x: enDef.spawn.x,
          z: enDef.spawn.z,
          yaw: 0,
          state: isDead ? "dead" : "idle",
          stateTimer: 0,
          attackCooldown: 0.65,
          lastKnownX: enDef.spawn.x,
          lastKnownZ: enDef.spawn.z,
          spottedHidePropId: null,
          patrolIdx: 0,
        });
      }

      // Debug overlays (?debug=1)
      if (isDebug) {
        const colors = [0x00ff88, 0x00aaff, 0xffaa00, 0xff44aa];
        room.cameras.forEach((c, idx) => {
          const zw = c.zone.maxX - c.zone.minX;
          const zd = c.zone.maxZ - c.zone.minZ;
          const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(zw, 0.04, zd));
          const mat = new THREE.LineBasicMaterial({ color: colors[idx % colors.length] });
          const wire = new THREE.LineSegments(geo, mat);
          wire.position.set((c.zone.minX + c.zone.maxX) / 2, 0.03, (c.zone.minZ + c.zone.maxZ) / 2);
          roomGroup.add(wire);
        });
      }

      // Activate initial camera for spawn
      const cam = room.cameras.find((c) => pointInRect(spawn.x, spawn.z, c.zone)) ?? room.cameras[0];
      if (cam) {
        s.activeCamId = cam.id;
        setActiveCamId(cam.id);
        camera.fov = cam.fov;
        camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
        camera.lookAt(cam.target.x, cam.target.y, cam.target.z);
        camera.updateProjectionMatrix();
        s.cutBasisYaw = Math.atan2(cam.target.x - cam.pos.x, cam.target.z - cam.pos.z);
      }
    };

    sceneCtxRef.current = {
      scene,
      camera,
      renderer,
      roomGroup,
      playerRig,
      flashlight,
      flashlightTarget,
      emergencyLight,
      enemies,
      itemMeshes,
      docMeshes,
      doorMeshes,
      loadRoom,
    };

    const initialSave = episode.saveMode === "save-room" ? loadEpisodeSave(episode) : null;
    if (initialSave) {
      applySaveSnapshot(initialSave.save, initialSave.relocated);
    } else {
      loadRoom(episode.startRoomId, episode.startSpawn);
    }

    if (episode.saveMode === "save-room") {
      void fetchEpisodeSave(episode).then((remote) => {
        if (!remote) return;
        const localTime = initialSave ? Date.parse(initialSave.save.savedAt || "") || 0 : 0;
        const remoteTime = Date.parse(remote.save.savedAt || "") || 0;
        if (!initialSave || remoteTime > localTime) {
          applySaveSnapshot(remote.save, remote.relocated);
        }
      });
    }

    const findNearestInteractable = (room: RoomDef, px: number, pz: number): InteractableHint | null => {
      const s = simRef.current;
      let best: { dist: number; priority: number; hint: InteractableHint } | null = null;
      const consider = (dist: number, hint: InteractableHint, maxDist = 1.55, priority = 1) => {
        if (dist > maxDist) return;
        if (!best || priority < best.priority || (priority === best.priority && dist < best.dist)) {
          best = { dist, priority, hint };
        }
      };

      for (const item of episode.items) {
        if (item.roomId !== room.id || s.collectedItems.has(item.id)) continue;
        consider(Math.hypot(item.pos.x - px, item.pos.z - pz), {
          kind: "item",
          id: item.id,
          label: `Pegar ${item.nameNative} (${item.namePt})`,
          x: item.pos.x,
          z: item.pos.z,
        });
      }
      for (const doc of episode.documents) {
        if (doc.roomId !== room.id) continue;
        consider(Math.hypot(doc.pos.x - px, doc.pos.z - pz), {
          kind: "document",
          id: doc.id,
          label: `Ler ${doc.titleNative}`,
          x: doc.pos.x,
          z: doc.pos.z,
        });
      }
      for (const puz of episode.puzzles) {
        if (puz.roomId !== room.id || s.solvedPuzzles.has(puz.id)) continue;
        consider(Math.hypot(puz.pos.x - px, puz.pos.z - pz), {
          kind: "puzzle",
          id: puz.id,
          label: `Usar ${puz.titlePt}`,
          x: puz.pos.x,
          z: puz.pos.z,
        });
      }
      for (const dlg of episode.dialogues ?? []) {
        if (dlg.roomId !== room.id || !dlg.pos) continue;
        consider(Math.hypot(dlg.pos.x - px, dlg.pos.z - pz), {
          kind: "dialogue",
          id: dlg.id,
          label: "Usar Rádio / Interfone",
          x: dlg.pos.x,
          z: dlg.pos.z,
        });
      }
      for (const prop of room.props) {
        if (!prop.hidingSpot) continue;
        consider(Math.hypot(prop.pos.x - px, prop.pos.z - pz), {
          kind: "hide",
          id: prop.id,
          label: "Esconder-se (1ª Pessoa)",
          x: prop.pos.x,
          z: prop.pos.z,
        });
      }
      if (room.isSaveRoom) {
        const sp = room.savePointPos ?? { x: -1.4, y: 0, z: -room.size.d / 2 + 1.1 };
        consider(Math.hypot(sp.x - px, sp.z - pz), {
          kind: "save-point",
          id: "save-point",
          label: "Salvar Jogo (Máquina de Escrever)",
          x: sp.x,
          z: sp.z,
        });
        const sb = room.storageBoxPos ?? { x: 1.4, y: 0, z: -room.size.d / 2 + 1.1 };
        consider(Math.hypot(sb.x - px, sb.z - pz), {
          kind: "storage-box",
          id: "storage-box",
          label: "Abrir Baú de Itens",
          x: sb.x,
          z: sb.z,
        });
      }
      for (const door of room.doors) {
        consider(
          Math.hypot(door.pos.x - px, door.pos.z - pz),
          {
            kind: "door",
            id: door.id,
            label: door.isExitGoal ? `Abrir Saída (${door.label ?? "出口"})` : `Abrir ${door.label ?? "Porta"}`,
            x: door.pos.x,
            z: door.pos.z,
          },
          1.75,
          1
        );
      }
      for (const sign of room.signs) {
        consider(
          Math.hypot(sign.pos.x - px, sign.pos.z - pz),
          {
            kind: "sign",
            id: sign.id,
            label: `Examinar placa (${sign.text})`,
            x: sign.pos.x,
            z: sign.pos.z,
          },
          1.55,
          2
        );
      }
      return best ? (best as { dist: number; priority: number; hint: InteractableHint }).hint : null;
    };

    const executeInteraction = (room: RoomDef, hint: InteractableHint) => {
      const s = simRef.current;
      audio.startAtmosphere(room.weather === "rain");

      if (hint.kind === "save-point") {
        s.saveCount += 1;
        const snap = buildSaveSnapshot();
        persistEpisodeSave(snap);
        void syncEpisodeSaveToServer(snap);
        audio.playSfx("unlock");
        showToast(`Jogo salvo! (Save #${s.saveCount})`);
        return;
      }

      if (hint.kind === "storage-box") {
        setStorageOpen(true);
        setGamePhase("inventory");
        return;
      }

      if (hint.kind === "item") {
        const item = episode.items.find((i) => i.id === hint.id);
        if (!item) return;
        s.collectedItems.add(item.id);
        const m = itemMeshes.get(item.id);
        if (m) roomGroup.remove(m);
        itemMeshes.delete(item.id);
        audio.playSfx("pickup");
        recordEncounteredTokens(item.nameTokens);

        if (item.category === "ammo") {
          const gained = Math.max(1, Math.round((item.quantity ?? 4) * diffRef.current.ammoMult));
          s.ammo += gained;
          setAmmo(s.ammo);
          showToast(`+${gained} munição 9mm (${item.namePt})`);
        } else if (item.category === "shotgun_ammo") {
          const gained = Math.max(1, Math.round((item.quantity ?? 2) * diffRef.current.ammoMult));
          s.shotgunAmmo += gained;
          setShotgunAmmo(s.shotgunAmmo);
          showToast(`+${gained} cartuchos 12G (${item.namePt})`);
        } else if (item.category === "weapon" && item.weaponId) {
          if (!s.unlockedWeapons.includes(item.weaponId)) {
            s.unlockedWeapons.push(item.weaponId);
          }
          s.equippedWeapon = item.weaponId;
          setEquippedWeapon(item.weaponId);
          if (item.weaponId === "shotgun" && item.quantity) {
            s.shotgunAmmo += item.quantity;
            setShotgunAmmo(s.shotgunAmmo);
          }
          showToast(`Nova arma equipada: ${item.nameNative} — ${item.namePt}! (R para alternar)`);
        } else if (item.category === "upgrade" && item.upgradeKind) {
          s.upgrades.add(item.upgradeKind);
          if (item.upgradeKind === "laser_sight") {
            setHasLaserSight(true);
            showToast(`Upgrade instalado: ${item.nameNative} — Mira Laser (+20% dano ao mirar)!`);
          } else if (item.upgradeKind === "tactical_flashlight") {
            showToast(`Upgrade instalado: ${item.nameNative} — Lanterna Tática (alcance +40%)!`);
          } else {
            showToast(`Upgrade instalado: ${item.namePt}!`);
          }
        } else if (item.category === "battery") {
          s.battery = Math.min(100, s.battery + (item.quantity ?? 50));
          setBattery(Math.round(s.battery));
          showToast(`Bateria recarregada (${Math.round(s.battery)}%)`);
        } else {
          const existing = s.inventory.find((slot) => slot.itemId === item.id);
          if (existing) existing.quantity += 1;
          else s.inventory.push({ itemId: item.id, quantity: 1 });
          setInventory([...s.inventory]);
          showToast(`Coletado: ${item.nameNative} — ${item.namePt}`);
        }
        return;
      }

      if (hint.kind === "document") {
        const doc = episode.documents.find((d) => d.id === hint.id);
        if (!doc) return;
        s.readFiles.add(doc.id);
        if (doc.setsFlag) s.flags.add(doc.setsFlag);
        doc.lines.forEach((l) => recordEncounteredTokens(l.tokens));
        audio.playSfx("ui");
        setActiveDoc(doc);
        setActiveSign(null);
        setInspectedToken(null);
        setShowTranslation(false);
        setGamePhase("reading");
        return;
      }

      if (hint.kind === "sign") {
        const sign = room.signs.find((sg) => sg.id === hint.id);
        if (!sign) return;
        recordEncounteredTokens(sign.tokens);
        audio.playSfx("ui");
        setActiveSign(sign);
        setActiveDoc(null);
        setInspectedToken(null);
        setShowTranslation(false);
        setGamePhase("reading");
        return;
      }

      if (hint.kind === "puzzle") {
        const puz = episode.puzzles.find((p) => p.id === hint.id);
        if (!puz) return;
        recordEncounteredTokens(puz.promptTokens);
        audio.playSfx("ui");
        setActivePuzzle(puz);
        setPuzzleSelection([]);
        setInspectedToken(null);
        setGamePhase("puzzle");
        return;
      }

      if (hint.kind === "dialogue") {
        const dlg = episode.dialogues?.find((d) => d.id === hint.id);
        if (!dlg) return;
        const firstNode = dlg.nodes.find((n) => n.id === dlg.startNodeId);
        if (firstNode) {
          recordEncounteredTokens(firstNode.tokens);
          audio.speakText(firstNode.text, episode.language, firstNode.audioUrl);
        }
        audio.playSfx("static");
        setActiveDialogue({ def: dlg, nodeId: dlg.startNodeId });
        setInspectedToken(null);
        setGamePhase("dialogue");
        return;
      }

      if (hint.kind === "hide") {
        const prop = room.props.find((p) => p.id === hint.id);
        if (!prop?.hidingSpot) return;
        s.hidingProp = prop;
        s.hidingYawOffset = 0;
        s.flashlightOn = false;
        setFlashlightOn(false);
        audio.playSfx("hide");

        // Check if any enemy had direct line of sight when entering
        for (const en of enemies) {
          if (en.state === "dead") continue;
          const d = Math.hypot(en.x - s.playerX, en.z - s.playerZ);
          if (d < 7.0 && hasLineOfSight(room, en.x, en.z, s.playerX, s.playerZ)) {
            en.spottedHidePropId = prop.id;
            en.state = "chase";
            showToast("O inimigo viu você entrar no esconderijo!");
          } else if (en.state === "chase") {
            en.state = "searching";
            en.stateTimer = 5.0;
            en.lastKnownX = s.playerX;
            en.lastKnownZ = s.playerZ;
          }
        }
        setGamePhase("hiding");
        return;
      }

      if (hint.kind === "door") {
        const door = room.doors.find((d) => d.id === hint.id);
        if (!door) return;
        const isUnlocked = s.unlockedDoors.has(door.id);

        if (!isUnlocked && door.lockedByItemId) {
          const hasKey = s.inventory.some((slot) => slot.itemId === door.lockedByItemId);
          if (hasKey) {
            s.unlockedDoors.add(door.id);
            audio.playSfx("unlock");
            const dm = doorMeshes.get(door.id);
            if (dm) (dm.material as THREE.MeshLambertMaterial).map = getDoorTexture(false, door.isExitGoal);
            showToast("Porta destrancada com a chave!");
          } else {
            audio.playSfx("locked");
            showToast(door.lockedHintPt ?? "Porta trancada.");
            return;
          }
        } else if (!isUnlocked && door.lockedByPuzzleId && !s.solvedPuzzles.has(door.lockedByPuzzleId)) {
          audio.playSfx("locked");
          showToast(door.lockedHintPt ?? "Porta trancada por painel.");
          return;
        } else if (!isUnlocked && door.lockedByFlag && !s.flags.has(door.lockedByFlag)) {
          audio.playSfx("locked");
          showToast(door.lockedHintPt ?? "Porta trancada.");
          return;
        }

        if (door.isExitGoal) {
          triggerVictory();
          return;
        }

        // Classic RE1 door transition
        audio.playSfx("door");
        setGamePhase("door-transition");
        setTimeout(() => {
          loadRoom(door.toRoomId, door.toSpawn);
          setGamePhase("exploring");
        }, 620);
      }
    };

    // Animation loop
    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0;
    let lastPromptKey = "";

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const snap = input.poll();
      if (snap.device !== device) setDevice(snap.device);

      const s = simRef.current;
      const currentPhase = phaseRef.current;
      const room = getRoom(s.roomId);

      // Pause / resume toggle
      if (snap.pauseJustPressed) {
        if (currentPhase === "exploring") setGamePhase("paused");
        else if (currentPhase === "paused") setGamePhase("exploring");
        else if (currentPhase === "inventory" || currentPhase === "reading") {
          setActiveDoc(null);
          setActiveSign(null);
          setInspectedToken(null);
          setGamePhase("exploring");
        } else if (currentPhase === "puzzle") {
          setActivePuzzle(null);
          setGamePhase("exploring");
        } else if (currentPhase === "map") {
          setGamePhase("exploring");
        }
      }

      if (snap.inventoryJustPressed && (currentPhase === "exploring" || currentPhase === "inventory")) {
        audio.playSfx("ui");
        setGamePhase(currentPhase === "inventory" ? "exploring" : "inventory");
      }

      if (snap.mapJustPressed && (currentPhase === "exploring" || currentPhase === "map")) {
        audio.playSfx("ui");
        setGamePhase(currentPhase === "map" ? "exploring" : "map");
      }

      if (snap.cycleWeaponJustPressed && currentPhase === "exploring" && s.unlockedWeapons.length > 1) {
        const idx = s.unlockedWeapons.indexOf(s.equippedWeapon);
        const nextW = s.unlockedWeapons[(idx + 1) % s.unlockedWeapons.length];
        s.equippedWeapon = nextW;
        setEquippedWeapon(nextW);
        audio.playSfx("ui");
        showToast(`Arma equipada: ${WEAPON_SPECS[nextW].namePt}`);
      }

      // Spin collectibles subtly & drift dust particles
      itemMeshes.forEach((m) => {
        m.rotation.y += dt * 1.4;
      });
      if (dustPoints) {
        dustPoints.rotation.y += dt * 0.04;
      }

      // Storm lightning flash & thunder in rainy rooms
      if (room.weather === "rain") {
        s.lightningTimer -= dt;
        if (s.lightningTimer <= 0) {
          s.lightningFlash = 0.24;
          s.lightningTimer = 9 + Math.random() * 7;
          audio.playSfx("thunder");
        }
      }
      if (s.lightningFlash > 0) {
        s.lightningFlash = Math.max(0, s.lightningFlash - dt);
        lightningLight.intensity = s.lightningFlash > 0.12 ? 3.2 : 0.8;
      } else {
        lightningLight.intensity = 0;
      }

      // Flickering corridor ceiling light
      if (roomAccentLight) {
        if (room.lighting.flickerLight) {
          const flick = Math.sin(now * 0.023) * Math.sin(now * 0.071) > 0.55 ? 0.22 : 1.15;
          roomAccentLight.intensity = flick;
        } else {
          roomAccentLight.intensity = 1.1;
        }
      }

      // Heartbeat pulse on DANGER HP or hiding with nearby enemy
      const nearThreat = enemies.some((e) => e.state !== "dead" && Math.hypot(e.x - s.playerX, e.z - s.playerZ) < 6.0);
      if ((s.hp <= 35 || (currentPhase === "hiding" && nearThreat)) && (currentPhase === "exploring" || currentPhase === "hiding")) {
        s.heartbeatTimer -= dt;
        if (s.heartbeatTimer <= 0) {
          audio.playSfx("heartbeat");
          s.heartbeatTimer = s.hp <= 35 ? 0.85 : 1.05;
        }
      }

      // Spatial stereo enemy groans
      if (currentPhase === "exploring" || currentPhase === "hiding") {
        s.groanTimer -= dt;
        if (s.groanTimer <= 0) {
          const living = enemies.find((e) => e.state !== "dead");
          if (living) {
            const relX = clamp((living.x - s.playerX) / 4.5, -1, 1);
            audio.playSfx("groan", relX);
          }
          s.groanTimer = 5.5 + Math.random() * 4;
        }
      }

      if (currentPhase === "hiding" && s.hidingProp?.hidingSpot) {
        s.elapsedSeconds += dt;
        const spot = s.hidingProp.hidingSpot;
        const maxRad = ((spot.maxYawOffsetDeg ?? 25) * Math.PI) / 180;
        s.hidingYawOffset = clamp(s.hidingYawOffset - snap.moveX * dt * 1.8, -maxRad, maxRad);

        camera.position.set(spot.peekPos.x, spot.peekPos.y, spot.peekPos.z);
        const lookYaw = spot.peekYaw + s.hidingYawOffset;
        camera.lookAt(
          spot.peekPos.x + Math.sin(lookYaw) * 4,
          spot.peekPos.y - 0.1,
          spot.peekPos.z + Math.cos(lookYaw) * 4
        );
        playerRig.root.visible = false;

        if (snap.interactJustPressed) {
          s.hidingProp = null;
          playerRig.root.visible = true;
          audio.playSfx("hide");
          setGamePhase("exploring");
        }
      }

      if (currentPhase === "exploring") {
        playerRig.root.visible = true;
        s.elapsedSeconds += dt;

        // Flashlight toggle & drain
        if (snap.flashlightJustPressed) {
          s.flashlightOn = !s.flashlightOn;
          setFlashlightOn(s.flashlightOn);
          audio.playSfx("ui");
        }
        if (s.flashlightOn && s.battery > 0) {
          const tacMult = s.upgrades.has("tactical_flashlight") ? 0.65 : 1.0;
          s.battery = Math.max(0, s.battery - dt * 0.65 * diffRef.current.batteryDrainMult * tacMult);
        }

        // Movement & Aim
        s.isAiming = snap.aim;
        const moveMag = Math.hypot(snap.moveX, snap.moveY);

        if (s.isAiming) {
          const wSpec = WEAPON_SPECS[s.equippedWeapon];
          let bestEn: EnemyRuntime | null = null;
          let bestDist = wSpec.range + 0.5;
          for (const en of enemies) {
            if (en.state === "dead") continue;
            const d = Math.hypot(en.x - s.playerX, en.z - s.playerZ);
            if (d < bestDist && hasLineOfSight(room, s.playerX, s.playerZ, en.x, en.z)) {
              bestDist = d;
              bestEn = en;
            }
          }
          if (bestEn) {
            const targetYaw = Math.atan2(bestEn.x - s.playerX, bestEn.z - s.playerZ);
            s.playerYaw += angleDiff(s.playerYaw, targetYaw) * Math.min(1, dt * 14);
          } else if (Math.abs(snap.moveX) > 0.15) {
            s.playerYaw -= snap.moveX * dt * 2.6;
          }

          if (s.shootCooldown > 0) s.shootCooldown -= dt;
          if (snap.shootJustPressed && s.shootCooldown <= 0) {
            audio.startAtmosphere(room.weather === "rain");

            const hasAmmo =
              wSpec.usesAmmo === "none"
                ? true
                : wSpec.usesAmmo === "pistol"
                  ? s.ammo > 0
                  : s.shotgunAmmo > 0;

            if (!hasAmmo) {
              audio.playSfx("empty");
              showToast("Sem munição! Aperte [R] para usar a Faca ou se esconda.");
              s.shootCooldown = 0.35;
            } else {
              if (wSpec.usesAmmo === "pistol") {
                s.ammo -= 1;
                setAmmo(s.ammo);
              } else if (wSpec.usesAmmo === "shotgun") {
                s.shotgunAmmo -= 1;
                setShotgunAmmo(s.shotgunAmmo);
              }
              s.shotsFired += 1;
              s.shootCooldown = wSpec.cooldown;
              if (wSpec.usesAmmo !== "none") s.muzzleTimer = 0.085;
              audio.playSfx(
                s.equippedWeapon === "shotgun" ? "shotgun" : s.equippedWeapon === "knife" ? "knife" : "shot"
              );
              triggerGamepadRumble(
                s.equippedWeapon === "shotgun" ? 0.75 : 0.4,
                s.equippedWeapon === "shotgun" ? 0.85 : 0.2,
                s.equippedWeapon === "shotgun" ? 150 : 80,
                rumbleRef.current
              );

              const laserBonus =
                s.upgrades.has("laser_sight") && s.equippedWeapon !== "knife" ? 1.2 : 1.0;
              const dmg = Math.round(wSpec.damage * laserBonus);

              const targets =
                s.equippedWeapon === "shotgun"
                  ? enemies.filter(
                      (en) =>
                        en.state !== "dead" &&
                        Math.hypot(en.x - s.playerX, en.z - s.playerZ) <= wSpec.range &&
                        hasLineOfSight(room, s.playerX, s.playerZ, en.x, en.z) &&
                        Math.abs(angleDiff(s.playerYaw, Math.atan2(en.x - s.playerX, en.z - s.playerZ))) <
                          wSpec.coneRad
                    )
                  : bestEn &&
                      Math.hypot(bestEn.x - s.playerX, bestEn.z - s.playerZ) <= wSpec.range &&
                      Math.abs(angleDiff(s.playerYaw, Math.atan2(bestEn.x - s.playerX, bestEn.z - s.playerZ))) <
                        wSpec.coneRad
                    ? [bestEn]
                    : [];

              for (const tgt of targets) {
                tgt.hp -= dmg;
                audio.playSfx("hit");
                hitBurst.position.set(tgt.x, tgt.def.archetype === "crawler" ? 0.45 : 1.2, tgt.z);
                hitBurstTimer = 0.16;
                const pushYaw = Math.atan2(tgt.x - s.playerX, tgt.z - s.playerZ);
                const pushed = resolveCollision(
                  room,
                  tgt.x + Math.sin(pushYaw) * wSpec.knockback,
                  tgt.z + Math.cos(pushYaw) * wSpec.knockback,
                  0.34
                );
                tgt.x = pushed.x;
                tgt.z = pushed.z;

                if (tgt.hp <= 0) {
                  tgt.state = "dead";
                  tgt.rig.root.rotation.x = -Math.PI / 2;
                  tgt.rig.root.position.y = 0.14;
                  s.defeatedEnemies.add(tgt.def.id);
                } else {
                  tgt.state = "staggered";
                  tgt.stateTimer = s.equippedWeapon === "shotgun" ? 0.6 : 0.35;
                }
              }
            }
          }
        } else if (moveMag > 0.12) {
          audio.startAtmosphere(room.weather === "rain");
          const speed = snap.run ? 3.85 : 2.4;
          let vx = 0;
          let vz = 0;

          if (tankControlsRef.current) {
            s.playerYaw -= snap.moveX * dt * 2.8;
            const fwd = -snap.moveY;
            vx = Math.sin(s.playerYaw) * fwd * speed;
            vz = Math.cos(s.playerYaw) * fwd * speed;
          } else {
            // Camera-relative with cut continuity
            if (!s.holdingMoveAcrossCut) {
              const activeCam = room.cameras.find((c) => c.id === s.activeCamId) ?? room.cameras[0];
              if (activeCam) {
                s.cutBasisYaw = Math.atan2(activeCam.target.x - activeCam.pos.x, activeCam.target.z - activeCam.pos.z);
              }
            }
            const fwdX = Math.sin(s.cutBasisYaw);
            const fwdZ = Math.cos(s.cutBasisYaw);
            const rightX = -fwdZ;
            const rightZ = fwdX;
            const normX = snap.moveX / Math.max(1, moveMag);
            const normY = -snap.moveY / Math.max(1, moveMag);
            vx = (fwdX * normY + rightX * normX) * speed;
            vz = (fwdZ * normY + rightZ * normX) * speed;
            s.playerYaw = Math.atan2(vx, vz);
          }

          const next = resolveCollision(room, s.playerX + vx * dt, s.playerZ + vz * dt, 0.32);
          const movedDist = Math.hypot(next.x - s.playerX, next.z - s.playerZ);
          s.playerX = next.x;
          s.playerZ = next.z;
          s.isMoving = movedDist > 0.0005;
          if (s.isMoving) {
            s.walkCycle += dt * (snap.run ? 11 : 7);
            s.stepTimer -= dt;
            if (s.stepTimer <= 0) {
              audio.playSfx("step");
              s.stepTimer = snap.run ? 0.28 : 0.42;
            }
          }
        } else {
          s.isMoving = false;
          s.holdingMoveAcrossCut = false;
        }

        // Camera zone switching
        const forced = forcedCamRef.current;
        const desiredCam =
          (forced ? room.cameras.find((c) => c.id === forced) : null) ??
          room.cameras.find((c) => pointInRect(s.playerX, s.playerZ, c.zone)) ??
          room.cameras[0];

        if (desiredCam && desiredCam.id !== s.activeCamId) {
          s.activeCamId = desiredCam.id;
          setActiveCamId(desiredCam.id);
          if (moveMag > 0.12) s.holdingMoveAcrossCut = true;
        }
        if (desiredCam) {
          camera.fov = desiredCam.fov;
          camera.position.set(desiredCam.pos.x, desiredCam.pos.y, desiredCam.pos.z);
          camera.lookAt(desiredCam.target.x, desiredCam.target.y, desiredCam.target.z);
          camera.updateProjectionMatrix();
        }

        // Interaction prompt & trigger
        const nearest = findNearestInteractable(room, s.playerX, s.playerZ);
        if (snap.interactJustPressed && nearest) {
          executeInteraction(room, nearest);
        }
        const promptKey = nearest ? `${nearest.kind}:${nearest.id}:${nearest.label}` : "";
        if (promptKey !== lastPromptKey) {
          lastPromptKey = promptKey;
          setPrompt(nearest);
        }
      }

      // Update Enemy AI (runs during exploring AND hiding!)
      if (currentPhase === "exploring" || currentPhase === "hiding") {
        if (s.roomGraceTimer > 0) {
          s.roomGraceTimer = Math.max(0, s.roomGraceTimer - dt);
        }
        for (const en of enemies) {
          if (en.state === "dead") {
            if (en.rig.gltfInstance?.mixer) {
              en.rig.gltfInstance.mixer.update(dt);
              playGltfClip(en.rig.gltfInstance, "death");
            }
            continue;
          }
          if (en.attackCooldown > 0) en.attackCooldown -= dt;
          if (s.roomGraceTimer > 0) {
            // Grace period after entering room: enemy stays idle so player can orient and react
            en.rig.root.position.set(en.x, 0, en.z);
            continue;
          }

          if (en.state === "staggered") {
            en.stateTimer -= dt;
            en.rig.torso.rotation.x = -0.35;
            if (en.stateTimer <= 0) {
              en.rig.torso.rotation.x = en.def.archetype === "crawler" ? Math.PI * 0.38 : 0;
              en.state = "chase";
            }
            continue;
          }

          const dToPlayer = Math.hypot(s.playerX - en.x, s.playerZ - en.z);
          const canSee = currentPhase === "exploring" && dToPlayer < 6.8 && hasLineOfSight(room, en.x, en.z, s.playerX, s.playerZ);

          if (currentPhase === "hiding" && en.spottedHidePropId && s.hidingProp?.id === en.spottedHidePropId) {
            // Enemy saw player enter -> walk to hiding spot & pull out
            const tx = s.hidingProp.pos.x;
            const tz = s.hidingProp.pos.z;
            const d = Math.hypot(tx - en.x, tz - en.z);
            if (d < 1.2) {
              en.spottedHidePropId = null;
              s.hidingProp = null;
              playerRig.root.visible = true;
              setGamePhase("exploring");
              s.hp = Math.max(0, s.hp - Math.round(en.damage * 0.8));
              s.damageTaken += Math.round(en.damage * 0.8);
              setHp(s.hp);
              setDamageFlash(true);
              setTimeout(() => setDamageFlash(false), 260);
              audio.playSfx("hurt");
              triggerGamepadRumble(0.6, 0.8, 180, rumbleRef.current);
              showToast("O inimigo te puxou do esconderijo!");
              if (s.hp <= 0) {
                s.deaths += 1;
                setGamePhase("dead");
              }
            } else {
              const yaw = Math.atan2(tx - en.x, tz - en.z);
              en.yaw = yaw;
              const mv = resolveCollision(room, en.x + Math.sin(yaw) * en.speed * dt, en.z + Math.cos(yaw) * en.speed * dt, 0.34);
              en.x = mv.x;
              en.z = mv.z;
            }
          } else if (canSee) {
            en.state = "chase";
            en.lastKnownX = s.playerX;
            en.lastKnownZ = s.playerZ;
          } else if (en.state === "chase") {
            en.state = "searching";
            en.stateTimer = 5.0;
          }

          if (en.state === "chase" && currentPhase === "exploring") {
            const yaw = Math.atan2(s.playerX - en.x, s.playerZ - en.z);
            en.yaw = yaw;
            if (dToPlayer <= 0.98) {
              if (en.attackCooldown <= 0) {
                en.attackCooldown = 1.4;
                s.hp = Math.max(0, s.hp - en.damage);
                s.damageTaken += en.damage;
                setHp(s.hp);
                setDamageFlash(true);
                setTimeout(() => setDamageFlash(false), 240);
                audio.playSfx("hurt");
                triggerGamepadRumble(0.6, 0.8, 180, rumbleRef.current);
                if (s.hp <= 0) {
                  s.deaths += 1;
                  setGamePhase("dead");
                }
              }
            } else {
              const mv = resolveCollision(room, en.x + Math.sin(yaw) * en.speed * dt, en.z + Math.cos(yaw) * en.speed * dt, 0.34);
              en.x = mv.x;
              en.z = mv.z;
            }
          } else if (en.state === "searching") {
            en.stateTimer -= dt;
            const dLast = Math.hypot(en.lastKnownX - en.x, en.lastKnownZ - en.z);
            if (dLast > 0.5) {
              const yaw = Math.atan2(en.lastKnownX - en.x, en.lastKnownZ - en.z);
              en.yaw = yaw;
              const mv = resolveCollision(room, en.x + Math.sin(yaw) * en.speed * 0.75 * dt, en.z + Math.cos(yaw) * en.speed * 0.75 * dt, 0.34);
              en.x = mv.x;
              en.z = mv.z;
            } else {
              en.yaw += dt * 1.4;
            }
            if (en.stateTimer <= 0) {
              en.state = "idle";
              // Anti-soft-lock: retreat >= 4m from hiding spot if player is hiding
              if (s.hidingProp) {
                const farPt =
                  en.def.patrolPoints?.find((p) => Math.hypot(p.x - s.hidingProp!.pos.x, p.z - s.hidingProp!.pos.z) >= 4.0) ??
                  en.def.spawn;
                en.lastKnownX = farPt.x;
                en.lastKnownZ = farPt.z;
              }
            }
          } else if (en.state === "idle" && en.def.patrolPoints && en.def.patrolPoints.length > 0) {
            const pt = en.def.patrolPoints[en.patrolIdx % en.def.patrolPoints.length];
            const dPt = Math.hypot(pt.x - en.x, pt.z - en.z);
            if (dPt < 0.35) {
              en.patrolIdx = (en.patrolIdx + 1) % en.def.patrolPoints.length;
            } else {
              const yaw = Math.atan2(pt.x - en.x, pt.z - en.z);
              en.yaw = yaw;
              const mv = resolveCollision(room, en.x + Math.sin(yaw) * en.speed * 0.45 * dt, en.z + Math.cos(yaw) * en.speed * 0.45 * dt, 0.34);
              en.x = mv.x;
              en.z = mv.z;
            }
          }

          en.rig.root.position.set(en.x, 0, en.z);
          en.rig.root.rotation.y = en.yaw;
          const limp = Math.sin(now * 0.006 + en.x) * 0.45;
          en.rig.legL.rotation.x = limp;
          en.rig.legR.rotation.x = -limp;
          if (en.rig.gltfInstance?.mixer) {
            en.rig.gltfInstance.mixer.update(dt);
            playGltfClip(
              en.rig.gltfInstance,
              en.state === "chase" || en.state === "searching" ? "walk" : "idle"
            );
          }
        }
      }

      // Sync Player Rig & Lights
      setPlayerWeapon(playerRig, s.equippedWeapon);
      playerRig.root.position.set(s.playerX, 0, s.playerZ);
      playerRig.root.rotation.y = s.playerYaw;
      if (playerRig.gltfInstance?.mixer) {
        playerRig.gltfInstance.mixer.update(dt);
        const baseState = s.isAiming ? "aim" : s.isMoving ? "walk" : "idle";
        playGltfClip(
          playerRig.gltfInstance,
          `${baseState}_${s.equippedWeapon}`,
          baseState
        );
      }
      if (s.isAiming) {
        playerRig.armR.rotation.x = -Math.PI / 2;
        playerRig.legL.rotation.x = 0;
        playerRig.legR.rotation.x = 0;
      } else if (s.isMoving) {
        const swing = Math.sin(s.walkCycle) * 0.5;
        playerRig.legL.rotation.x = swing;
        playerRig.legR.rotation.x = -swing;
        playerRig.armL.rotation.x = -swing * 0.6;
        playerRig.armR.rotation.x = swing * 0.6;
      } else {
        playerRig.legL.rotation.x = 0;
        playerRig.legR.rotation.x = 0;
        playerRig.armL.rotation.x = 0;
        playerRig.armR.rotation.x = 0;
      }

      if (playerRig.muzzleFlash) {
        if (s.muzzleTimer > 0) {
          s.muzzleTimer -= dt;
          (playerRig.muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 1;
          muzzleLight.position.set(
            s.playerX + Math.sin(s.playerYaw) * 0.5,
            1.35,
            s.playerZ + Math.cos(s.playerYaw) * 0.5
          );
          muzzleLight.intensity = 5.5;
        } else {
          (playerRig.muzzleFlash.material as THREE.MeshBasicMaterial).opacity = 0;
          muzzleLight.intensity = 0;
        }
      }

      // 3D Red Laser Sight when aiming with upgrade equipped
      const showLaser =
        currentPhase === "exploring" &&
        s.isAiming &&
        s.upgrades.has("laser_sight") &&
        s.equippedWeapon !== "knife";
      laserLine.visible = showLaser;
      laserDot.visible = showLaser;
      if (showLaser) {
        const startX = s.playerX + Math.sin(s.playerYaw) * 0.35;
        const startZ = s.playerZ + Math.cos(s.playerYaw) * 0.35;
        const len = 7.5;
        const endX = startX + Math.sin(s.playerYaw) * len;
        const endZ = startZ + Math.cos(s.playerYaw) * len;
        const posAttr = laserLine.geometry.getAttribute("position") as THREE.BufferAttribute;
        posAttr.setXYZ(0, startX, 1.32, startZ);
        posAttr.setXYZ(1, endX, 1.25, endZ);
        posAttr.needsUpdate = true;
        laserDot.position.set(endX, 1.25, endZ);
      }

      // Hit burst fade
      if (hitBurstTimer > 0) {
        hitBurstTimer -= dt;
        const mat = hitBurst.material as THREE.MeshBasicMaterial;
        mat.opacity = clamp(hitBurstTimer / 0.16, 0, 1);
        hitBurst.scale.setScalar(1 + (0.16 - hitBurstTimer) * 4);
      } else {
        (hitBurst.material as THREE.MeshBasicMaterial).opacity = 0;
      }

      const flicker = s.battery > 0 && s.battery < 15 && Math.sin(now * 0.04) > 0.65 ? 0.3 : 1;
      const tacBoost = s.upgrades.has("tactical_flashlight") ? 1.4 : 1.0;
      flashlight.distance = 11 * tacBoost;
      flashlight.intensity = s.flashlightOn && s.battery > 0 ? 3.8 * tacBoost * flicker : 0;
      flashlight.position.set(s.playerX, 1.35, s.playerZ);
      flashlightTarget.position.set(
        s.playerX + Math.sin(s.playerYaw) * 5,
        1.1,
        s.playerZ + Math.cos(s.playerYaw) * 5
      );
      emergencyLight.position.set(s.playerX, 1.4, s.playerZ);
      emergencyLight.intensity = s.flashlightOn && s.battery > 0 ? 0.55 : 0.9;

      // Throttle HUD numeric sync to ~6Hz
      hudSyncTimer -= dt;
      if (hudSyncTimer <= 0) {
        hudSyncTimer = 0.16;
        setBattery(Math.round(s.battery));
        if (isDebug) setDebugPos({ x: Number(s.playerX.toFixed(2)), z: Number(s.playerZ.toFixed(2)) });
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      input.detach(canvas);
      audio.dispose();
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.id, isDebug]);

  const currentRoom = useMemo(
    () => episode.rooms.find((r) => r.id === currentRoomId) ?? episode.rooms[0],
    [episode.rooms, currentRoomId]
  );

  // Use inventory item
  const handleUseInventoryItem = (itemId: string) => {
    const item = episode.items.find((i) => i.id === itemId);
    if (!item) return;
    if (item.category === "heal") {
      const s = simRef.current;
      if (s.hp >= 100) {
        showToast("Saúde já está cheia.");
        return;
      }
      s.hp = Math.min(100, s.hp + (item.quantity ?? HEAL_AMOUNT));
      setHp(s.hp);
      const slot = s.inventory.find((sl) => sl.itemId === itemId);
      if (slot) {
        slot.quantity -= 1;
        if (slot.quantity <= 0) s.inventory = s.inventory.filter((sl) => sl.itemId !== itemId);
      }
      setInventory([...s.inventory]);
      audioRef.current?.playSfx("pickup");
      showToast(`Erva usada! HP: ${s.hp}%`);
    } else {
      showToast(item.descriptionPt);
    }
  };

  // Puzzle submission
  const handlePuzzleOption = (optId: string) => {
    if (!activePuzzle) return;
    audioRef.current?.playSfx("ui");
    const next = [...puzzleSelection, optId];
    setPuzzleSelection(next);

    if (next.length >= activePuzzle.solutionIds.length) {
      const correct = activePuzzle.solutionIds.every((sol, idx) => next[idx] === sol);
      if (correct) {
        simRef.current.solvedPuzzles.add(activePuzzle.id);
        if (activePuzzle.setsFlag) simRef.current.flags.add(activePuzzle.setsFlag);
        if (activePuzzle.unlocksDoorId) {
          simRef.current.unlockedDoors.add(activePuzzle.unlocksDoorId);
          const dm = sceneCtxRef.current?.doorMeshes.get(activePuzzle.unlocksDoorId);
          if (dm) (dm.material as THREE.MeshLambertMaterial).map = getDoorTexture(false, true);
        }
        audioRef.current?.playSfx("unlock");
        showToast("Código aceito! A saída (出口) foi destrancada!");
        setActivePuzzle(null);
        setGamePhase("exploring");
      } else {
        audioRef.current?.playSfx("alarm");
        triggerGamepadRumble(0.5, 0.5, 160, rumbleEnabled);
        showToast("Senha incorreta! Releia os bilhetes do corredor e da sala de segurança.");
        setPuzzleSelection([]);
      }
    }
  };

  // Dialogue choice
  const handleDialogueChoice = (choiceIdx: number) => {
    if (!activeDialogue) return;
    const node = activeDialogue.def.nodes.find((n) => n.id === activeDialogue.nodeId);
    const choice = node?.choices?.[choiceIdx];
    if (!choice) return;
    if (choice.setsFlag) simRef.current.flags.add(choice.setsFlag);
    if (choice.wrongAnswerPenalty?.sound) {
      audioRef.current?.playSfx(choice.wrongAnswerPenalty.sound === "alarm" ? "alarm" : "static");
    } else {
      audioRef.current?.playSfx("ui");
    }
    if (!choice.nextNodeId) {
      setActiveDialogue(null);
      setInspectedToken(null);
      setGamePhase("exploring");
      return;
    }
    const nextNode = activeDialogue.def.nodes.find((n) => n.id === choice.nextNodeId);
    if (nextNode) {
      recordEncounteredTokens(nextNode.tokens);
      audioRef.current?.speakText(nextNode.text, episode.language, nextNode.audioUrl);
    }
    setActiveDialogue({ def: activeDialogue.def, nodeId: choice.nextNodeId });
    setInspectedToken(null);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const activeDialogueNode = activeDialogue
    ? activeDialogue.def.nodes.find((n) => n.id === activeDialogue.nodeId) ?? null
    : null;

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="ps1-ui-root fixed inset-0 z-[60] flex h-[100dvh] w-[100vw] select-none flex-col overflow-hidden bg-black text-zinc-100"
    >
      {/* 3D PS1 Canvas */}
      <canvas
        ref={canvasRef}
        className="h-full w-full object-contain"
        style={{ imageRendering: "pixelated" }}
      />

      {/* Subtle PS1 Vignette & Scanline overlay */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at center, transparent 58%, rgba(0,0,0,0.68) 100%), repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 1px, transparent 3px)",
        }}
      />

      {/* Damage flash & DANGER pulsing border */}
      {damageFlash && (
        <div className="pointer-events-none fixed inset-0 bg-red-700/35 transition-opacity" />
      )}
      {hp <= 35 && phase === "exploring" && (
        <div
          className="pointer-events-none fixed inset-0 animate-pulse"
          style={{
            boxShadow: "inset 0 0 85px rgba(185, 28, 28, 0.55)",
          }}
        />
      )}

      {/* 1st-Person Hiding Locker Slit Overlay */}
      {phase === "hiding" && (
        <div className="pointer-events-none fixed inset-0 flex flex-col justify-between">
          <div className="h-[26%] bg-black/95 border-b-4 border-zinc-800" />
          <div className="flex items-center justify-between px-6">
            <div className="ps1-frame px-3 py-1.5 ps1-mono text-xs text-[#4ade80]">
              <Eye className="inline h-3.5 w-3.5 mr-1.5" />
              ESCONDIDO (1ª Pessoa) — Use ←/→ para espiar · [{getPromptGlyph("interact", device)}] Sair
            </div>
          </div>
          <div className="h-[28%] bg-black/95 border-t-4 border-zinc-800" />
        </div>
      )}

      {/* Door Transition Blackout */}
      {phase === "door-transition" && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black">
          <span className="ps1-serif text-xs tracking-[0.35em] text-zinc-400 animate-pulse uppercase">
            Abrindo Porta...
          </span>
        </div>
      )}

      {/* Top HUD (PS1 Survival Horror Style) */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-2 p-2.5 sm:p-3.5">
        {/* Left: Compact EKG Condition + Room Plaque */}
        <div className="pointer-events-auto flex items-stretch gap-1.5">
          <div className="ps1-frame p-1">
            <Ps1EkgMonitor hp={hp} compact />
          </div>
          <div className="hidden sm:flex ps1-frame px-3 py-1 flex-col justify-center">
            <span className="ps1-zh text-sm font-bold text-emerald-300 leading-tight">
              {currentRoom.nameNative}
            </span>
            <span className="ps1-body text-xs text-zinc-200 leading-tight">
              {currentRoom.namePt}
            </span>
          </div>
        </div>

        {/* Right: Weapon + Ammo + Map + Flashlight + System Controls */}
        <div className="pointer-events-auto flex items-stretch gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.triggerTouchAction("cycleWeapon")}
            className="ps1-frame px-3 py-1 flex items-center gap-2 text-left hover:border-emerald-400/60 cursor-pointer"
            title="Trocar arma [R]"
          >
            <Crosshair
              className={`h-4 w-4 ${hasLaserSight && equippedWeapon !== "knife" ? "text-red-400" : "text-[#60a5fa]"}`}
            />
            <div className="leading-none">
              <div className="ps1-mono text-[10px] text-zinc-300">
                {WEAPON_SPECS[equippedWeapon].namePt.toUpperCase()}
                {hasLaserSight && equippedWeapon !== "knife" ? " · LASER" : ""}
              </div>
              <div className="ps1-mono text-sm font-bold text-[#60a5fa]">
                {equippedWeapon === "knife" ? "∞" : equippedWeapon === "shotgun" ? `${shotgunAmmo} 12G` : `${ammo} 9mm`}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setGamePhase(phase === "map" ? "exploring" : "map")}
            className="ps1-btn px-2.5 py-1.5 ps1-mono text-xs text-emerald-300 flex items-center gap-1 cursor-pointer"
            title="Mapa [M]"
          >
            <MapIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Mapa</span>
          </button>
          <div className="ps1-frame px-3 py-1 flex items-center gap-2">
            <Flashlight
              className={`h-4 w-4 ${
                flashlightOn ? "text-amber-300" : "text-zinc-500"
              }`}
            />
            <div className="leading-none">
              <div className="ps1-mono text-[10px] text-zinc-300">
                {flashlightOn ? "ON" : "OFF"}
              </div>
              <div
                className={`ps1-mono text-sm font-bold ${
                  battery <= 20 ? "text-red-400" : "text-emerald-300"
                }`}
              >
                {battery}%
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              audioRef.current?.setMuted(next);
            }}
            className="ps1-btn px-2.5 py-1.5 text-zinc-200 cursor-pointer"
            title={muted ? "Ativar som" : "Mutar som"}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:flex ps1-btn px-2.5 py-1.5 items-center text-zinc-200 cursor-pointer"
            title="Tela cheia"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setGamePhase(phase === "paused" ? "exploring" : "paused")}
            className="ps1-btn px-3 py-1.5 ps1-body text-xs sm:text-sm font-semibold text-zinc-100 flex items-center gap-1.5 cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" /> Menu
          </button>
        </div>
      </div>

      {/* Debug Panel (?debug=1) */}
      {isDebug && (
        <div className="fixed left-3 top-16 z-30 rounded border border-amber-500/60 bg-black/85 p-2.5 font-mono text-[11px] text-amber-200">
          <div className="font-bold text-amber-400 mb-1">
            DEBUG · Room: {currentRoomId} · Cam: {activeCamId} · ({debugPos.x}, {debugPos.z})
          </div>
          <div className="flex flex-wrap gap-1 mb-1">
            {episode.rooms.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => sceneCtxRef.current?.loadRoom(r.id, { x: 0, z: 0, yaw: 0 })}
                className="rounded bg-zinc-800 px-1.5 py-0.5 hover:bg-amber-600/40"
              >
                {r.id}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                forcedCamRef.current = null;
                setForcedCamId(null);
              }}
              className={`rounded px-1.5 py-0.5 ${!forcedCamId ? "bg-emerald-700" : "bg-zinc-800"}`}
            >
              Auto
            </button>
            {currentRoom.cameras.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  forcedCamRef.current = c.id;
                  setForcedCamId(c.id);
                }}
                className={`rounded px-1.5 py-0.5 ${forcedCamId === c.id ? "bg-amber-600" : "bg-zinc-800"}`}
              >
                {c.id}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Toast Message */}
      {toastMsg && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-30 -translate-x-1/2 ps1-frame px-4 py-2 ps1-body text-sm sm:text-base font-medium text-[#4ade80]">
          <span className="mr-1.5 ps1-blink">▶</span>
          {toastMsg}
        </div>
      )}

      {/* Bottom Interaction Prompt + Control Legend */}
      {phase === "exploring" && (
        <div className="pointer-events-none fixed bottom-3 left-0 right-0 z-20 flex flex-col items-center gap-2 px-4">
          {prompt && (
            <button
              type="button"
              onClick={() => inputRef.current?.triggerTouchAction("interact")}
              className="pointer-events-auto ps1-frame flex items-center gap-2.5 px-4 py-2.5 ps1-body text-sm sm:text-base font-medium text-zinc-100 hover:brightness-110 cursor-pointer"
            >
              <span className="text-[#4ade80] ps1-blink">▶</span>
              <span className="ps1-frame-inset px-2.5 py-0.5 ps1-mono text-xs sm:text-sm font-bold text-[#4ade80]">
                {getPromptGlyph("interact", device)}
              </span>
              <span>{prompt.label}</span>
            </button>
          )}
          <div className="hidden md:flex items-center gap-3 ps1-frame-inset px-3 py-1 ps1-mono text-xs text-zinc-300">
            <span>Mover: WASD</span>
            <span>Mirar: {getPromptGlyph("aim", device)}</span>
            <span>Atirar: {getPromptGlyph("shoot", device)}</span>
            <span>Bolsa: {getPromptGlyph("inventory", device)}</span>
            <span>Lanterna: {getPromptGlyph("flashlight", device)}</span>
          </div>
        </div>
      )}

      {/* Mobile Touch Controls (visible on small screens during exploring) */}
      {phase === "exploring" && (
        <div className="md:hidden fixed bottom-4 left-3 right-3 z-20 flex items-end justify-between pointer-events-none">
          {/* Simple D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              onTouchStart={() => {
                if (inputRef.current) inputRef.current.touchMoveY = -1;
              }}
              onTouchEnd={() => {
                if (inputRef.current) inputRef.current.touchMoveY = 0;
              }}
              className="h-11 w-11 rounded bg-zinc-900/80 border border-zinc-600 text-white active:bg-emerald-700"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => {
                if (inputRef.current) inputRef.current.touchMoveX = -1;
              }}
              onTouchEnd={() => {
                if (inputRef.current) inputRef.current.touchMoveX = 0;
              }}
              className="h-11 w-11 rounded bg-zinc-900/80 border border-zinc-600 text-white active:bg-emerald-700"
            >
              ◀
            </button>
            <button
              type="button"
              onTouchStart={() => {
                if (inputRef.current) inputRef.current.touchMoveY = 1;
              }}
              onTouchEnd={() => {
                if (inputRef.current) inputRef.current.touchMoveY = 0;
              }}
              className="h-11 w-11 rounded bg-zinc-900/80 border border-zinc-600 text-white active:bg-emerald-700"
            >
              ▼
            </button>
            <button
              type="button"
              onTouchStart={() => {
                if (inputRef.current) inputRef.current.touchMoveX = 1;
              }}
              onTouchEnd={() => {
                if (inputRef.current) inputRef.current.touchMoveX = 0;
              }}
              className="h-11 w-11 rounded bg-zinc-900/80 border border-zinc-600 text-white active:bg-emerald-700"
            >
              ▶
            </button>
          </div>

          {/* Action Buttons */}
          <div className="pointer-events-auto grid grid-cols-2 gap-1.5 font-mono text-xs">
            <button
              type="button"
              onTouchStart={() => {
                if (inputRef.current) inputRef.current.touchAim = true;
              }}
              onTouchEnd={() => {
                if (inputRef.current) inputRef.current.touchAim = false;
              }}
              className="rounded border border-amber-500/60 bg-zinc-900/85 px-3 py-2.5 text-amber-200 active:bg-amber-700"
            >
              Mirar
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.triggerTouchAction("shoot")}
              className="rounded border border-red-500/60 bg-zinc-900/85 px-3 py-2.5 text-red-200 active:bg-red-700"
            >
              Atirar
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.triggerTouchAction("inventory")}
              className="rounded border border-zinc-600 bg-zinc-900/85 px-3 py-2.5 text-zinc-200"
            >
              Bolsa
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.triggerTouchAction("interact")}
              className="rounded border border-emerald-500/70 bg-emerald-950/90 px-3 py-2.5 font-bold text-emerald-200"
            >
              Ação
            </button>
          </div>
        </div>
      )}

      {/* READING OVERLAY (Documents, Notes & Signs — danger frozen) */}
      {phase === "reading" && (activeDoc || activeSign) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-3 sm:p-4 overflow-y-auto">
          <div
            className={`w-full max-w-2xl p-5 sm:p-6 ${
              activeDoc ? "ps1-file-paper" : "ps1-frame"
            }`}
          >
            <div className="flex items-start justify-between gap-3 border-b border-zinc-700/70 pb-3">
              <div>
                <p className="ps1-mono text-xs uppercase tracking-[0.2em] text-amber-400">
                  {activeDoc
                    ? activeDoc.isSecret
                      ? "SECRET FILE // ARQUIVO SECRETO"
                      : "CASE FILE // DOCUMENTO"
                    : activeSign?.style === "warning"
                    ? "WARNING SIGN // AVISO"
                    : activeSign?.style === "exit"
                    ? "EXIT SIGN // SAÍDA"
                    : "PLAQUE // PLACA NO AMBIENTE"}
                </p>
                <h2 className="mt-1 ps1-zh text-xl sm:text-2xl font-bold text-amber-100">
                  {activeDoc
                    ? `${activeDoc.titleNative}`
                    : activeSign?.text}
                  {activeDoc && (
                    <span className="ps1-body text-base sm:text-lg font-medium text-zinc-200 ml-2">
                      — {activeDoc.titlePt}
                    </span>
                  )}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveDoc(null);
                  setActiveSign(null);
                  setInspectedToken(null);
                  setGamePhase("exploring");
                }}
                className="ps1-btn px-3.5 py-1.5 ps1-mono text-xs sm:text-sm text-zinc-100 cursor-pointer shrink-0"
              >
                Fechar [Esc]
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-2xl sm:text-3xl text-zinc-100">
              {activeDoc ? (
                activeDoc.lines.map((line, i) => (
                  <div key={i} className="space-y-1.5 border-b border-zinc-800/40 pb-2.5 last:border-none">
                    <div className="flex items-start justify-between gap-3">
                      <InteractiveTokenLine
                        tokens={line.tokens}
                        adapter={adapter}
                        onInspectToken={handleInspectToken}
                        className="ps1-zh leading-relaxed"
                      />
                      <button
                        type="button"
                        onClick={() => handleSpeak(line.text)}
                        className="ps1-btn shrink-0 p-2 text-zinc-200 cursor-pointer"
                        title="Ouvir frase"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    {showTranslation && (
                      <p className="ps1-body text-base text-amber-200/90 leading-relaxed">
                        {line.translationPt}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                activeSign && (
                  <div className="ps1-frame-inset p-4 flex items-center justify-between gap-3">
                    <InteractiveTokenLine
                      tokens={activeSign.tokens}
                      adapter={adapter}
                      onInspectToken={handleInspectToken}
                      className="ps1-zh text-2xl sm:text-3xl text-amber-200 leading-relaxed"
                    />
                    <button
                      type="button"
                      onClick={() => handleSpeak(activeSign.text)}
                      className="ps1-btn p-2.5 text-zinc-200 cursor-pointer shrink-0"
                      title="Ouvir placa"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="ps1-body text-zinc-300">
                Toque em qualquer palavra para inspecionar (conta no Rank).
              </span>
              {activeDoc && (
                <button
                  type="button"
                  onClick={() => {
                    if (!showTranslation) simRef.current.hintsUsed += 2;
                    setShowTranslation((v) => !v);
                  }}
                  className="ps1-btn px-3 py-1.5 ps1-mono text-xs text-[#4ade80] cursor-pointer"
                >
                  {showTranslation ? "Ocultar tradução" : "Ver tradução (+2 dicas)"}
                </button>
              )}
            </div>

            <MiniWordInspector
              token={inspectedToken}
              onClose={() => setInspectedToken(null)}
              onSpeak={handleSpeak}
            />
          </div>
        </div>
      )}

      {/* DIALOGUE OVERLAY (Classic RE1/PS1 Bottom Box) */}
      {phase === "dialogue" && activeDialogueNode && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-2.5 sm:p-5">
          <div className="mx-auto max-w-2xl">
            {/* Perched Speaker Nameplate */}
            <div className="flex items-end justify-between px-1">
              <div className="ps1-metal-bar px-3.5 py-1">
                <span className="ps1-serif text-sm sm:text-base font-bold uppercase tracking-widest text-amber-300">
                  {activeDialogueNode.speakerName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSpeak(activeDialogueNode.text, activeDialogueNode.audioUrl)}
                className="ps1-btn flex items-center gap-1.5 px-3 py-1.5 ps1-mono text-xs text-zinc-100 cursor-pointer"
              >
                <Volume2 className="h-4 w-4 text-[#4ade80]" /> Ouvir
              </button>
            </div>

            <div className="ps1-frame p-4 sm:p-5">
              <div className="text-2xl sm:text-3xl text-white">
                <InteractiveTokenLine
                  tokens={activeDialogueNode.tokens}
                  adapter={adapter}
                  onInspectToken={handleInspectToken}
                  className="ps1-zh leading-relaxed"
                />
              </div>

              <MiniWordInspector
                token={inspectedToken}
                onClose={() => setInspectedToken(null)}
                onSpeak={handleSpeak}
              />

              <div className="mt-4 flex flex-col gap-2">
                {activeDialogueNode.choices && activeDialogueNode.choices.length > 0 ? (
                  activeDialogueNode.choices.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleDialogueChoice(idx)}
                      className="ps1-btn group px-3.5 py-2.5 text-left ps1-zh text-lg sm:text-xl text-zinc-100 hover:text-[#4ade80] flex items-center gap-2.5 cursor-pointer"
                    >
                      <span className="ps1-mono text-sm text-[#4ade80] ps1-blink">▶</span>
                      <span className="ps1-mono text-sm text-zinc-300">[{idx + 1}]</span>
                      <span>{ch.text}</span>
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (activeDialogueNode.setsFlag) simRef.current.flags.add(activeDialogueNode.setsFlag);
                      if (activeDialogueNode.nextNodeId && activeDialogue) {
                        const nextNode = activeDialogue.def.nodes.find((n) => n.id === activeDialogueNode.nextNodeId);
                        if (nextNode) {
                          recordEncounteredTokens(nextNode.tokens);
                          audioRef.current?.speakText(nextNode.text, episode.language, nextNode.audioUrl);
                        }
                        setActiveDialogue({ def: activeDialogue.def, nodeId: activeDialogueNode.nextNodeId });
                      } else {
                        setActiveDialogue(null);
                        setInspectedToken(null);
                        setGamePhase("exploring");
                      }
                    }}
                    className="ps1-btn self-end px-4 py-2 ps1-body text-sm sm:text-base font-semibold text-zinc-100 flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-[#4ade80] ps1-blink">▶</span> Continuar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RETRO RE1 MAP OVERLAY */}
      {phase === "map" && (
        <RetroMapModal
          episode={episode}
          currentRoomId={currentRoomId}
          visitedRooms={new Set(visitedRoomIds)}
          unlockedDoors={simRef.current.unlockedDoors}
          solvedPuzzles={simRef.current.solvedPuzzles}
          onClose={() => setGamePhase("exploring")}
        />
      )}

      {/* PUZZLE OVERLAY (Electronic Keypad / Lock Panel) */}
      {phase === "puzzle" && activePuzzle && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-md ps1-frame p-4 sm:p-5">
            <div className="ps1-metal-bar -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 mb-4 px-4 py-2 flex items-center justify-between">
              <h2 className="ps1-serif text-sm font-bold tracking-wider text-amber-300 uppercase">
                {activePuzzle.titlePt}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActivePuzzle(null);
                  setGamePhase("exploring");
                }}
                className="ps1-btn px-2 py-0.5 ps1-mono text-[11px] text-zinc-200 cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="text-lg text-white">
              <InteractiveTokenLine
                tokens={activePuzzle.promptTokens}
                adapter={adapter}
                onInspectToken={handleInspectToken}
                className="ps1-zh"
              />
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
              {activePuzzle.solutionIds.map((_, idx) => {
                const chosen = activePuzzle.options.find((o) => o.id === puzzleSelection[idx]);
                return (
                  <div
                    key={idx}
                    className="ps1-frame-inset flex h-14 w-14 items-center justify-center ps1-zh text-2xl font-bold text-[#4ade80]"
                  >
                    {chosen ? chosen.labelNative : "_"}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {activePuzzle.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePuzzleOption(opt.id)}
                  className="ps1-btn py-3 ps1-zh text-2xl font-bold text-white hover:text-[#4ade80] cursor-pointer"
                >
                  {opt.labelNative}
                </button>
              ))}
            </div>

            <MiniWordInspector
              token={inspectedToken}
              onClose={() => setInspectedToken(null)}
              onSpeak={handleSpeak}
            />
          </div>
        </div>
      )}

      {/* INVENTORY OVERLAY (RE2-Inspired FILE | MAP | ITEM | EXIT) */}
      {phase === "inventory" && (
        <Ps1InventoryModal
          episode={episode}
          adapter={adapter}
          hp={hp}
          ammo={ammo}
          battery={battery}
          flashlightOn={flashlightOn}
          currentRoomId={currentRoomId}
          inventory={inventory}
          readFileIds={Array.from(simRef.current.readFiles)}
          visitedRoomIds={visitedRoomIds}
          unlockedDoorIds={Array.from(simRef.current.unlockedDoors)}
          onClose={() => {
            setInspectedToken(null);
            setGamePhase("exploring");
          }}
          onUseItem={handleUseInventoryItem}
          onInspectToken={handleInspectToken}
          onSpeak={handleSpeak}
          inspectedToken={inspectedToken}
          onClearInspectedToken={() => setInspectedToken(null)}
        />
      )}

      {/* PAUSE MENU (PS1 System Options) */}
      {phase === "paused" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-md ps1-frame p-4 sm:p-5 space-y-4">
            <div className="ps1-metal-bar -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 px-4 py-2 flex items-center justify-between">
              <h2 className="ps1-serif text-sm font-bold tracking-widest text-zinc-100 uppercase">
                OPTIONS — {episode.titlePt}
              </h2>
              <span className="ps1-mono text-[10px] text-emerald-300">PAUSED</span>
            </div>

            <div className="space-y-2 text-sm">
              <button
                type="button"
                onClick={() => setTankControls((v) => !v)}
                className="w-full ps1-frame-inset flex items-center justify-between px-3 py-2 cursor-pointer"
              >
                <span className="ps1-serif text-zinc-200">Tank Controls (RE1 clássico)</span>
                <span className={`ps1-mono text-xs font-bold ${tankControls ? "text-[#4ade80]" : "text-zinc-500"}`}>
                  {tankControls ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setClassicRes((v) => !v)}
                className="w-full ps1-frame-inset flex items-center justify-between px-3 py-2 cursor-pointer"
              >
                <span className="ps1-serif text-zinc-200">Resolução PS1 (320×180)</span>
                <span className={`ps1-mono text-xs font-bold ${classicRes ? "text-[#4ade80]" : "text-zinc-500"}`}>
                  {classicRes ? "ON" : "OFF"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRumbleEnabled((v) => !v)}
                className="w-full ps1-frame-inset flex items-center justify-between px-3 py-2 cursor-pointer"
              >
                <span className="ps1-serif text-zinc-200">Vibração (Xbox/PS5)</span>
                <span className={`ps1-mono text-xs font-bold ${rumbleEnabled ? "text-[#4ade80]" : "text-zinc-500"}`}>
                  {rumbleEnabled ? "ON" : "OFF"}
                </span>
              </button>

              <div className="ps1-frame-inset flex items-center justify-between px-3 py-2">
                <span className="ps1-serif flex items-center gap-1.5 text-zinc-200">
                  <Shield className="h-4 w-4 text-[#4ade80]" /> Dificuldade
                </span>
                <select
                  value={profile.difficultyMode}
                  onChange={(e) => {
                    const next = {
                      ...profile,
                      difficultyMode: e.target.value as typeof profile.difficultyMode,
                    };
                    setProfile(next);
                    savePlayerMinigameProfile(next);
                  }}
                  className="bg-[#0b1128] border border-zinc-600 px-2 py-1 ps1-mono text-xs text-white"
                >
                  <option value="adaptive">Adaptativa (Tier {profile.difficultyTier})</option>
                  <option value="easy">Fácil</option>
                  <option value="normal">Padrão</option>
                  <option value="hard">Difícil</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => setGamePhase("exploring")}
                className="ps1-btn w-full py-2 ps1-serif text-sm font-bold text-[#4ade80] cursor-pointer"
              >
                <span className="ps1-blink mr-1.5">▶</span> Continuar Jogo
              </button>
              <button
                type="button"
                onClick={restartEpisode}
                className="ps1-btn w-full py-2 ps1-mono text-xs text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reiniciar Episódio
              </button>
              <Link
                href="/jogos"
                className="ps1-btn w-full py-2 text-center ps1-mono text-xs text-zinc-400 hover:text-white"
              >
                Sair para /jogos
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* DEATH SCREEN ("VOCÊ MORREU") */}
      {phase === "dead" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-b from-black via-red-950/90 to-black p-4">
          <div className="w-full max-w-md ps1-frame p-6 text-center space-y-5">
            <h2 className="ps1-serif text-4xl font-bold tracking-[0.22em] text-red-500">
              VOCÊ MORREU
            </h2>
            <p className="ps1-serif text-sm text-zinc-300 leading-relaxed">
              Dica: se ficar sem munição, procure o armário no corredor (
              <span className="ps1-zh text-[#4ade80] font-bold">藏</span>) para se esconder fora da vista do inimigo.
            </p>
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="button"
                onClick={retryCurrentRoom}
                className="ps1-btn-danger w-full py-2.5 ps1-serif text-sm font-bold cursor-pointer"
              >
                <span className="ps1-blink mr-1.5">▶</span> Tentar sala novamente (+1 morte no Rank)
              </button>
              <button
                type="button"
                onClick={restartEpisode}
                className="ps1-btn w-full py-2 ps1-mono text-xs text-zinc-200 cursor-pointer"
              >
                Reiniciar episódio do zero
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STORAGE BOX MODAL (Save Room Chest) */}
      {storageOpen && phase === "inventory" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
          <div className="ps1-panel w-full max-w-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-700 pb-2">
              <div>
                <h2 className="ps1-serif text-lg font-bold text-[#e6c875]">Baú de Itens (Save Room)</h2>
                <p className="ps1-mono text-[11px] text-zinc-400">
                  Guarde ou retire itens entre o inventário (6 slots) e o baú compartilhado.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStorageOpen(false);
                  setGamePhase("exploring");
                }}
                className="ps1-btn px-3 py-1.5 ps1-mono text-xs text-zinc-200 cursor-pointer"
              >
                Fechar
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <h3 className="ps1-mono text-xs font-bold text-zinc-300">
                  Inventário ({inventory.length}/6)
                </h3>
                {inventory.length === 0 ? (
                  <p className="ps1-mono text-xs text-zinc-500">Vazio</p>
                ) : (
                  <div className="space-y-1.5">
                    {inventory.map((slot) => {
                      const def = episode.items.find((i) => i.id === slot.itemId);
                      return (
                        <div
                          key={slot.itemId}
                          className="flex items-center justify-between border border-zinc-700 bg-zinc-900/70 px-2.5 py-1.5"
                        >
                          <span className="ps1-mono text-xs text-zinc-100">
                            {def?.nameNative ?? slot.itemId} ({def?.namePt ?? slot.itemId}) ×{slot.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDepositToBox(slot.itemId)}
                            className="ps1-btn px-2 py-0.5 ps1-mono text-[11px] text-amber-300 cursor-pointer"
                          >
                            Guardar →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="ps1-mono text-xs font-bold text-zinc-300">
                  Baú ({storageBox.length} tipos)
                </h3>
                {storageBox.length === 0 ? (
                  <p className="ps1-mono text-xs text-zinc-500">Nenhum item guardado</p>
                ) : (
                  <div className="space-y-1.5">
                    {storageBox.map((slot) => {
                      const def = episode.items.find((i) => i.id === slot.itemId);
                      return (
                        <div
                          key={slot.itemId}
                          className="flex items-center justify-between border border-zinc-700 bg-zinc-900/70 px-2.5 py-1.5"
                        >
                          <span className="ps1-mono text-xs text-zinc-100">
                            {def?.nameNative ?? slot.itemId} ({def?.namePt ?? slot.itemId}) ×{slot.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleWithdrawFromBox(slot.itemId)}
                            className="ps1-btn px-2 py-0.5 ps1-mono text-[11px] text-emerald-300 cursor-pointer"
                          >
                            ← Retirar
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY SCREEN (RE Results Screen) */}
      {phase === "victory" && victorySummary && (
        <div className="ps1-inventory-bg fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-4">
          <div className="w-full max-w-xl ps1-frame p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-700/80 pb-4">
              <div>
                <p className="ps1-mono text-[11px] uppercase tracking-[0.24em] text-[#4ade80]">
                  MISSION COMPLETE // EPISÓDIO CONCLUÍDO
                </p>
                <h2 className="ps1-serif text-2xl font-bold text-white mt-1">
                  {episode.titlePt}
                </h2>
              </div>
              <div className="ps1-inspect-green flex h-16 w-16 items-center justify-center ps1-serif text-4xl font-black text-[#4ade80]">
                {victorySummary.rank}
              </div>
            </div>

            <div className="ps1-file-paper p-3.5 text-sm text-zinc-200">
              <p className="ps1-mono text-[10px] uppercase tracking-widest text-amber-400">
                Revelação do Mistério
              </p>
              <p className="ps1-serif mt-1.5 leading-relaxed">{episode.revelationPt}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="ps1-frame-inset p-2.5">
                <div className="ps1-mono text-[10px] text-zinc-400 uppercase">Tempo</div>
                <div className="mt-0.5 ps1-mono text-base font-bold text-[#60a5fa]">
                  {Math.floor(victorySummary.elapsed / 60)}m {victorySummary.elapsed % 60}s
                </div>
              </div>
              <div className="ps1-frame-inset p-2.5">
                <div className="ps1-mono text-[10px] text-zinc-400 uppercase">Dicas</div>
                <div className="mt-0.5 ps1-mono text-base font-bold text-amber-300">
                  {victorySummary.hintsUsed}
                </div>
              </div>
              <div className="ps1-frame-inset p-2.5">
                <div className="ps1-mono text-[10px] text-zinc-400 uppercase">Mortes</div>
                <div className="mt-0.5 ps1-mono text-base font-bold text-red-400">
                  {victorySummary.deaths}
                </div>
              </div>
            </div>

            {victorySummary.words.length > 0 && (
              <div>
                <p className="ps1-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                  Palavras decifradas para sobreviver ({victorySummary.words.length})
                </p>
                <div className="ps1-frame-inset p-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                  {victorySummary.words.map((w) => (
                    <span
                      key={w.surface}
                      className="border border-zinc-700/80 bg-[#0b1128] px-2 py-1 text-xs text-zinc-200"
                    >
                      <strong className="ps1-zh text-[#4ade80]">{w.surface}</strong>{" "}
                      {w.phonetic && <span className="ps1-mono text-zinc-400">{w.phonetic}</span>} ·{" "}
                      <span className="ps1-serif">{w.meaningPt}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={restartEpisode}
                className="ps1-btn flex-1 py-2.5 ps1-serif text-xs font-bold text-[#4ade80] cursor-pointer"
              >
                <span className="ps1-blink mr-1">▶</span> Jogar Novamente
              </button>
              <Link
                href={`/stories/${episode.storySlug}`}
                className="ps1-btn flex items-center justify-center gap-1.5 px-4 py-2.5 ps1-mono text-xs text-zinc-200"
              >
                <BookOpen className="h-3.5 w-3.5" /> Ler História
              </Link>
              <Link
                href="/revisar"
                className="ps1-btn px-4 py-2.5 ps1-mono text-xs text-zinc-200"
              >
                Revisar (SRS)
              </Link>
              <Link
                href="/jogos"
                className="ps1-btn px-4 py-2.5 ps1-mono text-xs text-zinc-400 hover:text-white"
              >
                /jogos
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

