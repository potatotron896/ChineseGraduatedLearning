"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Backpack,
  BatteryCharging,
  Crosshair,
  Eye,
  Heart,
  LogOut,
  Pause,
  RotateCcw,
  Save,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  DialogueDef,
  DialogueNode,
  DocumentDef,
  EnemyArchetype,
  EnemyDef,
  GamePhase,
  GameSaveState,
  GameTextToken,
  MinigameEpisode,
  MinigameRank,
  PuzzleDef,
  RoomDef,
  RoomProp,
  RoomSign,
  WeaponId,
} from "@/types/minigame";
import { getLanguageAdapter } from "@/lib/minigames/language-adapter";
import { MinigameAudioEngine } from "@/lib/minigames/audio-engine";
import {
  clearEpisodeSave,
  computeRank,
  getDifficultyMultipliers,
  loadEpisodeSave,
  loadPlayerMinigameProfile,
  persistEpisodeSave,
  recordEpisodeCompletion,
  syncEpisodeSaveToServer,
  updateProfileAfterRun,
} from "@/lib/minigames/storage";
import { InteractiveTokenLine, MiniWordInspector } from "./TokenInspectorBar";
import "./ps1-ui.css";

interface TopDownGameCanvasProps {
  episode: MinigameEpisode;
}

const PX_PER_METER = 56;
const PISTOL_DAMAGE = 20;
const KNIFE_DAMAGE = 16;
const SHOTGUN_DAMAGE = 52;

const ARCHETYPE_DEFAULTS: Record<EnemyArchetype, { hp: number; speed: number; damage: number; radius: number }> = {
  infected_walker: { hp: 60, speed: 1.55, damage: 18, radius: 0.34 },
  crawler: { hp: 35, speed: 2.35, damage: 14, radius: 0.28 },
  robot_stalker: { hp: 85, speed: 1.4, damage: 22, radius: 0.36 },
  alien_lurker: { hp: 50, speed: 2.05, damage: 18, radius: 0.3 },
};

interface EnemyRuntime {
  def: EnemyDef;
  x: number;
  z: number;
  yaw: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  radius: number;
  state: "idle" | "chase" | "searching" | "staggered" | "dead";
  stateTimer: number;
  attackCooldown: number;
  patrolIdx: number;
  rippleTimer: number;
}

interface BulletTracer {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  life: number;
}

interface Ripple {
  x: number;
  z: number;
  r: number;
  maxR: number;
  life: number;
  color: string;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function angleDiff(a: number, b: number): number {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function resolveCollision(room: RoomDef, x: number, z: number, radius: number): { x: number; z: number } {
  const hw = room.size.w / 2 - radius - 0.12;
  const hd = room.size.d / 2 - radius - 0.12;
  let nx = clamp(x, -hw, hw);
  let nz = clamp(z, -hd, hd);

  for (const prop of room.props) {
    const phw = prop.size.w / 2 + radius;
    const phd = prop.size.d / 2 + radius;
    const dx = nx - prop.pos.x;
    const dz = nz - prop.pos.z;
    if (Math.abs(dx) < phw && Math.abs(dz) < phd) {
      const ox = phw - Math.abs(dx);
      const oz = phd - Math.abs(dz);
      if (ox < oz) nx += dx >= 0 ? ox : -ox;
      else nz += dz >= 0 ? oz : -oz;
    }
  }
  return { x: nx, z: nz };
}

function hasLineOfSight(room: RoomDef, ax: number, az: number, bx: number, bz: number): boolean {
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = ax + (bx - ax) * t;
    const pz = az + (bz - az) * t;
    for (const prop of room.props) {
      if (prop.size.h < 1.1) continue;
      if (
        px >= prop.pos.x - prop.size.w / 2 &&
        px <= prop.pos.x + prop.size.w / 2 &&
        pz >= prop.pos.z - prop.size.d / 2 &&
        pz <= prop.pos.z + prop.size.d / 2
      ) {
        return false;
      }
    }
  }
  return true;
}

export function TopDownGameCanvas({ episode }: TopDownGameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<MinigameAudioEngine | null>(null);

  const adapter = useMemo(() => getLanguageAdapter(episode.language), [episode.language]);
  const [profile] = useState(() => loadPlayerMinigameProfile());
  const diff = useMemo(() => getDifficultyMultipliers(profile), [profile]);

  const [phase, setPhase] = useState<GamePhase>("intro");
  const phaseRef = useRef<GamePhase>("intro");
  const setGamePhase = useCallback((next: GamePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const [currentRoomId, setCurrentRoomId] = useState(episode.startRoomId);
  const [hp, setHp] = useState(100);
  const [ammo, setAmmo] = useState(episode.startingAmmo);
  const [shotgunAmmo, setShotgunAmmo] = useState(0);
  const [equippedWeapon, setEquippedWeapon] = useState<WeaponId>(episode.startingWeapon ? "pistol" : "knife");
  const [battery, setBattery] = useState(100);
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [muted, setMuted] = useState(false);
  const [damageFlash, setDamageFlash] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [inventory, setInventory] = useState<Array<{ itemId: string; quantity: number }>>([]);
  const [promptText, setPromptText] = useState<string | null>(null);

  // Modals
  const [activeDoc, setActiveDoc] = useState<DocumentDef | null>(null);
  const [activeSign, setActiveSign] = useState<RoomSign | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [inspectedToken, setInspectedToken] = useState<GameTextToken | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<DialogueDef | null>(null);
  const [activeDialogueNode, setActiveDialogueNode] = useState<DialogueNode | null>(null);
  const [activePuzzle, setActivePuzzle] = useState<PuzzleDef | null>(null);
  const [puzzleSelection, setPuzzleSelection] = useState<string[]>([]);
  const [puzzleError, setPuzzleError] = useState<string | null>(null);
  const [victorySummary, setVictorySummary] = useState<{
    rank: MinigameRank;
    elapsedSeconds: number;
    coins: number;
    words: GameTextToken[];
  } | null>(null);

  const simRef = useRef({
    roomId: episode.startRoomId,
    playerX: episode.startSpawn.x,
    playerZ: episode.startSpawn.z,
    aimAngle: 0, // angle in XZ screen space (radians)
    camX: episode.startSpawn.x,
    camZ: episode.startSpawn.z,
    hp: 100,
    ammo: episode.startingAmmo,
    shotgunAmmo: 0,
    equippedWeapon: (episode.startingWeapon ? "pistol" : "knife") as WeaponId,
    unlockedWeapons: (episode.startingWeapon ? ["knife", "pistol"] : ["knife"]) as WeaponId[],
    battery: 100,
    flashlightOn: true,
    shootCooldown: 0,
    muzzleFlash: 0,
    elapsedSeconds: 0,
    hintsUsed: 0,
    deaths: 0,
    damageTaken: 0,
    shotsFired: 0,
    hidingProp: null as RoomProp | null,
    roomGraceTimer: 1.4,
    inventory: [] as Array<{ itemId: string; quantity: number }>,
    collectedItems: new Set<string>(),
    unlockedDoors: new Set<string>(),
    solvedPuzzles: new Set<string>(),
    defeatedEnemies: new Set<string>(),
    readFiles: new Set<string>(),
    flags: new Set<string>(),
    encounteredWords: new Set<string>(),
    enemies: [] as EnemyRuntime[],
    tracers: [] as BulletTracer[],
    ripples: [] as Ripple[],
    rainDrops: Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 10 + Math.random() * 14,
    })),
  });

  const keysRef = useRef(new Set<string>());
  const mouseRef = useRef({ x: 0, y: 0, down: false, justClicked: false });

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);

  const trackWords = useCallback(
    (tokens?: string[]) => {
      if (!tokens) return;
      const resolved = adapter.resolveTokens(tokens);
      for (const found of resolved) {
        if (found.meaningPt) simRef.current.encounteredWords.add(found.surface);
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

  const spawnEnemiesForRoom = useCallback(
    (roomId: string) => {
      const s = simRef.current;
      s.enemies = episode.enemies
        .filter((e) => e.roomId === roomId && !s.defeatedEnemies.has(e.id))
        .map((e) => {
          const def = ARCHETYPE_DEFAULTS[e.archetype];
          const maxHp = e.hp ?? def.hp;
          return {
            def: e,
            x: e.spawn.x,
            z: e.spawn.z,
            yaw: 0,
            hp: maxHp,
            maxHp,
            speed: (e.speed ?? def.speed) * diff.enemySpeedMult,
            damage: Math.round((e.damage ?? def.damage) * diff.enemyDamageMult),
            radius: def.radius,
            state: "idle",
            stateTimer: 0,
            attackCooldown: 0,
            patrolIdx: 0,
            rippleTimer: 0.4,
          };
        });
    },
    [episode.enemies, diff]
  );

  const loadRoom = useCallback(
    (roomId: string, spawn: { x: number; z: number }) => {
      const s = simRef.current;
      s.roomId = roomId;
      s.playerX = spawn.x;
      s.playerZ = spawn.z;
      s.camX = spawn.x;
      s.camZ = spawn.z;
      s.hidingProp = null;
      s.roomGraceTimer = 1.4;
      s.tracers = [];
      s.ripples = [];
      setCurrentRoomId(roomId);
      spawnEnemiesForRoom(roomId);
    },
    [spawnEnemiesForRoom]
  );

  const buildSaveState = useCallback((): GameSaveState => {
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
        yaw: s.aimAngle,
        hp: s.hp,
        maxHp: 100,
        ammo: s.ammo,
        shotgunAmmo: s.shotgunAmmo,
        hasWeapon: s.unlockedWeapons.includes("pistol"),
        equippedWeapon: s.equippedWeapon,
        unlockedWeapons: s.unlockedWeapons,
        upgrades: [],
        battery: s.battery,
      },
      inventory: s.inventory,
      storageBox: [],
      worldFlags: {
        collectedItems: Array.from(s.collectedItems),
        unlockedDoors: Array.from(s.unlockedDoors),
        solvedPuzzles: Array.from(s.solvedPuzzles),
        defeatedEnemies: Array.from(s.defeatedEnemies),
        readFiles: Array.from(s.readFiles),
        heardRadios: [],
        customVars: Object.fromEntries(Array.from(s.flags).map((f) => [f, true])),
      },
      stats: {
        elapsedSeconds: s.elapsedSeconds,
        hintsUsed: s.hintsUsed,
        deaths: s.deaths,
        damageTaken: s.damageTaken,
        shotsFired: s.shotsFired,
        saveCount: 0,
      },
    };
  }, [episode.id, episode.episodeVersion, episode.language]);

  const triggerVictory = useCallback(() => {
    const s = simRef.current;
    const rank = computeRank({
      elapsedSeconds: s.elapsedSeconds,
      targetTimeSeconds: episode.targetTimeSeconds,
      hintsUsed: s.hintsUsed,
      deaths: s.deaths,
      damageTaken: s.damageTaken,
    });
    recordEpisodeCompletion({
      episodeId: episode.id,
      language: episode.language,
      rank,
      elapsedSeconds: s.elapsedSeconds,
      hintsUsed: s.hintsUsed,
    });
    updateProfileAfterRun({ deaths: s.deaths, hintsUsed: s.hintsUsed, rank });
    if (episode.saveMode === "save-room") clearEpisodeSave(episode.id);
    const words = adapter
      .resolveTokens(Array.from(s.encounteredWords))
      .filter((w) => Boolean(w.meaningPt));
    setVictorySummary({ rank, elapsedSeconds: s.elapsedSeconds, coins: episode.rewards.coins, words });
    setGamePhase("victory");
  }, [adapter, episode, setGamePhase]);

  const currentRoom = useMemo(
    () => episode.rooms.find((r) => r.id === currentRoomId) ?? episode.rooms[0],
    [episode.rooms, currentRoomId]
  );

  // Load saved game on mount if save-room
  useEffect(() => {
    spawnEnemiesForRoom(episode.startRoomId);
    if (episode.saveMode === "save-room") {
      const saved = loadEpisodeSave(episode);
      if (saved) {
        const s = simRef.current;
        const st = saved.save;
        s.hp = st.player.hp;
        s.ammo = st.player.ammo;
        s.battery = st.player.battery;
        s.inventory = st.inventory;
        s.collectedItems = new Set(st.worldFlags.collectedItems);
        s.unlockedDoors = new Set(st.worldFlags.unlockedDoors);
        s.solvedPuzzles = new Set(st.worldFlags.solvedPuzzles);
        s.defeatedEnemies = new Set(st.worldFlags.defeatedEnemies);
        s.readFiles = new Set(st.worldFlags.readFiles);
        s.flags = new Set(Object.keys(st.worldFlags.customVars));
        setHp(s.hp);
        setAmmo(s.ammo);
        setBattery(Math.round(s.battery));
        setInventory([...s.inventory]);
        loadRoom(st.player.roomId, { x: st.player.x, z: st.player.z });
        showToast("Save carregado da Máquina de Escrever.");
      }
    }
  }, [episode, loadRoom, showToast, spawnEnemiesForRoom]);

  // Nearest interactable finder
  const findNearestInteractable = useCallback(
    (room: RoomDef, px: number, pz: number) => {
      const s = simRef.current;
      let best: { kind: string; id: string; label: string; dist: number; payload?: unknown } | null = null;
      const consider = (kind: string, id: string, label: string, x: number, z: number, maxD: number, payload?: unknown) => {
        const d = Math.hypot(x - px, z - pz);
        if (d <= maxD && (!best || d < best.dist)) {
          best = { kind, id, label, dist: d, payload };
        }
      };

      for (const item of episode.items) {
        if (item.roomId === room.id && !s.collectedItems.has(item.id)) {
          consider("item", item.id, `Pegar ${item.namePt} (${item.nameNative})`, item.pos.x, item.pos.z, 1.35, item);
        }
      }
      for (const doc of episode.documents) {
        if (doc.roomId === room.id) {
          consider("doc", doc.id, `Ler ${doc.titlePt}`, doc.pos.x, doc.pos.z, 1.45, doc);
        }
      }
      for (const dlg of episode.dialogues || []) {
        if (dlg.roomId === room.id && dlg.pos && !(dlg.once && s.flags.has(`dlg:${dlg.id}`))) {
          consider("dialogue", dlg.id, "Conversar", dlg.pos.x, dlg.pos.z, 1.65, dlg);
        }
      }
      for (const puz of episode.puzzles) {
        if (puz.roomId === room.id && !s.solvedPuzzles.has(puz.id)) {
          consider("puzzle", puz.id, puz.titlePt, puz.pos.x, puz.pos.z, 1.5, puz);
        }
      }
      for (const sign of room.signs) {
        consider("sign", sign.id, `Ler placa (${sign.text})`, sign.pos.x, sign.pos.z, 1.6, sign);
      }
      for (const prop of room.props) {
        if (prop.hidingSpot) {
          consider("hide", prop.id, "Esconder-se no armário", prop.pos.x, prop.pos.z, 1.45, prop);
        }
      }
      if (room.isSaveRoom && room.savePointPos) {
        consider("save", "save-point", "Salvar na Máquina de Escrever", room.savePointPos.x, room.savePointPos.z, 1.5);
      }
      for (const door of room.doors) {
        consider("door", door.id, `Porta (${door.label ?? door.toRoomId})`, door.pos.x, door.pos.z, 1.55, door);
      }
      return best as { kind: string; id: string; label: string; dist: number; payload?: unknown } | null;
    },
    [episode]
  );

  const executeInteract = useCallback(() => {
    const s = simRef.current;
    const room = episode.rooms.find((r) => r.id === s.roomId) ?? episode.rooms[0];
    if (phaseRef.current === "hiding") {
      s.hidingProp = null;
      audioRef.current?.playSfx("hide");
      setGamePhase("exploring");
      return;
    }
    const hint = findNearestInteractable(room, s.playerX, s.playerZ);
    if (!hint) return;
    audioRef.current?.startAtmosphere(room.weather === "rain");

    if (hint.kind === "item") {
      const item = hint.payload as (typeof episode.items)[0];
      s.collectedItems.add(item.id);
      trackWords(item.nameTokens);
      audioRef.current?.playSfx("pickup");
      if (item.category === "ammo") {
        s.ammo += item.quantity ?? 6;
        setAmmo(s.ammo);
        showToast(`+${item.quantity ?? 6} munição 9mm`);
      } else if (item.category === "battery") {
        s.battery = Math.min(100, s.battery + (item.quantity ?? 40));
        setBattery(Math.round(s.battery));
        showToast(`Bateria recarregada (${Math.round(s.battery)}%)`);
      } else {
        const ex = s.inventory.find((i) => i.itemId === item.id);
        if (ex) ex.quantity += 1;
        else s.inventory.push({ itemId: item.id, quantity: 1 });
        setInventory([...s.inventory]);
        showToast(`Obtido: ${item.namePt}`);
      }
    } else if (hint.kind === "doc") {
      const doc = hint.payload as DocumentDef;
      s.readFiles.add(doc.id);
      if (doc.setsFlag) s.flags.add(doc.setsFlag);
      doc.lines.forEach((l) => trackWords(l.tokens));
      setActiveDoc(doc);
      setActiveSign(null);
      setShowTranslation(false);
      setInspectedToken(null);
      setGamePhase("reading");
    } else if (hint.kind === "sign") {
      const sign = hint.payload as RoomSign;
      trackWords(sign.tokens);
      setActiveSign(sign);
      setActiveDoc(null);
      setInspectedToken(null);
      setGamePhase("reading");
    } else if (hint.kind === "dialogue") {
      const dlg = hint.payload as DialogueDef;
      const start = dlg.nodes.find((n) => n.id === dlg.startNodeId);
      if (!start) return;
      s.flags.add(`dlg:${dlg.id}`);
      trackWords(start.tokens);
      setActiveDialogue(dlg);
      setActiveDialogueNode(start);
      setInspectedToken(null);
      setGamePhase("dialogue");
    } else if (hint.kind === "puzzle") {
      const puz = hint.payload as PuzzleDef;
      trackWords(puz.promptTokens);
      setActivePuzzle(puz);
      setPuzzleSelection([]);
      setPuzzleError(null);
      setGamePhase("puzzle");
    } else if (hint.kind === "hide") {
      s.hidingProp = hint.payload as RoomProp;
      audioRef.current?.playSfx("hide");
      setGamePhase("hiding");
    } else if (hint.kind === "save") {
      const state = buildSaveState();
      persistEpisodeSave(state);
      void syncEpisodeSaveToServer(state);
      audioRef.current?.playSfx("unlock");
      showToast("Progresso salvo na Máquina de Escrever.");
    } else if (hint.kind === "door") {
      const door = hint.payload as RoomDef["doors"][0];
      if (!s.unlockedDoors.has(door.id)) {
        if (door.lockedByPuzzleId && !s.solvedPuzzles.has(door.lockedByPuzzleId)) {
          audioRef.current?.playSfx("locked");
          showToast(door.lockedHintPt ?? "Trancada por um painel.");
          return;
        }
        if (door.lockedByFlag && !s.flags.has(door.lockedByFlag)) {
          audioRef.current?.playSfx("locked");
          showToast(door.lockedHintPt ?? "Ainda há algo pendente nesta área.");
          return;
        }
        if (door.lockedByItemId) {
          const has = s.inventory.some((sl) => sl.itemId === door.lockedByItemId);
          if (!has) {
            audioRef.current?.playSfx("locked");
            showToast(door.lockedHintPt ?? "Trancada.");
            return;
          }
          s.unlockedDoors.add(door.id);
          showToast("Destrancada!");
        } else {
          s.unlockedDoors.add(door.id);
        }
      }
      if (door.isExitGoal) {
        triggerVictory();
        return;
      }
      audioRef.current?.playSfx("door");
      loadRoom(door.toRoomId, { x: door.toSpawn.x, z: door.toSpawn.z });
    }
  }, [buildSaveState, episode, findNearestInteractable, loadRoom, setGamePhase, showToast, trackWords, triggerVictory]);

  // Main Input & 2D Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!lightCanvasRef.current) {
      lightCanvasRef.current = document.createElement("canvas");
    }
    const lightCanvas = lightCanvasRef.current;
    const lctx = lightCanvas.getContext("2d");

    const audio = new MinigameAudioEngine();
    audioRef.current = audio;

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      lightCanvas.width = w;
      lightCanvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (e.code === "Escape") {
        if (phaseRef.current === "exploring") setGamePhase("paused");
        else if (phaseRef.current === "paused") setGamePhase("exploring");
        else if (["reading", "inventory", "puzzle"].includes(phaseRef.current)) {
          setActiveDoc(null);
          setActiveSign(null);
          setActivePuzzle(null);
          setGamePhase("exploring");
        }
      }
      if (e.code === "KeyE" || e.code === "Space") {
        if (phaseRef.current === "exploring" || phaseRef.current === "hiding") executeInteract();
      }
      if (e.code === "KeyL" && phaseRef.current === "exploring") {
        simRef.current.flashlightOn = !simRef.current.flashlightOn;
        setFlashlightOn(simRef.current.flashlightOn);
        audio.playSfx("ui");
      }
      if (e.code === "KeyI" && (phaseRef.current === "exploring" || phaseRef.current === "inventory")) {
        setGamePhase(phaseRef.current === "inventory" ? "exploring" : "inventory");
      }
      if (e.code === "KeyR" && phaseRef.current === "exploring") {
        const s = simRef.current;
        if (s.unlockedWeapons.length > 1) {
          const nextW = s.equippedWeapon === "pistol" ? "knife" : "pistol";
          s.equippedWeapon = nextW;
          setEquippedWeapon(nextW);
          showToast(`Arma: ${nextW === "pistol" ? "Pistola 9mm" : "Faca Tática"}`);
        }
      }
      if (e.code === "KeyF" && phaseRef.current === "exploring") {
        mouseRef.current.justClicked = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keysRef.current.delete(e.code);
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && phaseRef.current === "exploring") {
        mouseRef.current.down = true;
        mouseRef.current.justClicked = true;
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) mouseRef.current.down = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    let last = performance.now();
    let hudTimer = 0;
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const s = simRef.current;
      const room = episode.rooms.find((r) => r.id === s.roomId) ?? episode.rooms[0];
      const cw = canvas.width;
      const ch = canvas.height;

      // Update aim angle toward mouse
      const playerScreenX = cw / 2 + (s.playerX - s.camX) * PX_PER_METER;
      const playerScreenY = ch / 2 + (s.playerZ - s.camZ) * PX_PER_METER;
      s.aimAngle = Math.atan2(mouseRef.current.y - playerScreenY, mouseRef.current.x - playerScreenX);

      // Exploring update
      if (phaseRef.current === "exploring") {
        s.elapsedSeconds += dt;
        if (s.flashlightOn && s.battery > 0) {
          s.battery = Math.max(0, s.battery - dt * 0.45 * diff.batteryDrainMult);
        }
        if (s.shootCooldown > 0) s.shootCooldown -= dt;
        if (s.muzzleFlash > 0) s.muzzleFlash -= dt;

        // Movement
        const keys = keysRef.current;
        let mx = 0;
        let mz = 0;
        if (keys.has("KeyW") || keys.has("ArrowUp")) mz -= 1;
        if (keys.has("KeyS") || keys.has("ArrowDown")) mz += 1;
        if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
        if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
        const mag = Math.hypot(mx, mz);
        if (mag > 0) {
          audio.startAtmosphere(room.weather === "rain");
          const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 4.3 : 2.85;
          const next = resolveCollision(room, s.playerX + (mx / mag) * speed * dt, s.playerZ + (mz / mag) * speed * dt, 0.3);
          s.playerX = next.x;
          s.playerZ = next.z;
        }

        // Smooth camera follow
        s.camX += (s.playerX - s.camX) * Math.min(1, dt * 8);
        s.camZ += (s.playerZ - s.camZ) * Math.min(1, dt * 8);

        // Shoot / Knife
        if (mouseRef.current.justClicked && s.shootCooldown <= 0) {
          mouseRef.current.justClicked = false;
          audio.startAtmosphere(room.weather === "rain");
          const isKnife = s.equippedWeapon === "knife";
          if (!isKnife && s.ammo <= 0) {
            audio.playSfx("empty");
            showToast("Sem munição! Aperte [R] para usar a Faca.");
            s.shootCooldown = 0.3;
          } else {
            if (!isKnife) {
              s.ammo -= 1;
              setAmmo(s.ammo);
              s.muzzleFlash = 0.08;
            }
            s.shotsFired += 1;
            s.shootCooldown = isKnife ? 0.38 : 0.34;
            audio.playSfx(isKnife ? "knife" : "shot");
            const range = isKnife ? 1.55 : 9.0;
            const spread = isKnife ? 0.65 : 0.22;
            const dmg = isKnife ? KNIFE_DAMAGE : PISTOL_DAMAGE;

            let hitX = s.playerX + Math.cos(s.aimAngle) * range;
            let hitZ = s.playerZ + Math.sin(s.aimAngle) * range;
            let bestEnemy: EnemyRuntime | null = null;
            let bestDist = range;

            for (const en of s.enemies) {
              if (en.state === "dead") continue;
              const dx = en.x - s.playerX;
              const dz = en.z - s.playerZ;
              const d = Math.hypot(dx, dz);
              const ang = Math.atan2(dz, dx);
              if (d <= bestDist && Math.abs(angleDiff(s.aimAngle, ang)) <= spread && hasLineOfSight(room, s.playerX, s.playerZ, en.x, en.z)) {
                bestDist = d;
                bestEnemy = en;
              }
            }
            if (bestEnemy) {
              hitX = bestEnemy.x;
              hitZ = bestEnemy.z;
              bestEnemy.hp -= dmg;
              audio.playSfx("hit");
              const push = resolveCollision(
                room,
                bestEnemy.x + Math.cos(s.aimAngle) * 0.45,
                bestEnemy.z + Math.sin(s.aimAngle) * 0.45,
                bestEnemy.radius
              );
              bestEnemy.x = push.x;
              bestEnemy.z = push.z;
              s.ripples.push({ x: bestEnemy.x, z: bestEnemy.z, r: 0.1, maxR: 0.7, life: 0.25, color: "#ef4444" });
              if (bestEnemy.hp <= 0) {
                bestEnemy.state = "dead";
                s.defeatedEnemies.add(bestEnemy.def.id);
              } else {
                bestEnemy.state = "staggered";
                bestEnemy.stateTimer = 0.35;
              }
            }
            if (!isKnife) {
              s.tracers.push({ x1: s.playerX, z1: s.playerZ, x2: hitX, z2: hitZ, life: 0.09 });
            }
          }
        }
        mouseRef.current.justClicked = false;

        // Prompt check
        const nearest = findNearestInteractable(room, s.playerX, s.playerZ);
        setPromptText(nearest ? nearest.label : null);
      }

      // Update enemies
      if (phaseRef.current === "exploring" || phaseRef.current === "hiding") {
        if (s.roomGraceTimer > 0) s.roomGraceTimer = Math.max(0, s.roomGraceTimer - dt);
        for (const en of s.enemies) {
          if (en.state === "dead") continue;
          if (en.attackCooldown > 0) en.attackCooldown -= dt;
          if (en.state === "staggered") {
            en.stateTimer -= dt;
            if (en.stateTimer <= 0) en.state = "chase";
            continue;
          }
          const dx = s.playerX - en.x;
          const dz = s.playerZ - en.z;
          const dist = Math.hypot(dx, dz);
          const detectRange = s.flashlightOn ? 6.5 : 3.2;

          if (phaseRef.current === "hiding") {
            en.state = "idle";
          } else if (s.roomGraceTimer <= 0 && dist < detectRange && hasLineOfSight(room, en.x, en.z, s.playerX, s.playerZ)) {
            en.state = "chase";
          }

          if (en.state === "chase") {
            en.yaw = Math.atan2(dz, dx);
            if (dist > 0.75) {
              const next = resolveCollision(
                room,
                en.x + (dx / dist) * en.speed * dt,
                en.z + (dz / dist) * en.speed * dt,
                en.radius
              );
              en.x = next.x;
              en.z = next.z;
            } else if (en.attackCooldown <= 0) {
              en.attackCooldown = 1.25;
              s.hp = Math.max(0, s.hp - en.damage);
              s.damageTaken += en.damage;
              setHp(s.hp);
              setDamageFlash(true);
              setTimeout(() => setDamageFlash(false), 180);
              audio.playSfx("hurt");
              if (s.hp <= 0) {
                s.deaths += 1;
                audio.playSfx("hurt");
                setGamePhase("dead");
              }
            }
          } else if (en.def.patrolPoints && en.def.patrolPoints.length > 0) {
            const pt = en.def.patrolPoints[en.patrolIdx % en.def.patrolPoints.length];
            const pdx = pt.x - en.x;
            const pdz = pt.z - en.z;
            const pd = Math.hypot(pdx, pdz);
            if (pd < 0.25) en.patrolIdx += 1;
            else {
              en.yaw = Math.atan2(pdz, pdx);
              const next = resolveCollision(
                room,
                en.x + (pdx / pd) * en.speed * 0.55 * dt,
                en.z + (pdz / pd) * en.speed * 0.55 * dt,
                en.radius
              );
              en.x = next.x;
              en.z = next.z;
            }
          }

          // Sound ripple
          en.rippleTimer -= dt;
          if (en.rippleTimer <= 0) {
            en.rippleTimer = en.state === "chase" ? 0.55 : 1.2;
            s.ripples.push({ x: en.x, z: en.z, r: 0.1, maxR: 1.1, life: 0.55, color: "rgba(248, 113, 113, 0.55)" });
          }
        }
      }

      // Update tracers & ripples
      s.tracers = s.tracers.filter((t) => {
        t.life -= dt;
        return t.life > 0;
      });
      s.ripples = s.ripples.filter((rp) => {
        rp.life -= dt;
        rp.r += dt * 1.8;
        return rp.life > 0;
      });

      // ================= RENDER 2D WORLD =================
      ctx.fillStyle = "#06080d";
      ctx.fillRect(0, 0, cw, ch);

      const toSX = (wx: number) => cw / 2 + (wx - s.camX) * PX_PER_METER;
      const toSY = (wz: number) => ch / 2 + (wz - s.camZ) * PX_PER_METER;

      const rw = room.size.w * PX_PER_METER;
      const rd = room.size.d * PX_PER_METER;
      const rx0 = toSX(-room.size.w / 2);
      const rz0 = toSY(-room.size.d / 2);

      // Floor by theme / outdoor
      const isOutdoor = room.environment === "outdoor";
      if (isOutdoor) {
        ctx.fillStyle = "#181b22";
        ctx.fillRect(rx0, rz0, rw, rd);
        ctx.fillStyle = "#c9a338";
        for (let wx = -room.size.w / 2 + 0.6; wx < room.size.w / 2 - 0.6; wx += 1.4) {
          ctx.fillRect(toSX(wx), toSY(-0.04), 0.7 * PX_PER_METER, 4);
        }
      } else {
        const floorColors: Record<string, [string, string]> = {
          old_apartment: ["#38281d", "#302218"],
          bookstore: ["#332217", "#2a1c12"],
          police_station: ["#252c36", "#1e242d"],
          hospital: ["#1e2f2b", "#182623"],
        };
        const [c1, c2] = floorColors[room.theme] ?? floorColors.old_apartment;
        const tileM = 1.0;
        const cols = Math.ceil(room.size.w / tileM);
        const rows = Math.ceil(room.size.d / tileM);
        for (let ix = 0; ix < cols; ix++) {
          for (let iz = 0; iz < rows; iz++) {
            ctx.fillStyle = (ix + iz) % 2 === 0 ? c1 : c2;
            ctx.fillRect(rx0 + ix * PX_PER_METER, rz0 + iz * PX_PER_METER, PX_PER_METER + 0.5, PX_PER_METER + 0.5);
          }
        }
      }

      // Room border / walls
      ctx.strokeStyle = isOutdoor ? "#334155" : "#64748b";
      ctx.lineWidth = isOutdoor ? 5 : 10;
      ctx.strokeRect(rx0, rz0, rw, rd);

      // Props
      for (const prop of room.props) {
        const px = toSX(prop.pos.x - prop.size.w / 2);
        const pz = toSY(prop.pos.z - prop.size.d / 2);
        const pw = prop.size.w * PX_PER_METER;
        const pd = prop.size.d * PX_PER_METER;
        ctx.fillStyle = prop.hidingSpot ? "#1e3a5f" : prop.preset === "crate" ? "#5c4328" : "#44362a";
        ctx.fillRect(px, pz, pw, pd);
        ctx.strokeStyle = prop.hidingSpot ? "#60a5fa" : "#1f1812";
        ctx.lineWidth = 2;
        ctx.strokeRect(px, pz, pw, pd);
        if (prop.hidingSpot) {
          ctx.fillStyle = "#93c5fd";
          ctx.font = "bold 11px monospace";
          ctx.fillText("ABRIGO", px + 4, pz + pd / 2 + 4);
        }
      }

      // Save Point & Storage Box
      if (room.isSaveRoom && room.savePointPos) {
        const sx = toSX(room.savePointPos.x);
        const sy = toSY(room.savePointPos.z);
        ctx.fillStyle = "#f59e0b";
        ctx.beginPath();
        ctx.arc(sx, sy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fef3c7";
        ctx.font = "bold 10px monospace";
        ctx.fillText("SAVE", sx - 13, sy - 16);
      }

      // Doors
      for (const door of room.doors) {
        const dx = toSX(door.pos.x);
        const dy = toSY(door.pos.z);
        const locked =
          !s.unlockedDoors.has(door.id) &&
          ((door.lockedByItemId && !s.inventory.some((sl) => sl.itemId === door.lockedByItemId)) ||
            (door.lockedByPuzzleId && !s.solvedPuzzles.has(door.lockedByPuzzleId)) ||
            (door.lockedByFlag && !s.flags.has(door.lockedByFlag)));

        ctx.fillStyle = door.isExitGoal ? "#38bdf8" : locked ? "#ef4444" : "#22c55e";
        ctx.fillRect(dx - 16, dy - 16, 32, 32);
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 2;
        ctx.strokeRect(dx - 16, dy - 16, 32, 32);
        if (door.label) {
          ctx.fillStyle = "#f8fafc";
          ctx.font = '13px "LXGW WenKai", sans-serif';
          ctx.fillText(door.label, dx - 12, dy - 20);
        }
      }

      // Items, Documents & Puzzles
      for (const item of episode.items) {
        if (item.roomId !== room.id || s.collectedItems.has(item.id)) continue;
        const ix = toSX(item.pos.x);
        const iy = toSY(item.pos.z);
        ctx.fillStyle = item.category === "key" ? "#facc15" : item.category === "ammo" ? "#fb923c" : "#4ade80";
        ctx.beginPath();
        ctx.arc(ix, iy, 8 + Math.sin(now * 0.006) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const doc of episode.documents) {
        if (doc.roomId !== room.id) continue;
        const dx = toSX(doc.pos.x);
        const dy = toSY(doc.pos.z);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(dx - 8, dy - 10, 16, 20);
        ctx.strokeStyle = "#78350f";
        ctx.strokeRect(dx - 8, dy - 10, 16, 20);
      }
      for (const puz of episode.puzzles) {
        if (puz.roomId !== room.id || s.solvedPuzzles.has(puz.id)) continue;
        const px = toSX(puz.pos.x);
        const py = toSY(puz.pos.z);
        ctx.fillStyle = "#a855f7";
        ctx.fillRect(px - 10, py - 10, 20, 20);
      }
      for (const dlg of episode.dialogues || []) {
        if (dlg.roomId !== room.id || !dlg.pos || (dlg.once && s.flags.has(`dlg:${dlg.id}`))) continue;
        const dx = toSX(dlg.pos.x);
        const dy = toSY(dlg.pos.z);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(dx, dy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e0f2fe";
        ctx.font = "bold 11px monospace";
        ctx.fillText("NPC", dx - 11, dy - 16);
      }

      // Enemies
      for (const en of s.enemies) {
        const ex = toSX(en.x);
        const ey = toSY(en.z);
        if (en.state === "dead") {
          ctx.fillStyle = "rgba(127, 29, 29, 0.45)";
          ctx.beginPath();
          ctx.arc(ex, ey, 14, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(en.yaw);
        ctx.fillStyle = en.def.archetype === "crawler" ? "#991b1b" : "#4d7c0f";
        ctx.beginPath();
        ctx.arc(0, 0, en.radius * PX_PER_METER, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(6, -5, 7, 3);
        ctx.fillRect(6, 2, 7, 3);
        ctx.restore();
      }

      // Player
      if (phaseRef.current !== "hiding") {
        const px = toSX(s.playerX);
        const py = toSY(s.playerZ);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(s.aimAngle);
        ctx.fillStyle = "#3b82f6";
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Weapon / hand
        ctx.fillStyle = s.equippedWeapon === "pistol" ? "#cbd5e1" : "#94a3b8";
        ctx.fillRect(10, -3, 14, 6);
        if (s.muzzleFlash > 0) {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(27, 0, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Tracers
      for (const t of s.tracers) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(toSX(t.x1), toSY(t.z1));
        ctx.lineTo(toSX(t.x2), toSY(t.z2));
        ctx.stroke();
      }

      // ================= 2D LIGHTING & FLASHLIGHT CONE =================
      if (lctx) {
        lctx.globalCompositeOperation = "source-over";
        lctx.clearRect(0, 0, cw, ch);
        lctx.fillStyle = isOutdoor ? "rgba(4, 7, 14, 0.78)" : "rgba(3, 5, 10, 0.88)";
        lctx.fillRect(0, 0, cw, ch);

        lctx.globalCompositeOperation = "destination-out";
        const px = toSX(s.playerX);
        const py = toSY(s.playerZ);

        // Soft personal aura
        const aura = lctx.createRadialGradient(px, py, 16, px, py, 110);
        aura.addColorStop(0, "rgba(0,0,0,0.95)");
        aura.addColorStop(1, "rgba(0,0,0,0)");
        lctx.fillStyle = aura;
        lctx.beginPath();
        lctx.arc(px, py, 110, 0, Math.PI * 2);
        lctx.fill();

        // Flashlight cone
        if (s.flashlightOn && s.battery > 0 && phaseRef.current !== "hiding") {
          const coneLen = 370;
          const spread = 0.44;
          const grad = lctx.createRadialGradient(px, py, 18, px, py, coneLen);
          grad.addColorStop(0, "rgba(0,0,0,0.98)");
          grad.addColorStop(0.7, "rgba(0,0,0,0.65)");
          grad.addColorStop(1, "rgba(0,0,0,0)");
          lctx.fillStyle = grad;
          lctx.beginPath();
          lctx.moveTo(px, py);
          lctx.arc(px, py, coneLen, s.aimAngle - spread, s.aimAngle + spread);
          lctx.closePath();
          lctx.fill();
        }

        // Save point light pool
        if (room.isSaveRoom && room.savePointPos) {
          const sx = toSX(room.savePointPos.x);
          const sy = toSY(room.savePointPos.z);
          const sg = lctx.createRadialGradient(sx, sy, 10, sx, sy, 140);
          sg.addColorStop(0, "rgba(0,0,0,0.9)");
          sg.addColorStop(1, "rgba(0,0,0,0)");
          lctx.fillStyle = sg;
          lctx.beginPath();
          lctx.arc(sx, sy, 140, 0, Math.PI * 2);
          lctx.fill();
        }

        ctx.drawImage(lightCanvas, 0, 0);
      }

      // Sound ripples drawn OVER darkness (Darkwood style!)
      for (const rp of s.ripples) {
        ctx.strokeStyle = rp.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(toSX(rp.x), toSY(rp.z), rp.r * PX_PER_METER, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rain overlay
      if (room.weather === "rain") {
        ctx.strokeStyle = "rgba(148, 197, 255, 0.32)";
        ctx.lineWidth = 1.2;
        for (const drop of s.rainDrops) {
          drop.y += dt * 1.15;
          drop.x -= dt * 0.15;
          if (drop.y > 1) drop.y = 0;
          if (drop.x < 0) drop.x = 1;
          const dx = drop.x * cw;
          const dy = drop.y * ch;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx - 3, dy + drop.len);
          ctx.stroke();
        }
      }

      hudTimer -= dt;
      if (hudTimer <= 0) {
        hudTimer = 0.18;
        setBattery(Math.round(s.battery));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      audio.dispose();
    };
  }, [diff, episode, executeInteract, findNearestInteractable, setGamePhase, showToast]);

  const handleDialogueChoice = (choiceIdx: number) => {
    if (!activeDialogue || !activeDialogueNode?.choices) return;
    const choice = activeDialogueNode.choices[choiceIdx];
    if (!choice) return;
    const s = simRef.current;
    if (choice.setsFlag) s.flags.add(choice.setsFlag);
    if (choice.wrongAnswerPenalty?.batteryLoss) {
      s.battery = Math.max(0, s.battery - choice.wrongAnswerPenalty.batteryLoss);
      setBattery(Math.round(s.battery));
      audioRef.current?.playSfx("locked");
    } else {
      audioRef.current?.playSfx("ui");
    }
    if (!choice.nextNodeId) {
      setActiveDialogue(null);
      setActiveDialogueNode(null);
      setGamePhase("exploring");
      return;
    }
    const next = activeDialogue.nodes.find((n) => n.id === choice.nextNodeId);
    if (!next) {
      setActiveDialogue(null);
      setActiveDialogueNode(null);
      setGamePhase("exploring");
      return;
    }
    trackWords(next.tokens);
    setActiveDialogueNode(next);
  };

  const handlePuzzleOption = (optId: string) => {
    if (!activePuzzle) return;
    const next = [...puzzleSelection, optId];
    setPuzzleSelection(next);
    if (next.length >= activePuzzle.solutionIds.length) {
      const ok = activePuzzle.solutionIds.every((id, idx) => next[idx] === id);
      if (ok) {
        const s = simRef.current;
        s.solvedPuzzles.add(activePuzzle.id);
        if (activePuzzle.unlocksDoorId) s.unlockedDoors.add(activePuzzle.unlocksDoorId);
        audioRef.current?.playSfx("unlock");
        showToast("Tranca aberta!");
        setActivePuzzle(null);
        setGamePhase("exploring");
      } else {
        audioRef.current?.playSfx("locked");
        setPuzzleError("Sequência incorreta. Tente novamente.");
        setPuzzleSelection([]);
      }
    }
  };

  const handleUseInventoryItem = (itemId: string) => {
    const item = episode.items.find((i) => i.id === itemId);
    if (!item || item.category !== "heal") return;
    const s = simRef.current;
    if (s.hp >= 100) {
      showToast("HP já está cheio.");
      return;
    }
    s.hp = Math.min(100, s.hp + (item.quantity ?? 50));
    setHp(s.hp);
    const slot = s.inventory.find((sl) => sl.itemId === itemId);
    if (slot) {
      slot.quantity -= 1;
      if (slot.quantity <= 0) s.inventory = s.inventory.filter((sl) => sl.itemId !== itemId);
    }
    setInventory([...s.inventory]);
    audioRef.current?.playSfx("pickup");
  };

  return (
    <div className="ps1-ui-root relative h-[100dvh] w-full overflow-hidden bg-black select-none">
      <canvas ref={canvasRef} className="block h-full w-full cursor-crosshair" />

      {damageFlash && <div className="pointer-events-none fixed inset-0 bg-red-700/35" />}

      {/* Top HUD */}
      <div className="pointer-events-none fixed top-0 left-0 right-0 z-20 flex items-center justify-between gap-2 p-3">
        <div className="flex items-center gap-3 rounded-lg border border-zinc-700/70 bg-black/75 px-3 py-2 backdrop-blur-sm">
          <div>
            <div className="ps1-zh text-sm text-emerald-300">{currentRoom.nameNative}</div>
            <div className="text-xs text-zinc-300">{currentRoom.namePt}</div>
          </div>
          <div className="h-6 w-px bg-zinc-700" />
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <Heart className="h-3.5 w-3.5 text-emerald-400" />
            <span className={hp <= 35 ? "text-red-400 font-bold" : "text-zinc-100"}>{hp}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <Crosshair className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-zinc-100">
              {equippedWeapon === "pistol" ? `9mm: ${ammo}` : "Faca"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <BatteryCharging className="h-3.5 w-3.5 text-cyan-400" />
            <span className={battery <= 20 ? "text-red-400" : "text-zinc-100"}>{battery}%</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setGamePhase(phase === "inventory" ? "exploring" : "inventory")}
            className="rounded-lg border border-zinc-700 bg-black/80 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-emerald-500/60 flex items-center gap-1.5 cursor-pointer"
          >
            <Backpack className="h-3.5 w-3.5 text-emerald-400" /> Bolsa ({inventory.length})
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              audioRef.current?.setMuted(next);
            }}
            className="rounded-lg border border-zinc-700 bg-black/80 p-2 text-zinc-200 cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setGamePhase(phase === "paused" ? "exploring" : "paused")}
            className="rounded-lg border border-zinc-700 bg-black/80 px-3 py-2 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" /> Menu
          </button>
        </div>
      </div>

      {/* Bottom Prompt */}
      {phase === "exploring" && promptText && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-lg border border-emerald-500/50 bg-black/85 px-4 py-2 text-sm text-emerald-200 shadow-lg">
          <span className="mr-2 rounded bg-emerald-600/40 px-2 py-0.5 font-mono text-xs font-bold text-white">E</span>
          {promptText}
        </div>
      )}

      {/* Hiding Banner */}
      {phase === "hiding" && (
        <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-lg border border-cyan-500/60 bg-black/90 px-4 py-2 text-sm text-cyan-200 flex items-center gap-2">
          <Eye className="h-4 w-4" /> Escondido no armário — aperte [E] para sair
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-30 -translate-x-1/2 rounded-lg border border-emerald-500/50 bg-black/90 px-4 py-2 text-sm text-emerald-300">
          {toastMsg}
        </div>
      )}

      {/* Intro */}
      {phase === "intro" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-lg wendu-reading-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-700/60 pb-3">
              <span className="font-mono text-xs uppercase tracking-widest text-emerald-400">
                TOP-DOWN 2D · HSK {episode.level}
              </span>
              <span className="ps1-zh text-lg text-amber-200">{episode.titleNative}</span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-100">{episode.titlePt}</h1>
            <p className="text-sm text-zinc-300 leading-relaxed">{episode.subtitlePt}</p>
            <div className="rounded-lg border border-zinc-700/60 bg-zinc-900/70 p-3.5 text-xs sm:text-sm space-y-1.5">
              <div className="font-semibold text-amber-300">Mistério:</div>
              <p className="text-zinc-200">{episode.mysteryQuestionPt}</p>
            </div>
            <div className="text-xs font-mono text-zinc-400">
              Controles: WASD mover · Shift correr · Mouse mirar lanterna/arma · Clique Esq. atirar · E interagir · L lanterna · R trocar arma
            </div>
            <button
              type="button"
              onClick={() => setGamePhase("exploring")}
              className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500 cursor-pointer"
            >
              ▶ Começar em Top-Down 2D
            </button>
          </div>
        </div>
      )}

      {/* Reading Modal */}
      {phase === "reading" && (activeDoc || activeSign) && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl p-6 sm:p-8 wendu-reading-card">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-700/60 pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-widest text-amber-400">
                  {activeDoc ? "DOCUMENTO" : "PLACA"}
                </p>
                <h2 className="mt-1 flex items-baseline gap-2">
                  <span className="ps1-zh text-2xl text-amber-200">
                    {activeDoc ? activeDoc.titleNative : activeSign?.text}
                  </span>
                  {activeDoc && <span className="text-sm text-zinc-400">— {activeDoc.titlePt}</span>}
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
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-1.5 font-mono text-xs text-zinc-200 cursor-pointer"
              >
                Fechar [Esc]
              </button>
            </div>
            <div className="mt-5 space-y-4 text-[26px] sm:text-[30px] text-zinc-100">
              {activeDoc ? (
                activeDoc.lines.map((line, i) => (
                  <div key={i} className="space-y-2 border-b border-zinc-800/70 pb-3 last:border-none">
                    <div className="flex items-start justify-between gap-3">
                      <InteractiveTokenLine
                        tokens={line.tokens}
                        adapter={adapter}
                        onInspectToken={handleInspectToken}
                        className="ps1-zh"
                      />
                      <button
                        type="button"
                        onClick={() => handleSpeak(line.text)}
                        className="rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-300 cursor-pointer shrink-0"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    </div>
                    {showTranslation && <p className="text-sm text-amber-200/85">{line.translationPt}</p>}
                  </div>
                ))
              ) : (
                activeSign && (
                  <div className="rounded-xl border border-zinc-700/60 bg-zinc-900/70 p-4 flex items-center justify-between gap-4">
                    <InteractiveTokenLine
                      tokens={activeSign.tokens}
                      adapter={adapter}
                      onInspectToken={handleInspectToken}
                      className="ps1-zh text-3xl text-amber-100"
                    />
                    <button
                      type="button"
                      onClick={() => handleSpeak(activeSign.text)}
                      className="rounded-lg border border-zinc-700 bg-zinc-800 p-2.5 text-zinc-300 cursor-pointer"
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                )
              )}
            </div>
            {activeDoc && (
              <div className="mt-4 pt-3 border-t border-zinc-800 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (!showTranslation) simRef.current.hintsUsed += 2;
                    setShowTranslation((v) => !v);
                  }}
                  className="rounded-lg border border-emerald-500/40 bg-emerald-950/50 px-3 py-1.5 font-mono text-xs text-emerald-300 cursor-pointer"
                >
                  {showTranslation ? "Ocultar tradução" : "Ver tradução (+2 dicas)"}
                </button>
              </div>
            )}
            <MiniWordInspector token={inspectedToken} onClose={() => setInspectedToken(null)} onSpeak={handleSpeak} />
          </div>
        </div>
      )}

      {/* Dialogue */}
      {phase === "dialogue" && activeDialogueNode && (
        <div className="fixed inset-x-0 bottom-0 z-40 p-4">
          <div className="mx-auto max-w-2xl wendu-reading-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-amber-300">{activeDialogueNode.speakerName}</span>
              <button
                type="button"
                onClick={() => handleSpeak(activeDialogueNode.text, activeDialogueNode.audioUrl)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1 text-xs text-zinc-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-emerald-400" /> Ouvir
              </button>
            </div>
            <div className="text-[26px] text-white">
              <InteractiveTokenLine
                tokens={activeDialogueNode.tokens}
                adapter={adapter}
                onInspectToken={handleInspectToken}
                className="ps1-zh"
              />
            </div>
            <MiniWordInspector token={inspectedToken} onClose={() => setInspectedToken(null)} onSpeak={handleSpeak} />
            <div className="flex flex-col gap-2">
              {activeDialogueNode.choices?.length ? (
                activeDialogueNode.choices.map((ch, idx) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleDialogueChoice(idx)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900/80 px-4 py-2.5 text-left hover:border-emerald-500/60 cursor-pointer"
                  >
                    <span className="ps1-zh text-xl text-zinc-100">{ch.text}</span>
                  </button>
                ))
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (!activeDialogueNode.nextNodeId) {
                      setActiveDialogue(null);
                      setActiveDialogueNode(null);
                      setGamePhase("exploring");
                    } else {
                      const next = activeDialogue?.nodes.find((n) => n.id === activeDialogueNode.nextNodeId) ?? null;
                      setActiveDialogueNode(next);
                      if (!next) setGamePhase("exploring");
                    }
                  }}
                  className="self-end rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  Continuar ▶
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Puzzle */}
      {phase === "puzzle" && activePuzzle && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-lg wendu-reading-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-700/60 pb-3">
              <h2 className="font-semibold text-amber-300">{activePuzzle.titlePt}</h2>
              <button
                type="button"
                onClick={() => {
                  setActivePuzzle(null);
                  setGamePhase("exploring");
                }}
                className="rounded border border-zinc-600 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer"
              >
                Fechar
              </button>
            </div>
            <div className="text-2xl text-white">
              <InteractiveTokenLine
                tokens={activePuzzle.promptTokens}
                adapter={adapter}
                onInspectToken={handleInspectToken}
                className="ps1-zh"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {activePuzzle.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePuzzleOption(opt.id)}
                  className="rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-left hover:border-emerald-500/60 cursor-pointer"
                >
                  <div className="ps1-zh text-2xl text-amber-200">{opt.labelNative}</div>
                  {opt.sublabelPt && <div className="text-xs text-zinc-400 mt-0.5">{opt.sublabelPt}</div>}
                </button>
              ))}
            </div>
            {puzzleError && <p className="text-xs text-red-400">{puzzleError}</p>}
          </div>
        </div>
      )}

      {/* Inventory */}
      {phase === "inventory" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-md wendu-reading-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-700 pb-3">
              <h2 className="font-semibold text-zinc-100">Bolsa</h2>
              <button
                type="button"
                onClick={() => setGamePhase("exploring")}
                className="rounded border border-zinc-600 px-2.5 py-1 text-xs text-zinc-300 cursor-pointer"
              >
                Fechar [I]
              </button>
            </div>
            {inventory.length === 0 ? (
              <p className="text-sm text-zinc-400">Nenhum item ainda.</p>
            ) : (
              <div className="space-y-2">
                {inventory.map((sl) => {
                  const item = episode.items.find((i) => i.id === sl.itemId);
                  if (!item) return null;
                  return (
                    <div key={sl.itemId} className="flex items-center justify-between rounded-lg border border-zinc-700/70 bg-zinc-900/70 p-3">
                      <div>
                        <div className="text-sm font-semibold text-zinc-100">
                          {item.namePt} <span className="ps1-zh text-amber-200 ml-1">{item.nameNative}</span>
                        </div>
                        <div className="text-xs text-zinc-400">{item.descriptionPt}</div>
                      </div>
                      {item.category === "heal" && (
                        <button
                          type="button"
                          onClick={() => handleUseInventoryItem(item.id)}
                          className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                        >
                          Usar
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pause */}
      {phase === "paused" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm wendu-reading-card p-5 space-y-3">
            <h2 className="text-lg font-bold text-zinc-100">Pausa</h2>
            <button
              type="button"
              onClick={() => setGamePhase("exploring")}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-bold text-white cursor-pointer"
            >
              Continuar
            </button>
            <Link
              href={`/jogos/${episode.slug}`}
              className="block w-full rounded-lg border border-zinc-600 py-2.5 text-center text-sm text-zinc-200 hover:bg-zinc-800"
            >
              Alternar para Modo 3D
            </Link>
            <Link
              href="/jogos"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-700 py-2.5 text-sm text-zinc-400 hover:text-zinc-200"
            >
              <LogOut className="h-4 w-4" /> Sair ao Catálogo
            </Link>
          </div>
        </div>
      )}

      {/* Dead */}
      {phase === "dead" && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-4">
          <div className="w-full max-w-md wendu-reading-card p-6 text-center space-y-4">
            <h2 className="text-2xl font-bold text-red-400">Você não sobreviveu</h2>
            <p className="text-sm text-zinc-300">Tente manter distância, usar os abrigos ou economizar munição.</p>
            <button
              type="button"
              onClick={() => {
                const s = simRef.current;
                s.hp = 100;
                setHp(100);
                loadRoom(s.roomId, { x: episode.startSpawn.x, z: episode.startSpawn.z });
                setGamePhase("exploring");
              }}
              className="w-full rounded-lg bg-red-600 py-2.5 text-sm font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" /> Tentar Sala Novamente
            </button>
          </div>
        </div>
      )}

      {/* Victory */}
      {phase === "victory" && victorySummary && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/90 p-4">
          <div className="w-full max-w-lg wendu-reading-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-emerald-300">Episódio Concluído!</h2>
              <span className="rounded-lg border border-emerald-500/50 bg-emerald-950/60 px-3 py-1 font-mono text-lg font-bold text-emerald-300">
                Rank {victorySummary.rank}
              </span>
            </div>
            <p className="text-sm text-zinc-300">{episode.revelationPt}</p>
            <div className="flex items-center gap-4 text-xs font-mono text-zinc-400">
              <span>Tempo: {Math.round(victorySummary.elapsedSeconds)}s</span>
              <span>Moedas: +{victorySummary.coins}</span>
            </div>
            <Link
              href="/jogos"
              className="block w-full rounded-lg bg-emerald-600 py-2.5 text-center text-sm font-bold text-white"
            >
              Voltar ao Catálogo
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
