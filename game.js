// ============================================================
// «Космический рывок»
// Ракета управляется в стиле Flappy Bird: гравитация тянет вниз,
// нажатие делает рывок вверх. Метеориты летят справа — уворачивайся!
// Всё рисуется на canvas, без внешних файлов — работает офлайн.
// ============================================================

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const stage = document.querySelector(".game-stage");

const ui = {
  score: document.getElementById("score-display"),
  coinsDisplay: document.getElementById("coins-display"),
  coinsCount: document.getElementById("coins-count"),
  effects: document.getElementById("effects-display"),
  laserHud: document.getElementById("laser-hud"),
  laserPercent: document.getElementById("laser-percent"),
  laserFill: document.getElementById("laser-fill"),
  laserButton: document.getElementById("laser-button"),
  startPanel: document.getElementById("start-panel"),
  gameoverPanel: document.getElementById("gameover-panel"),
  pausePanel: document.getElementById("pause-panel"),
  bestStart: document.getElementById("best-start"),
  bestEnd: document.getElementById("best-end"),
  finalScore: document.getElementById("final-score"),
  restartButton: document.getElementById("restart-button"),
  coinsTotalStart: document.getElementById("coins-total-start"),
  coinsRun: document.getElementById("coins-run"),
  coinsTotalEnd: document.getElementById("coins-total-end"),
  levelDisplay: document.getElementById("level-display"),
  levelBanner: document.getElementById("level-banner"),
  finalLevel: document.getElementById("final-level"),
  bestLevelStart: document.getElementById("best-level-start"),
  livesDisplay: document.getElementById("lives-display"),
  menuMain: document.getElementById("menu-main"),
  menuSettings: document.getElementById("menu-settings"),
  menuUpgrades: document.getElementById("menu-upgrades"),
  playButton: document.getElementById("play-button"),
  pauseMain: document.getElementById("pause-main"),
  pauseSettingsView: document.getElementById("pause-settings-view"),
  pauseContinue: document.getElementById("pause-continue"),
  pauseSettings: document.getElementById("pause-settings"),
  pauseSettingsBack: document.getElementById("pause-settings-back"),
  pauseMenu: document.getElementById("pause-menu"),
  pauseSoundToggle: document.getElementById("pause-sound-toggle"),
  pauseMusicToggle: document.getElementById("pause-music-toggle"),
  pauseVolumeSlider: document.getElementById("pause-volume-slider"),
  pauseVolumeValue: document.getElementById("pause-volume-value"),
  settingsButton: document.getElementById("settings-button"),
  upgradesButton: document.getElementById("upgrades-button"),
  settingsBack: document.getElementById("settings-back"),
  upgradesBack: document.getElementById("upgrades-back"),
  menuButton: document.getElementById("menu-button"),
  soundToggle: document.getElementById("sound-toggle"),
  musicToggle: document.getElementById("music-toggle"),
  volumeSlider: document.getElementById("volume-slider"),
  volumeValue: document.getElementById("volume-value"),
  coinsTotalUpgrades: document.getElementById("coins-total-upgrades"),
  upgradesList: document.getElementById("upgrades-list"),
};

// ---------- Настройки ----------
const GRAVITY = 1600;            // ускорение падения, px/с²
const FLAP_VELOCITY = -480;      // рывок вверх при нажатии, px/с
const MAX_FALL_SPEED = 640;      // предел скорости падения
const ROCKET_X_SHARE = 0.24;     // горизонтальная позиция ракеты (доля ширины)
const ROCKET_HIT_RADIUS = 14;    // хитбокс ракеты (меньше рисунка — честнее детям)

const METEOR_MIN_RADIUS = 16;
const METEOR_MAX_RADIUS = 42;
const BASE_SPAWN_INTERVAL = 1.4; // стартовая пауза между метеоритами, с
const MIN_SPAWN_INTERVAL = 0.55;
const BASE_METEOR_SPEED = 170;   // стартовая скорость метеорита, px/с
const MAX_SPEED_MULTIPLIER = 2;  // предел играбельности: быстрее не ускоряем

// Ступени сложности: каждые SPEED_STEP_SCORE очков мир ускоряется на ступень
const SPEED_STEP_SCORE = 20;
const SPEED_STEP_VALUE = 0.25;

// ---------- Уровни ----------
// Каждый уровень — 40 очков. Свой фон, плотность и скорость метеоритов.
const LEVEL_SIZE = 40;
const MAX_WORLD_SPEED = 2.6; // абсолютный потолок скорости (с уровнем и ускорением)

const LEVELS = [
  {
    num: 1, emoji: "🌍", name: "Орбита Земли",
    spawn: 1.4, speed: 1, vy: 1, maxR: 34,
    sky: ["#0b1430", "#0a1024", "#05060f"],
    nebulae: [
      { x: 0.18, y: 0.28, r: 0.42, color: "rgba(70, 90, 180, 0.22)" },
      { x: 0.82, y: 0.72, r: 0.38, color: "rgba(90, 40, 130, 0.18)" },
    ],
    planet: "earth",
  },
  {
    num: 2, emoji: "🌙", name: "Луна",
    spawn: 1.05, speed: 1, vy: 1.15, maxR: 38,
    sky: ["#141a26", "#10141f", "#07080d"],
    nebulae: [
      { x: 0.25, y: 0.7, r: 0.4, color: "rgba(110, 120, 150, 0.16)" },
      { x: 0.75, y: 0.25, r: 0.35, color: "rgba(60, 110, 130, 0.12)" },
    ],
    planet: "moon",
  },
  {
    num: 3, emoji: "🔴", name: "Марс",
    spawn: 0.95, speed: 1.2, vy: 1.3, maxR: 40,
    sky: ["#1d0f14", "#160c12", "#08050a"],
    nebulae: [
      { x: 0.2, y: 0.3, r: 0.42, color: "rgba(150, 60, 50, 0.18)" },
      { x: 0.8, y: 0.75, r: 0.36, color: "rgba(180, 110, 60, 0.1)" },
    ],
    planet: "mars",
  },
  {
    num: 4, emoji: "🪐", name: "Сатурн",
    spawn: 0.7, speed: 1.25, vy: 1.45, maxR: 42,
    sky: ["#141033", "#0f0c26", "#060412"],
    nebulae: [
      { x: 0.2, y: 0.35, r: 0.42, color: "rgba(110, 70, 180, 0.2)" },
      { x: 0.8, y: 0.7, r: 0.38, color: "rgba(70, 110, 180, 0.14)" },
    ],
    planet: "saturn",
  },
  {
    num: 5, emoji: "🌌", name: "Глубокий космос",
    spawn: 0.62, speed: 1.3, vy: 1.6, maxR: 42,
    sky: ["#0a0612", "#070410", "#020207"],
    nebulae: [
      { x: 0.5, y: 0.4, r: 0.55, color: "rgba(120, 60, 200, 0.16)" },
      { x: 0.15, y: 0.8, r: 0.4, color: "rgba(200, 60, 140, 0.1)" },
      { x: 0.85, y: 0.15, r: 0.3, color: "rgba(60, 180, 200, 0.09)" },
    ],
    planet: "galaxy",
  },
];

// ---------- Бонусы ----------
const BONUS_TYPES = {
  star: { score: 10, radius: 15, weight: 36 },
  coin: { score: 25, radius: 14, weight: 24 },
  crystal: { score: 0, radius: 15, weight: 13 },
  shield: { score: 0, radius: 16, weight: 10 },
  boost: { score: 0, radius: 16, weight: 9 },
  laser: { score: 0, radius: 16, weight: 8 },
};
const SHIELD_DURATION = 5;          // секунд защиты щита
const BOOST_DURATION = 5;           // секунд ускорения
const BOOST_WORLD_MULTIPLIER = 1.3; // мир движется на 30% быстрее
const BOOST_FLAP_MULTIPLIER = 1.2;  // рывок становится резче — рискованнее

// ---------- Жизни ----------
const START_LIVES = 3;
const INVULN_DURATION = 2.5; // неуязвимость после потери жизни, с

// ---------- Супер-лазер ----------
const LASER_DURATION = 3;            // секунды непрерывной стрельбы
const LASER_REGEN_RATE = 5;          // восстановление заряда: +10% за 2 с = 5%/с
const CRYSTAL_CHARGE_BONUS = 25;     // сколько заряда даёт кристалл
const BEAM_HALF_THICKNESS = 10;      // половина толщины луча для попаданий

const METEOR_TINTS = [
  { light: "#a88468", dark: "#5d4534" },
  { light: "#9aa3ad", dark: "#4d565f" },
  { light: "#b07a5e", dark: "#5f3d2c" },
];

const EXPLOSION_COLORS = ["#ffd166", "#ff8c42", "#ff5e3a", "#fff3d6", "#c9c9d6"];
const EMBER_COLORS = ["#ffb347", "#ff8c42", "#ffd166"];

const FLAP_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);
const BEST_SCORE_KEY = "space-dash-best";
const COINS_KEY = "space-dash-coins";
const BEST_LEVEL_KEY = "space-dash-best-level";
const UPGRADES_KEY = "space-dash-upgrades";

// ---------- Магазин улучшений ----------
// Каждое улучшение имеет уровни; цены растут с каждым уровнем.
const UPGRADES = {
  shield: { name: "🛡 Щит", desc: "+1 с к длительности щита", maxLevel: 3, prices: [15, 35, 60] },
  laser: { name: "🔥 Лазер", desc: "+0.5 с к работе лазера", maxLevel: 3, prices: [15, 35, 60] },
  boost: { name: "⚡ Ускорение", desc: "+1 с к ускорению", maxLevel: 3, prices: [15, 35, 60] },
  lives: { name: "❤️ Жизни", desc: "+1 жизнь в начале полёта", maxLevel: 3, prices: [30, 70, 120] },
  coinLuck: { name: "🪙 Удача монет", desc: "монеты выпадают чаще", maxLevel: 3, prices: [20, 45, 80] },
};
const SHAKE_POWER = 13;

// ---------- Состояние игры ----------
const GameState = {
  READY: "ready",
  PLAYING: "playing",
  GAMEOVER: "gameover",
};

let state = GameState.READY;
let paused = false;
let menuView = "main"; // main | settings | upgrades
let score = 0;
let bestScore = loadBestScore();
let totalCoins = loadTotalCoins();
let bestLevel = loadBestLevel();
let levelIndex = 1;
let prevLevelIndex = 1;
let bgFade = 1;
let lives = START_LIVES;
let maxLives = START_LIVES;
let invulnTimer = 0;
let upgrades = loadUpgrades();
let gameOverAt = 0;
let elapsedTime = 0;
let spawnTimer = 0;
let bonusTimer = 0;
let hudTimer = 0;
let laserTimer = 0;
let laserCharge = 100;
let laserPopSoundTimer = 0;
let shakeTime = 0;
let shakeDuration = 1;

let viewWidth = 0;
let viewHeight = 0;

// ---------- Утилиты ----------
function random(min, max) {
  return Math.random() * (max - min) + min;
}

function pick(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function loadBestScore() {
  try {
    return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
  } catch (error) {
    return 0;
  }
}

function saveBestScore() {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
  } catch (error) {
    // приватный режим — просто не сохраняем рекорд
  }
}

function loadTotalCoins() {
  try {
    return Number(localStorage.getItem(COINS_KEY)) || 0;
  } catch (error) {
    return 0;
  }
}

function saveTotalCoins() {
  try {
    localStorage.setItem(COINS_KEY, String(totalCoins));
  } catch (error) {
    // приватный режим — просто не сохраняем копилку
  }
}

function loadBestLevel() {
  try {
    const value = Number(localStorage.getItem(BEST_LEVEL_KEY)) || 1;
    return Math.min(LEVELS.length, Math.max(1, value));
  } catch (error) {
    return 1;
  }
}

function saveBestLevel() {
  try {
    localStorage.setItem(BEST_LEVEL_KEY, String(bestLevel));
  } catch (error) {
    // приватный режим — просто не сохраняем
  }
}

function loadUpgrades() {
  try {
    const raw = JSON.parse(localStorage.getItem(UPGRADES_KEY));
    if (raw && typeof raw === "object") {
      const result = {};
      for (const id of Object.keys(UPGRADES)) {
        result[id] = Math.min(UPGRADES[id].maxLevel, Math.max(0, Number(raw[id]) || 0));
      }
      return result;
    }
  } catch (error) {
    // битые данные — начинаем без улучшений
  }
  return {};
}

function saveUpgrades() {
  try {
    localStorage.setItem(UPGRADES_KEY, JSON.stringify(upgrades));
  } catch (error) {
    // приватный режим — просто не сохраняем
  }
}

function upgradeLevel(id) {
  return upgrades[id] ?? 0;
}

// Улучшенные длительности бонусов и стартовое число жизней
function shieldDuration() {
  return SHIELD_DURATION + upgradeLevel("shield");
}

function laserDuration() {
  return LASER_DURATION + upgradeLevel("laser") * 0.5;
}

function boostDuration() {
  return BOOST_DURATION + upgradeLevel("boost");
}

function levelFromScore(value) {
  return Math.min(LEVELS.length, Math.floor(value / LEVEL_SIZE) + 1);
}

function currentLevelConfig() {
  return LEVELS[levelIndex - 1];
}

// ---------- Звук (синтез через WebAudio, без файлов) ----------
let audioContext = null;

// Настройки звука: вкл/выкл и громкость, сохраняются между запусками
const SOUND_KEY = "space-dash-sound";
const VOLUME_KEY = "space-dash-volume";
const MUSIC_KEY = "space-dash-music";

function loadSettings() {
  let sound = true;
  let music = true;
  let volume = 0.7;
  try {
    sound = localStorage.getItem(SOUND_KEY) !== "0";
    music = localStorage.getItem(MUSIC_KEY) !== "0";
    const stored = Number(localStorage.getItem(VOLUME_KEY));
    if (!Number.isNaN(stored) && stored >= 0) {
      volume = Math.min(100, stored) / 100;
    }
  } catch (error) {
    // значения по умолчанию
  }
  return { sound, music, volume };
}

const settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(SOUND_KEY, settings.sound ? "1" : "0");
    localStorage.setItem(MUSIC_KEY, settings.music ? "1" : "0");
    localStorage.setItem(VOLUME_KEY, String(Math.round(settings.volume * 100)));
  } catch (error) {
    // приватный режим — просто не сохраняем
  }
}

function masterVolume() {
  return settings.sound ? settings.volume : 0;
}

// Отражаем настройки на одном наборе контролов (меню или пауза)
function reflectSettings(soundToggle, musicToggle, slider, valueEl) {
  soundToggle.textContent = settings.sound ? "ВКЛ" : "ВЫКЛ";
  soundToggle.classList.toggle("off", !settings.sound);
  musicToggle.textContent = settings.music ? "ВКЛ" : "ВЫКЛ";
  musicToggle.classList.toggle("off", !settings.music);
  slider.value = String(Math.round(settings.volume * 100));
  valueEl.textContent = `${Math.round(settings.volume * 100)}%`;
  slider.disabled = !settings.sound;
}

function applySettingsUi() {
  reflectSettings(ui.soundToggle, ui.musicToggle, ui.volumeSlider, ui.volumeValue);
  reflectSettings(ui.pauseSoundToggle, ui.pauseMusicToggle, ui.pauseVolumeSlider, ui.pauseVolumeValue);
  applyMusicState();
}

// ---------- Фоновая музыка ----------
const musicTrack = new Audio("audio/cosmic-rush.mp3");
musicTrack.loop = true;
musicTrack.preload = "auto";
let musicWanted = false; // музыка нужна: первый жест пользователя уже был

function startMusic() {
  musicWanted = true;
  applyMusicState();
}

function applyMusicState() {
  const shouldPlay = musicWanted && settings.music && settings.sound && !paused;
  musicTrack.volume = settings.volume * 0.55; // музыка тише эффектов
  if (shouldPlay) {
    if (musicTrack.paused) {
      musicTrack.play().catch(() => {
        // автозапуск ждёт первого жеста пользователя — не страшно
      });
    }
  } else if (!musicTrack.paused) {
    musicTrack.pause();
  }
}

function ensureAudio() {
  try {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioContext = new AudioCtx();
    }
    if (audioContext && audioContext.state === "suspended" && !paused) {
      audioContext.resume();
    }
  } catch (error) {
    audioContext = null;
  }
  startMusic(); // первый жест пользователя — запускаем музыку
}

function playTone(type, startFreq, endFreq, duration, volume, delay = 0) {
  if (!audioContext) return;
  const master = masterVolume();
  if (master <= 0) return;
  try {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + delay;

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + duration);

    gain.gain.setValueAtTime(volume * master, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain).connect(audioContext.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch (error) {
    // звук не должен ломать игру
  }
}

function playFlapSound() {
  playTone("triangle", 500, 180, 0.14, 0.06);
}

function playScoreSound() {
  playTone("sine", 660, 990, 0.12, 0.07);
}

function playLevelUpSound() {
  playTone("sine", 523, 523, 0.12, 0.08);
  playTone("sine", 659, 659, 0.12, 0.08, 0.12);
  playTone("sine", 784, 784, 0.12, 0.08, 0.24);
  playTone("sine", 1046, 1046, 0.24, 0.09, 0.36);
}

function playHitSound() {
  playTone("sawtooth", 300, 90, 0.25, 0.09);
  playTone("square", 200, 60, 0.2, 0.05);
}

function playCrashSound() {
  playTone("sawtooth", 220, 40, 0.5, 0.12);
  playTone("square", 160, 30, 0.4, 0.08);
}

function playPickupSound(type) {
  if (type === "star") {
    playTone("sine", 740, 740, 0.08, 0.07);
    playTone("sine", 1108, 1108, 0.16, 0.07, 0.07);
  } else if (type === "coin") {
    playTone("square", 880, 880, 0.06, 0.045);
    playTone("square", 1318, 1318, 0.18, 0.045, 0.06);
  } else if (type === "shield") {
    playTone("triangle", 300, 620, 0.24, 0.08);
  } else if (type === "boost") {
    playTone("sawtooth", 180, 900, 0.28, 0.06);
  }
}

function playShieldBlockSound() {
  playTone("triangle", 950, 320, 0.14, 0.09);
  playTone("square", 220, 120, 0.12, 0.05);
}

function playEnemyShotSound() {
  playTone("square", 480, 190, 0.14, 0.045);
}

function playEnemyHitSound() {
  playTone("triangle", 700, 250, 0.12, 0.07);
}

function playEnemyDieSound() {
  playTone("sawtooth", 320, 60, 0.35, 0.09);
  playTone("square", 150, 50, 0.3, 0.06);
}

function playLaserStartSound() {
  playTone("sawtooth", 100, 850, 0.3, 0.1);
  playTone("square", 60, 220, 0.4, 0.05);
}

// Низкий гул работающего лазера
let laserHum = null;

function startLaserSound() {
  if (!audioContext || masterVolume() <= 0) return;
  try {
    stopLaserSound();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(70, audioContext.currentTime);
    osc.frequency.linearRampToValueAtTime(110, audioContext.currentTime + 0.3);
    gain.gain.setValueAtTime(0.03 * masterVolume(), audioContext.currentTime);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    laserHum = { osc, gain };
  } catch (error) {
    laserHum = null;
  }
}

function stopLaserSound() {
  if (!laserHum) return;
  try {
    const now = audioContext.currentTime;
    laserHum.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    laserHum.osc.stop(now + 0.18);
  } catch (error) {
    // гул уже остановлен
  }
  laserHum = null;
}

// ---------- Звёздный фон ----------
const STAR_COUNT = 220;
const stars = [];

function createStar(startX = null) {
  const depth = Math.random();
  let size;
  let speed;
  let alpha;

  if (depth < 0.55) {
    size = random(0.6, 1.3);
    speed = random(15, 42);
    alpha = random(0.25, 0.55);
  } else if (depth < 0.88) {
    size = random(1.3, 2.2);
    speed = random(42, 102);
    alpha = random(0.55, 0.85);
  } else {
    size = random(2.2, 3.4);
    speed = random(102, 186);
    alpha = random(0.85, 1);
  }

  return {
    x: startX === null ? random(0, viewWidth) : startX,
    y: random(0, viewHeight),
    size,
    speed,
    alpha,
  };
}

function fillStars() {
  stars.length = 0;

  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push(createStar());
  }
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  viewWidth = Math.max(1, Math.floor(rect.width));
  viewHeight = Math.max(1, Math.floor(rect.height));

  canvas.width = Math.floor(viewWidth * dpr);
  canvas.height = Math.floor(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  if (stars.length === 0) {
    fillStars();
  } else {
    for (const star of stars) {
      star.x = Math.min(star.x, viewWidth);
      star.y = Math.min(star.y, viewHeight);
    }
  }

  rocket.baseY = viewHeight * 0.45;

  if (state === GameState.READY) {
    resetRocket();
  } else {
    rocket.x = Math.min(rocket.x, viewWidth - 40);
    rocket.y = clamp(rocket.y, 20, viewHeight - 20);
  }
}

// ---------- Фоны уровней ----------
function paintPlanetEarth(x, y, r) {
  // Атмосфера
  const air = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.25);
  air.addColorStop(0, "rgba(120, 190, 255, 0.35)");
  air.addColorStop(1, "rgba(120, 190, 255, 0)");
  ctx.fillStyle = air;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.25, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  body.addColorStop(0, "#7ec8ff");
  body.addColorStop(0.55, "#2a6fd6");
  body.addColorStop(1, "#0d2c66");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Материки
  ctx.fillStyle = "rgba(76, 175, 125, 0.75)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.34, r * 0.22, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + r * 0.3, y + r * 0.15, r * 0.26, r * 0.3, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.05, y + r * 0.5, r * 0.3, r * 0.14, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Облака
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.beginPath();
  ctx.ellipse(x + r * 0.1, y - r * 0.55, r * 0.4, r * 0.1, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.45, y + r * 0.1, r * 0.3, r * 0.08, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintPlanetMoon(x, y, r) {
  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  body.addColorStop(0, "#d8d8de");
  body.addColorStop(0.55, "#9a9aa6");
  body.addColorStop(1, "#565663");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(70, 70, 85, 0.35)";
  const craters = [
    [-0.3, -0.2, 0.18],
    [0.25, -0.35, 0.12],
    [0.35, 0.2, 0.2],
    [-0.15, 0.4, 0.14],
    [-0.5, 0.1, 0.1],
  ];
  for (const [cx, cy, cr] of craters) {
    ctx.beginPath();
    ctx.arc(x + cx * r, y + cy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintPlanetMars(x, y, r) {
  const air = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.2);
  air.addColorStop(0, "rgba(255, 140, 90, 0.25)");
  air.addColorStop(1, "rgba(255, 140, 90, 0)");
  ctx.fillStyle = air;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.2, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r);
  body.addColorStop(0, "#ff9a6a");
  body.addColorStop(0.55, "#c14e2e");
  body.addColorStop(1, "#6e2416");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Полярная шапка
  ctx.fillStyle = "rgba(255, 250, 245, 0.85)";
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.82, r * 0.4, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Тёмные моря
  ctx.fillStyle = "rgba(90, 30, 18, 0.4)";
  ctx.beginPath();
  ctx.ellipse(x + r * 0.25, y + r * 0.15, r * 0.3, r * 0.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.3, y + r * 0.35, r * 0.25, r * 0.15, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function paintPlanetSaturn(x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.32);

  // Дальняя часть кольца
  ctx.strokeStyle = "rgba(210, 180, 130, 0.35)";
  ctx.lineWidth = r * 0.22;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.95, r * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  const body = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.15, 0, 0, r);
  body.addColorStop(0, "#f0d9a8");
  body.addColorStop(0.55, "#c9a86a");
  body.addColorStop(1, "#8a6f42");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Полосы на планете
  ctx.fillStyle = "rgba(138, 111, 66, 0.35)";
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.3, r * 0.95, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.25, r * 0.95, r * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Передняя часть кольца поверх планеты
  ctx.strokeStyle = "rgba(230, 200, 150, 0.75)";
  ctx.lineWidth = r * 0.22;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.95, r * 0.5, 0, 0, Math.PI);
  ctx.stroke();

  ctx.restore();
}

function paintGalaxy(x, y, r) {
  // Ядро
  const core = ctx.createRadialGradient(x, y, 2, x, y, r * 0.5);
  core.addColorStop(0, "rgba(255, 240, 250, 0.9)");
  core.addColorStop(0.5, "rgba(200, 150, 255, 0.35)");
  core.addColorStop(1, "rgba(200, 150, 255, 0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // Спиральные рукава
  const arms = [
    { rot: 0.5, color: "rgba(150, 100, 255, 0.22)" },
    { rot: -0.9, color: "rgba(90, 180, 255, 0.18)" },
    { rot: 2.1, color: "rgba(255, 120, 200, 0.14)" },
  ];
  for (const arm of arms) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(arm.rot);
    const armGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
    armGrad.addColorStop(0, arm.color);
    armGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = armGrad;
    ctx.beginPath();
    ctx.ellipse(r * 0.35, 0, r * 0.65, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const PLANET_PAINTERS = {
  earth: (level) => paintPlanetEarth(viewWidth * 0.24, viewHeight * 0.8, Math.min(viewWidth, viewHeight) * 0.16),
  moon: (level) => {
    paintPlanetMoon(viewWidth * 0.78, viewHeight * 0.24, Math.min(viewWidth, viewHeight) * 0.1);
    // Земля вдалеке — вид с Луны
    paintPlanetEarth(viewWidth * 0.12, viewHeight * 0.18, Math.min(viewWidth, viewHeight) * 0.035);
  },
  mars: (level) => paintPlanetMars(viewWidth * 0.2, viewHeight * 0.32, Math.min(viewWidth, viewHeight) * 0.12),
  saturn: (level) => paintPlanetSaturn(viewWidth * 0.76, viewHeight * 0.34, Math.min(viewWidth, viewHeight) * 0.095),
  galaxy: (level) => {
    paintGalaxy(viewWidth * 0.7, viewHeight * 0.4, Math.min(viewWidth, viewHeight) * 0.3);
    paintGalaxy(viewWidth * 0.18, viewHeight * 0.75, Math.min(viewWidth, viewHeight) * 0.14);
  },
};

function paintLevelBackground(levelIndexToPaint, alpha) {
  const config = LEVELS[levelIndexToPaint - 1];

  ctx.save();
  ctx.globalAlpha = alpha;

  const sky = ctx.createLinearGradient(0, 0, 0, viewHeight);
  sky.addColorStop(0, config.sky[0]);
  sky.addColorStop(0.45, config.sky[1]);
  sky.addColorStop(1, config.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, viewWidth, viewHeight);

  for (const nebula of config.nebulae) {
    const cx = viewWidth * nebula.x;
    const cy = viewHeight * nebula.y;
    const radius = Math.max(viewWidth, viewHeight) * nebula.r;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
    grad.addColorStop(0, nebula.color);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }

  PLANET_PAINTERS[config.planet](config);

  ctx.restore();
}

function drawBackground() {
  if (bgFade < 1 && prevLevelIndex !== levelIndex) {
    // Плавный переход: старый фон снизу, новый проявляется сверху
    paintLevelBackground(prevLevelIndex, 1);
    paintLevelBackground(levelIndex, bgFade);
  } else {
    paintLevelBackground(levelIndex, 1);
  }
}

function updateStars(dt) {
  for (const star of stars) {
    star.x -= star.speed * worldSpeedMultiplier() * dt;

    if (star.x < -star.size) {
      star.x = viewWidth + star.size;
      star.y = random(0, viewHeight);
    }
  }
}

function drawStars() {
  for (const star of stars) {
    ctx.beginPath();
    ctx.fillStyle = `rgba(235, 245, 255, ${star.alpha})`;
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---------- Ракета ----------
const rocket = {
  x: 0,
  y: 0,
  baseY: 0,
  vy: 0,
  tilt: 0,
  thrustTimer: 0,
  bobTimer: 0,
  shieldTimer: 0,
  boostTimer: 0,
  coins: 0,
};

function resetRocket() {
  rocket.x = Math.max(70, viewWidth * ROCKET_X_SHARE);
  rocket.baseY = viewHeight * 0.45;
  rocket.y = rocket.baseY;
  rocket.vy = 0;
  rocket.tilt = 0;
  rocket.thrustTimer = 0;
  rocket.bobTimer = 0;
}

function flap() {
  // При ускорении ракета подпрыгивает резче — управлять труднее
  rocket.vy = FLAP_VELOCITY * (rocket.boostTimer > 0 ? BOOST_FLAP_MULTIPLIER : 1);
  rocket.thrustTimer = 0.22;
  playFlapSound();
}

function updateRocket(dt) {
  const boosting = rocket.boostTimer > 0;
  rocket.vy = Math.min(rocket.vy + GRAVITY * (boosting ? 1.1 : 1) * dt, MAX_FALL_SPEED);
  rocket.y += rocket.vy * dt;
  rocket.thrustTimer = Math.max(0, rocket.thrustTimer - dt);
  rocket.shieldTimer = Math.max(0, rocket.shieldTimer - dt);
  rocket.boostTimer = Math.max(0, rocket.boostTimer - dt);

  // Касание верхнего или нижнего края — теряем жизнь и отскакиваем к центру
  const topLimit = ROCKET_HIT_RADIUS + 4;
  const bottomLimit = viewHeight - ROCKET_HIT_RADIUS - 4;

  if (rocket.y <= topLimit || rocket.y >= bottomLimit) {
    rocket.y = clamp(rocket.y, topLimit, bottomLimit);
    if (invulnTimer <= 0) {
      loseLife();
    }
    return;
  }

  // Нос задирается вверх при рывке и опускается при падении
  const targetTilt = clamp(rocket.vy / 520, -1, 1) * (rocket.vy < 0 ? 0.38 : 0.95);
  rocket.tilt += (targetTilt - rocket.tilt) * Math.min(1, dt * 10);
}

function capsulePath(x, y, width, height, radius) {
  const r = Math.min(radius, height / 2, width / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arc(x + width - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + height);
  ctx.arc(x + r, y + height - r, r, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.closePath();
}

function drawRocket() {
  // Мигание во время неуязвимости после потери жизни
  if (state === GameState.PLAYING && invulnTimer > 0 && Math.floor(elapsedTime * 12) % 2 === 0) {
    return;
  }

  const flicker = Math.sin(elapsedTime * 42) * 0.5 + Math.random() * 0.5;
  const boosting = rocket.boostTimer > 0;
  const flameLength = ((rocket.thrustTimer > 0 ? 34 : 20) + flicker * 6) * (boosting ? 1.5 : 1);

  ctx.save();
  ctx.translate(rocket.x, rocket.y);
  ctx.rotate(rocket.tilt);

  // Пламя двигателя
  const flame = ctx.createLinearGradient(-25, 0, -25 - flameLength, 0);
  flame.addColorStop(0, "rgba(255, 214, 102, 0.95)");
  flame.addColorStop(0.55, "rgba(255, 138, 61, 0.75)");
  flame.addColorStop(1, "rgba(255, 94, 58, 0)");
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(-25, -7);
  ctx.quadraticCurveTo(-26 - flameLength * 0.7, 0, -25, 7);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(255, 244, 214, 0.9)";
  ctx.beginPath();
  ctx.moveTo(-25, -3.5);
  ctx.quadraticCurveTo(-26 - flameLength * 0.4, 0, -25, 3.5);
  ctx.closePath();
  ctx.fill();

  // Плавники
  ctx.fillStyle = "#e8482e";
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(-19, -20);
  ctx.lineTo(-21, -6);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-8, 9);
  ctx.lineTo(-19, 20);
  ctx.lineTo(-21, 6);
  ctx.closePath();
  ctx.fill();

  // Сопло
  ctx.fillStyle = "#5b6b8c";
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(-27, -6);
  ctx.lineTo(-27, 6);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();

  // Корпус
  const bodyGradient = ctx.createLinearGradient(0, -12, 0, 12);
  bodyGradient.addColorStop(0, "#fbfdff");
  bodyGradient.addColorStop(0.5, "#dfe7f5");
  bodyGradient.addColorStop(1, "#aebcd6");
  ctx.fillStyle = bodyGradient;
  capsulePath(-22, -12, 40, 24, 12);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(43, 58, 92, 0.35)";
  ctx.stroke();

  // Носовой конус
  const noseGradient = ctx.createLinearGradient(16, 0, 33, 0);
  noseGradient.addColorStop(0, "#ff8a5c");
  noseGradient.addColorStop(1, "#e8482e");
  ctx.fillStyle = noseGradient;
  ctx.beginPath();
  ctx.moveTo(16, -11);
  ctx.quadraticCurveTo(31, -5, 33, 0);
  ctx.quadraticCurveTo(31, 5, 16, 11);
  ctx.closePath();
  ctx.fill();

  // Иллюминатор
  ctx.beginPath();
  ctx.arc(2, -1, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = "#8fd8ff";
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#33507a";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -3, 2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  ctx.fill();

  // Защитный пузырь щита (мигает перед окончанием)
  if (rocket.shieldTimer > 0) {
    const blinking = rocket.shieldTimer < 1.4 && Math.floor(elapsedTime * 8) % 2 === 0;
    if (!blinking) {
      const bubbleRadius = 34 + Math.sin(elapsedTime * 6) * 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, bubbleRadius, 0, Math.PI * 2);
      const bubble = ctx.createRadialGradient(0, 0, bubbleRadius * 0.55, 0, 0, bubbleRadius);
      bubble.addColorStop(0, "rgba(127, 212, 255, 0.04)");
      bubble.addColorStop(0.85, "rgba(127, 212, 255, 0.14)");
      bubble.addColorStop(1, "rgba(160, 228, 255, 0.34)");
      ctx.fillStyle = bubble;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(170, 228, 255, 0.9)";
      ctx.stroke();
    }
  }

  ctx.restore();
}

// ---------- Метеориты ----------
const meteors = [];

function currentSpawnInterval() {
  return Math.max(MIN_SPAWN_INTERVAL, currentLevelConfig().spawn);
}

function currentSpeedMultiplier() {
  // Каждые 20 очков — новая ступень скорости, до предела играбельности
  const steps = Math.floor(score / SPEED_STEP_SCORE);
  return Math.min(MAX_SPEED_MULTIPLIER, 1 + steps * SPEED_STEP_VALUE);
}

function spawnMeteor(forcedX = null, forcedY = null) {
  const levelConfig = currentLevelConfig();
  const radius = random(METEOR_MIN_RADIUS, levelConfig.maxR);

  // Маленькие метеориты летят быстрее больших — так честнее
  const sizeFactor = 1 - ((radius - METEOR_MIN_RADIUS) / (METEOR_MAX_RADIUS - METEOR_MIN_RADIUS)) * 0.35;

  const shape = [];
  const vertexCount = 10;
  for (let i = 0; i < vertexCount; i += 1) {
    shape.push({
      angle: (i / vertexCount) * Math.PI * 2,
      dist: radius * random(0.72, 1.12),
    });
  }

  const craters = [];
  const craterCount = 2 + Math.floor(random(0, 3));
  for (let i = 0; i < craterCount; i += 1) {
    const angle = random(0, Math.PI * 2);
    const dist = random(0, radius * 0.5);
    craters.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      r: radius * random(0.12, 0.26),
    });
  }

  meteors.push({
    x: forcedX ?? viewWidth + radius + 20,
    y: forcedY ?? random(radius, viewHeight - radius),
    vy: random(-30, 30) * levelConfig.vy,
    speed: BASE_METEOR_SPEED * sizeFactor * random(0.85, 1.25),
    radius,
    rot: random(0, Math.PI * 2),
    spin: random(-1.8, 1.8),
    shape,
    craters,
    tint: pick(METEOR_TINTS),
    scored: false,
    emberTimer: random(0, 0.07),
  });
}

function updateMeteors(dt) {
  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const meteor = meteors[i];

    meteor.x -= meteor.speed * worldSpeedMultiplier() * dt;
    meteor.y += meteor.vy * dt;
    if (meteor.y < meteor.radius * 0.5 || meteor.y > viewHeight - meteor.radius * 0.5) {
      meteor.vy = -meteor.vy;
    }
    meteor.rot += meteor.spin * dt;

    // Искры от раскалённого метеорита
    meteor.emberTimer -= dt;
    if (meteor.emberTimer <= 0 && particles.length < 260) {
      meteor.emberTimer = 0.07;
      particles.push({
        x: meteor.x + meteor.radius * random(0.3, 0.9),
        y: meteor.y + random(-meteor.radius * 0.3, meteor.radius * 0.3),
        vx: random(-15, 35),
        vy: random(-25, 25),
        life: random(0.25, 0.5),
        maxLife: 0.5,
        size: random(1.5, 3.2),
        color: pick(EMBER_COLORS),
        drag: 0.5,
      });
    }

    // Очко начисляется, когда метеорит пролетел мимо ракеты
    if (
      state === GameState.PLAYING &&
      !meteor.scored &&
      meteor.x + meteor.radius < rocket.x - ROCKET_HIT_RADIUS
    ) {
      meteor.scored = true;
      addScore();
    }

    if (meteor.x < -meteor.radius - 80) {
      meteors.splice(i, 1);
    }
  }
}

function drawMeteors() {
  for (const meteor of meteors) {
    // Огненный след позади метеорита
    for (let i = 1; i <= 4; i += 1) {
      const t = i / 4;
      ctx.beginPath();
      ctx.arc(
        meteor.x + meteor.radius * (0.6 + i * 0.55),
        meteor.y,
        meteor.radius * (0.5 - t * 0.3),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = `rgba(255, 130, 60, ${0.16 * (1 - t)})`;
      ctx.fill();
    }

    // Свечение нагрева на переднем крае
    const heatX = meteor.x - meteor.radius * 0.6;
    const heat = ctx.createRadialGradient(heatX, meteor.y, 2, heatX, meteor.y, meteor.radius);
    heat.addColorStop(0, "rgba(255, 170, 80, 0.4)");
    heat.addColorStop(1, "rgba(255, 170, 80, 0)");
    ctx.fillStyle = heat;
    ctx.beginPath();
    ctx.arc(heatX, meteor.y, meteor.radius, 0, Math.PI * 2);
    ctx.fill();

    // Каменное тело
    ctx.save();
    ctx.translate(meteor.x, meteor.y);
    ctx.rotate(meteor.rot);

    ctx.beginPath();
    for (let i = 0; i < meteor.shape.length; i += 1) {
      const vertex = meteor.shape[i];
      const px = Math.cos(vertex.angle) * vertex.dist;
      const py = Math.sin(vertex.angle) * vertex.dist;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();

    const rock = ctx.createLinearGradient(-meteor.radius, -meteor.radius, meteor.radius, meteor.radius);
    rock.addColorStop(0, meteor.tint.light);
    rock.addColorStop(1, meteor.tint.dark);
    ctx.fillStyle = rock;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(20, 12, 8, 0.45)";
    ctx.stroke();

    for (const crater of meteor.craters) {
      ctx.beginPath();
      ctx.arc(crater.x, crater.y, crater.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(15, 10, 8, 0.28)";
      ctx.fill();
    }

    ctx.restore();
  }
}

// ---------- Бонусы ----------
const bonuses = [];

const BONUS_SPARKLE_COLORS = {
  star: ["#ffe38a", "#ffd166", "#fff3d6"],
  coin: ["#ffd76a", "#ffb020", "#fff3d6"],
  crystal: ["#7ff0d4", "#59d6ff", "#eaffff"],
  shield: ["#9fe0ff", "#7fd4ff", "#e8f8ff"],
  boost: ["#ffe38a", "#ff9a3d", "#ffd166"],
  laser: ["#ffb072", "#ff7a2e", "#ffe38a"],
};

function worldSpeedMultiplier() {
  const boost = rocket.boostTimer > 0 ? BOOST_WORLD_MULTIPLIER : 1;
  const levelSpeed = currentLevelConfig().speed;
  return Math.min(MAX_WORLD_SPEED, currentSpeedMultiplier() * levelSpeed * boost);
}

function bonusWeight(type) {
  const base = BONUS_TYPES[type].weight;
  // «Удача монет» повышает шанс монет за уровень улучшения
  return type === "coin" ? base + upgradeLevel("coinLuck") * 8 : base;
}

function pickBonusType() {
  const entries = Object.entries(BONUS_TYPES);
  const totalWeight = entries.reduce((sum, [type]) => sum + bonusWeight(type), 0);
  let roll = Math.random() * totalWeight;

  for (const [type] of entries) {
    roll -= bonusWeight(type);
    if (roll <= 0) return type;
  }
  return "star";
}

function spawnBonus(forcedType = null, forcedY = null, forcedX = null) {
  const type = forcedType ?? pickBonusType();
  const config = BONUS_TYPES[type];
  const y = forcedY ?? random(50, viewHeight - 50);

  bonuses.push({
    type,
    x: forcedX ?? viewWidth + config.radius + 20,
    baseY: y,
    y,
    speed: BASE_METEOR_SPEED * 0.75 * random(0.9, 1.15),
    radius: config.radius,
    phase: random(0, Math.PI * 2),
    rot: 0,
    spin: random(-1.2, 1.2),
  });
}

function updateBonuses(dt) {
  for (let i = bonuses.length - 1; i >= 0; i -= 1) {
    const bonus = bonuses[i];

    bonus.x -= bonus.speed * worldSpeedMultiplier() * dt;
    bonus.phase += dt * 2.4;
    bonus.rot += bonus.spin * dt;
    bonus.y = bonus.baseY + Math.sin(bonus.phase) * 8;

    const pickupDistance = ROCKET_HIT_RADIUS + bonus.radius;
    const dx = bonus.x - rocket.x;
    const dy = bonus.y - rocket.y;

    if (
      state === GameState.PLAYING &&
      dx * dx + dy * dy < pickupDistance * pickupDistance
    ) {
      applyBonus(bonus.type, bonus.x, bonus.y);
      bonuses.splice(i, 1);
      continue;
    }

    if (bonus.x < -bonus.radius - 40) {
      bonuses.splice(i, 1);
    }
  }
}

function applyBonus(type, x, y) {
  const config = BONUS_TYPES[type];

  if (config.score > 0) {
    addScore(config.score);
    spawnFloatText(x, y, `+${config.score}`);
  }

  if (type === "coin") {
    rocket.coins += 1;
    totalCoins += 1;
    saveTotalCoins();
    ui.coinsCount.textContent = String(rocket.coins);
  } else if (type === "crystal") {
    laserCharge = Math.min(100, laserCharge + CRYSTAL_CHARGE_BONUS);
    spawnFloatText(x, y, `+${CRYSTAL_CHARGE_BONUS}%`, "#7ff0d4");
    updateLaserHud();
  } else if (type === "laser") {
    laserCharge = 100;
    spawnFloatText(x, y, "Лазер!", "#ff9a5c");
    updateLaserHud();
  } else if (type === "shield") {
    rocket.shieldTimer = shieldDuration();
    spawnFloatText(x, y, "Щит!", "#9fe0ff");
  } else if (type === "boost") {
    rocket.boostTimer = boostDuration();
    spawnFloatText(x, y, "Ускорение!", "#ffb072");
  }

  spawnSparkles(x, y, type);
  playPickupSound(type);
  updateEffectsDisplay();
}

function updateEffectsDisplay() {
  const chips = [];
  if (rocket.shieldTimer > 0) {
    chips.push(`<span class="effect-chip effect-shield">🛡 ${rocket.shieldTimer.toFixed(1)} с</span>`);
  }
  if (rocket.boostTimer > 0) {
    chips.push(`<span class="effect-chip effect-boost">⚡ ${rocket.boostTimer.toFixed(1)} с</span>`);
  }
  if (laserTimer > 0) {
    chips.push(`<span class="effect-chip effect-laser">🔥 ${laserTimer.toFixed(1)} с</span>`);
  }
  ui.effects.innerHTML = chips.join("");
}

function updateLevelHud() {
  const config = currentLevelConfig();
  ui.levelDisplay.textContent = `${config.emoji} Уровень ${config.num} · ${config.name}`;
}

function showLevelBanner() {
  const config = currentLevelConfig();
  const warning = config.num === LEVELS.length ? " · ⚠ пришельцы!" : "";
  ui.levelBanner.textContent = `${config.emoji} Уровень ${config.num} — ${config.name}${warning}`;
  ui.levelBanner.classList.remove("show");
  void ui.levelBanner.offsetWidth; // перезапуск анимации
  ui.levelBanner.classList.add("show");
}

// ---------- Рисование бонусов ----------
function starPath(radius) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const dist = i % 2 === 0 ? radius : radius * 0.45;
    const px = Math.cos(angle) * dist;
    const py = Math.sin(angle) * dist;
    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
}

function drawGlow(x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBonuses() {
  for (const bonus of bonuses) {
    const pulse = 1 + Math.sin(bonus.phase * 2) * 0.06;

    ctx.save();
    ctx.translate(bonus.x, bonus.y);
    ctx.scale(pulse, pulse);

    if (bonus.type === "star") {
      drawGlow(0, 0, bonus.radius * 2.2, "rgba(255, 210, 80, 0.35)");
      ctx.rotate(bonus.rot * 0.5);
      const starFill = ctx.createLinearGradient(0, -15, 0, 15);
      starFill.addColorStop(0, "#ffe38a");
      starFill.addColorStop(1, "#ffb020");
      ctx.fillStyle = starFill;
      starPath(bonus.radius);
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(185, 123, 23, 0.9)";
      ctx.stroke();
    } else if (bonus.type === "coin") {
      drawGlow(0, 0, bonus.radius * 2.2, "rgba(255, 205, 70, 0.32)");
      const coinFill = ctx.createLinearGradient(0, -14, 0, 14);
      coinFill.addColorStop(0, "#ffd76a");
      coinFill.addColorStop(1, "#e0a32e");
      ctx.fillStyle = coinFill;
      ctx.beginPath();
      ctx.arc(0, 0, bonus.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#8a6114";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, bonus.radius - 5, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(138, 97, 20, 0.65)";
      ctx.stroke();
      ctx.fillStyle = "rgba(138, 97, 20, 0.55)";
      starPath(bonus.radius - 8);
      ctx.fill();
    } else if (bonus.type === "crystal") {
      drawGlow(0, 0, bonus.radius * 2.3, "rgba(90, 230, 200, 0.35)");
      const crystalFill = ctx.createLinearGradient(-12, -16, 12, 16);
      crystalFill.addColorStop(0, "#b2fff0");
      crystalFill.addColorStop(0.5, "#59d6ff");
      crystalFill.addColorStop(1, "#2fa8a0");
      ctx.fillStyle = crystalFill;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(11, -4);
      ctx.lineTo(7, 13);
      ctx.lineTo(-7, 13);
      ctx.lineTo(-11, -4);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(240, 255, 252, 0.9)";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(-3, 0);
      ctx.lineTo(0, 13);
      ctx.moveTo(-11, -4);
      ctx.lineTo(-3, 0);
      ctx.lineTo(11, -4);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.stroke();
    } else if (bonus.type === "laser") {
      drawGlow(0, 0, bonus.radius * 2.4, "rgba(255, 120, 50, 0.4)");
      const flameFill = ctx.createLinearGradient(0, -18, 0, 16);
      flameFill.addColorStop(0, "#ff7a2e");
      flameFill.addColorStop(1, "#ffd166");
      ctx.fillStyle = flameFill;
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.quadraticCurveTo(10, -6, 8, 4);
      ctx.quadraticCurveTo(6, 13, 0, 16);
      ctx.quadraticCurveTo(-6, 13, -8, 4);
      ctx.quadraticCurveTo(-10, -6, 0, -17);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(120, 40, 5, 0.7)";
      ctx.stroke();
      const coreFill = ctx.createLinearGradient(0, -8, 0, 14);
      coreFill.addColorStop(0, "#fff3d6");
      coreFill.addColorStop(1, "#ffe38a");
      ctx.fillStyle = coreFill;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.quadraticCurveTo(4.5, 0, 0, 12);
      ctx.quadraticCurveTo(-4.5, 0, 0, -7);
      ctx.closePath();
      ctx.fill();
    } else if (bonus.type === "shield") {
      drawGlow(0, 0, bonus.radius * 2.3, "rgba(110, 200, 255, 0.35)");
      const shieldFill = ctx.createLinearGradient(0, -16, 0, 16);
      shieldFill.addColorStop(0, "#9fe0ff");
      shieldFill.addColorStop(1, "#2f7fd6");
      ctx.fillStyle = shieldFill;
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.quadraticCurveTo(12, -13, 13, -5);
      ctx.quadraticCurveTo(13, 8, 0, 16);
      ctx.quadraticCurveTo(-13, 8, -13, -5);
      ctx.quadraticCurveTo(-12, -13, 0, -15);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(235, 250, 255, 0.9)";
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-5, -1);
      ctx.lineTo(-1, 4);
      ctx.lineTo(6, -6);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.stroke();
    } else {
      // ускоритель — молния
      drawGlow(0, 0, bonus.radius * 2.3, "rgba(255, 160, 60, 0.35)");
      const boltFill = ctx.createLinearGradient(0, -15, 0, 15);
      boltFill.addColorStop(0, "#ffe38a");
      boltFill.addColorStop(1, "#ff9a3d");
      ctx.fillStyle = boltFill;
      ctx.beginPath();
      ctx.moveTo(2, -15);
      ctx.lineTo(-8, 2);
      ctx.lineTo(-1, 2);
      ctx.lineTo(-4, 15);
      ctx.lineTo(8, -2);
      ctx.lineTo(1, -2);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "rgba(150, 70, 10, 0.7)";
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ---------- Инопланетяне (только последний уровень) ----------
const enemies = [];
const bolts = [];
let enemySpawnTimer = 0;

const ENEMY_HP = 2;                 // два удара лазером
const ENEMY_RADIUS = 22;
const ENEMY_SPEED = 70;             // дрейф влево, px/с
const ENEMY_TRACK_SPEED = 65;       // скорость слежения по высоте
const ENEMY_FIRE_INTERVAL = 2.3;    // пауза между выстрелами, с
const ENEMY_BOLT_SPEED = 230;
const ENEMY_MAX_ON_SCREEN = 2;
const ENEMY_LASER_HIT_COOLDOWN = 0.3;
const ENEMY_SCORE = 5;
const ENEMY_START_DELAY = 3;

function spawnEnemy(forcedY = null, forcedX = null) {
  enemies.push({
    x: forcedX ?? viewWidth + ENEMY_RADIUS + 30,
    y: forcedY ?? random(viewHeight * 0.2, viewHeight * 0.8),
    vx: ENEMY_SPEED * random(0.8, 1.2),
    radius: ENEMY_RADIUS,
    hp: ENEMY_HP,
    phase: random(0, Math.PI * 2),
    fireTimer: random(1.2, 2.2),
    hitCooldown: 0,
  });
}

function updateEnemies(dt) {
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];

    enemy.x -= enemy.vx * dt;
    // Плавно следит за высотой ракеты
    const dy = rocket.y - enemy.y;
    enemy.y += clamp(dy * 1.2 * dt, -ENEMY_TRACK_SPEED * dt, ENEMY_TRACK_SPEED * dt);
    enemy.y = clamp(enemy.y, enemy.radius, viewHeight - enemy.radius);
    enemy.phase += dt * 2;
    enemy.hitCooldown = Math.max(0, enemy.hitCooldown - dt);

    // Повреждённый пришелец дымит
    if (enemy.hp <= 1 && particles.length < 240 && Math.random() < dt * 6) {
      particles.push({
        x: enemy.x + random(-8, 8),
        y: enemy.y + random(-6, 6),
        vx: random(20, 60),
        vy: random(-20, 20),
        life: random(0.3, 0.6),
        maxLife: 0.6,
        size: random(2, 4),
        color: "rgba(130, 130, 140, 0.7)",
        drag: 0.5,
      });
    }

    // Стрельба по ракете
    enemy.fireTimer -= dt;
    if (
      enemy.fireTimer <= 0 &&
      state === GameState.PLAYING &&
      enemy.x > rocket.x + 80 &&
      bolts.length < 8
    ) {
      enemy.fireTimer = ENEMY_FIRE_INTERVAL * random(0.85, 1.25);
      fireEnemyBolt(enemy);
    }

    if (enemy.x < -enemy.radius - 60) {
      enemies.splice(i, 1);
    }
  }
}

function fireEnemyBolt(enemy) {
  // Прицел в ракету с небольшим разбросом, чтобы можно было увернуться
  const tx = rocket.x + random(-14, 14);
  const ty = rocket.y + random(-14, 14);
  const dx = tx - enemy.x;
  const dy = ty - enemy.y;
  const dist = Math.hypot(dx, dy) || 1;

  bolts.push({
    x: enemy.x - enemy.radius * 0.6,
    y: enemy.y,
    vx: (dx / dist) * ENEMY_BOLT_SPEED,
    vy: (dy / dist) * ENEMY_BOLT_SPEED,
    radius: 5,
    life: 4,
  });
  playEnemyShotSound();
}

function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i -= 1) {
    const bolt = bolts[i];
    bolt.x += bolt.vx * dt;
    bolt.y += bolt.vy * dt;
    bolt.life -= dt;

    const dx = bolt.x - rocket.x;
    const dy = bolt.y - rocket.y;
    const hitDistance = ROCKET_HIT_RADIUS + bolt.radius;

    if (state === GameState.PLAYING && dx * dx + dy * dy < hitDistance * hitDistance) {
      bolts.splice(i, 1);
      if (rocket.shieldTimer > 0) {
        // Щит поглощает плазму
        spawnSparkles(bolt.x, bolt.y, "shield");
        playShieldBlockSound();
      } else if (invulnTimer <= 0) {
        loseLife();
      }
      continue;
    }

    if (bolt.life <= 0 || bolt.x < -20 || bolt.y < -20 || bolt.y > viewHeight + 20) {
      bolts.splice(i, 1);
    }
  }
}

// Первый удар лазера повреждает, второй — уничтожает
function damageEnemy(index) {
  const enemy = enemies[index];
  enemy.hp -= 1;

  if (enemy.hp <= 0) {
    explodeEnemy(index);
    addScore(ENEMY_SCORE, true);
  } else {
    enemy.hitCooldown = ENEMY_LASER_HIT_COOLDOWN;
    particles.push({
      x: enemy.x,
      y: enemy.y,
      vx: 0,
      vy: 0,
      life: 0.16,
      maxLife: 0.16,
      size: enemy.radius,
      color: "rgba(200, 255, 220, 0.85)",
      drag: 0,
    });
    playEnemyHitSound();
  }
}

function explodeEnemy(index) {
  const enemy = enemies[index];
  const colors = ["#8affc1", "#59d6ff", "#c58aff", "#fff3d6"];

  particles.push({
    x: enemy.x,
    y: enemy.y,
    vx: 0,
    vy: 0,
    life: 0.2,
    maxLife: 0.2,
    size: enemy.radius * 1.2,
    color: "rgba(220, 255, 235, 0.9)",
    drag: 0,
  });

  for (let i = 0; i < 22; i += 1) {
    const angle = random(0, Math.PI * 2);
    const speed = random(50, 260);
    const life = random(0.35, 0.85);
    particles.push({
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: random(2, 4.5),
      color: pick(colors),
      drag: 1.6,
    });
  }

  enemies.splice(index, 1);
  playEnemyDieSound();
}

// ---------- Рисование пришельцев ----------
function drawEnemies() {
  for (const enemy of enemies) {
    const hover = Math.sin(enemy.phase) * 3;

    ctx.save();
    ctx.translate(enemy.x, enemy.y + hover);
    drawGlow(0, 6, enemy.radius * 1.8, "rgba(120, 255, 170, 0.26)");

    // Корпус-тарелка
    const bodyGrad = ctx.createLinearGradient(0, -6, 0, 14);
    bodyGrad.addColorStop(0, "#9ad7ff");
    bodyGrad.addColorStop(1, "#4a5fc0");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, 4, enemy.radius, enemy.radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(20, 30, 60, 0.5)";
    ctx.stroke();

    // Купол
    const domeGrad = ctx.createLinearGradient(0, -18, 0, 4);
    domeGrad.addColorStop(0, "rgba(200, 255, 220, 0.95)");
    domeGrad.addColorStop(1, "rgba(120, 255, 170, 0.55)");
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(0, -1, enemy.radius * 0.55, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(20, 30, 60, 0.4)";
    ctx.stroke();

    // Пришелец в куполе
    ctx.fillStyle = "#2e7d4f";
    ctx.beginPath();
    ctx.arc(0, -3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0c1a12";
    ctx.beginPath();
    ctx.ellipse(-2, -4, 1.6, 2.2, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(2, -4, 1.6, 2.2, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Огни на тарелке: зелёные пока 2 хп, красные после первого удара
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.arc(i * enemy.radius * 0.55, 6, 2, 0, Math.PI * 2);
      ctx.fillStyle = enemy.hp > 1 ? "#ffd166" : "#ff7a5c";
      ctx.fill();
    }

    // Мигание повреждённого корпуса
    if (enemy.hp <= 1 && Math.floor(elapsedTime * 6) % 2 === 0) {
      ctx.fillStyle = "rgba(255, 90, 60, 0.2)";
      ctx.beginPath();
      ctx.ellipse(0, 4, enemy.radius, enemy.radius * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawBolts() {
  for (const bolt of bolts) {
    // Хвост
    ctx.strokeStyle = "rgba(140, 255, 190, 0.5)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bolt.x - bolt.vx * 0.045, bolt.y - bolt.vy * 0.045);
    ctx.lineTo(bolt.x, bolt.y);
    ctx.stroke();

    // Свечение
    const glow = ctx.createRadialGradient(bolt.x, bolt.y, 1, bolt.x, bolt.y, bolt.radius * 2.4);
    glow.addColorStop(0, "rgba(120, 255, 170, 0.55)");
    glow.addColorStop(1, "rgba(120, 255, 170, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bolt.x, bolt.y, bolt.radius * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Ядро
    ctx.beginPath();
    ctx.arc(bolt.x, bolt.y, bolt.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#eafff3";
    ctx.fill();
  }
}

// ---------- Частицы (искры и взрыв) ----------
const particles = [];

function explodeRocket() {
  for (let i = 0; i < 42; i += 1) {
    const angle = random(0, Math.PI * 2);
    const speed = random(60, 380);
    const life = random(0.45, 1.1);
    particles.push({
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: random(2, 6),
      color: pick(EXPLOSION_COLORS),
      drag: 1.8,
    });
  }

  // Яркая вспышка
  particles.push({
    x: rocket.x,
    y: rocket.y,
    vx: 0,
    vy: 0,
    life: 0.22,
    maxLife: 0.22,
    size: 46,
    color: "rgba(255, 240, 210, 0.9)",
    drag: 0,
  });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const particle = particles[i];
    particle.life -= dt;

    if (particle.life <= 0) {
      particles.splice(i, 1);
      continue;
    }

    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= 1 - particle.drag * dt;
    particle.vy *= 1 - particle.drag * dt;
  }
}

function drawParticles() {
  for (const particle of particles) {
    const alpha = Math.max(0, particle.life / particle.maxLife);
    ctx.globalAlpha = alpha;

    if (particle.text) {
      ctx.font = "800 20px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = particle.color;
      ctx.fillText(particle.text, particle.x, particle.y);
      continue;
    }

    ctx.beginPath();
    ctx.arc(
      particle.x,
      particle.y,
      Math.max(0.5, particle.size * (0.4 + 0.6 * alpha)),
      0,
      Math.PI * 2
    );
    ctx.fillStyle = particle.color;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function spawnSparkles(x, y, type) {
  const colors = BONUS_SPARKLE_COLORS[type] ?? EXPLOSION_COLORS;
  for (let i = 0; i < 14; i += 1) {
    const angle = random(0, Math.PI * 2);
    const speed = random(40, 190);
    const life = random(0.3, 0.7);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: random(1.5, 3.5),
      color: pick(colors),
      drag: 2.2,
    });
  }
}

function spawnFloatText(x, y, text, color = "#ffd166") {
  particles.push({
    x,
    y: y - 14,
    vx: 0,
    vy: -46,
    life: 0.9,
    maxLife: 0.9,
    size: 0,
    color,
    text,
    drag: 0,
  });
}

// ---------- Столкновения ----------
function checkCollisions() {
  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const meteor = meteors[i];
    const dx = meteor.x - rocket.x;
    const dy = meteor.y - rocket.y;
    const hitDistance = ROCKET_HIT_RADIUS + meteor.radius * 0.8;

    if (dx * dx + dy * dy < hitDistance * hitDistance) {
      if (rocket.shieldTimer > 0) {
        // Щит гасит удар, не тратя жизнь
        destroyMeteorWithBurst(i);
      } else if (invulnTimer > 0) {
        // Неуязвимость: пролетаем сквозь метеорит
        continue;
      } else {
        destroyMeteorWithBurst(i);
        loseLife();
      }
      return;
    }
  }

  // Столкновение с тарелкой пришельца
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];
    const dx = enemy.x - rocket.x;
    const dy = enemy.y - rocket.y;
    const hitDistance = ROCKET_HIT_RADIUS + enemy.radius * 0.85;

    if (dx * dx + dy * dy >= hitDistance * hitDistance) continue;

    if (rocket.shieldTimer > 0) {
      // Щит уничтожает пришельца
      explodeEnemy(i);
      addScore(ENEMY_SCORE, true);
    } else if (invulnTimer > 0) {
      continue;
    } else {
      explodeEnemy(i);
      loseLife();
    }
    return;
  }
}

// ---------- Жизни ----------
function updateLivesHud() {
  ui.livesDisplay.textContent = "❤️".repeat(lives) + "🖤".repeat(Math.max(0, maxLives - lives));
}

function loseLife() {
  if (lives <= 0) return;

  lives -= 1;
  updateLivesHud();

  if (lives <= 0) {
    crash();
    return;
  }

  // Смягчённый удар: мигание, тряска и отброс от опасного места
  invulnTimer = INVULN_DURATION;
  shakeTime = 0.3;
  shakeDuration = 0.3;
  rocket.vy = rocket.y < viewHeight / 2 ? 300 : -300;
  spawnFloatText(rocket.x, rocket.y - 40, "❤️ Осталось: " + lives, "#ff9c9c");
  playHitSound();
}

// Метеорит разбивается о щит или лазер: вспышка → частицы → исчезновение
function destroyMeteorWithBurst(index) {
  const meteor = meteors[index];
  const colors = [meteor.tint.light, meteor.tint.dark, "#ff8c42", "#ffd166"];

  particles.push({
    x: meteor.x,
    y: meteor.y,
    vx: 0,
    vy: 0,
    life: 0.18,
    maxLife: 0.18,
    size: meteor.radius * 1.1,
    color: "rgba(255, 240, 200, 0.9)",
    drag: 0,
  });

  for (let i = 0; i < 20; i += 1) {
    const angle = random(0, Math.PI * 2);
    const speed = random(50, 260);
    const life = random(0.3, 0.8);
    particles.push({
      x: meteor.x,
      y: meteor.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: random(1.5, 4.5),
      color: pick(colors),
      drag: 1.6,
    });
  }

  meteors.splice(index, 1);
  playShieldBlockSound();
}

// ---------- Супер-лазер ----------
function activateLaser() {
  if (state !== GameState.PLAYING || paused) return;
  if (laserTimer > 0 || laserCharge < 100) return;

  laserTimer = laserDuration();
  playLaserStartSound();
  startLaserSound();
  updateEffectsDisplay();
  updateLaserHud();
}

function updateLaserHud() {
  const percent = Math.round(laserCharge);
  ui.laserPercent.textContent = `${percent}%`;
  ui.laserFill.style.width = `${percent}%`;
  ui.laserHud.classList.toggle("ready", percent >= 100 && laserTimer <= 0);
  ui.laserButton.classList.toggle(
    "hidden",
    !(state === GameState.PLAYING && !paused && laserTimer <= 0 && laserCharge >= 100)
  );
}

// Луч уничтожает все метеориты на своей линии впереди ракеты
function checkLaserHits() {
  if (laserTimer <= 0) return;

  const noseX = rocket.x + 24;
  for (let i = meteors.length - 1; i >= 0; i -= 1) {
    const meteor = meteors[i];
    if (meteor.x + meteor.radius * 0.6 < noseX) continue; // позади луча
    if (Math.abs(meteor.y - rocket.y) > meteor.radius * 0.8 + BEAM_HALF_THICKNESS) continue;

    destroyMeteorWithBurst(i);
    addScore(1, true);

    if (laserPopSoundTimer <= 0) {
      playTone("square", 320, 70, 0.16, 0.08);
      laserPopSoundTimer = 0.15;
    }
  }

  // Пришельцу нужны два попадания луча
  for (let i = enemies.length - 1; i >= 0; i -= 1) {
    const enemy = enemies[i];
    if (enemy.hitCooldown > 0) continue;
    if (enemy.x + enemy.radius * 0.6 < noseX) continue;
    if (Math.abs(enemy.y - rocket.y) > enemy.radius + BEAM_HALF_THICKNESS) continue;

    damageEnemy(i);
  }

  // Луч сметает и плазму пришельцев
  for (let i = bolts.length - 1; i >= 0; i -= 1) {
    const bolt = bolts[i];
    if (bolt.x < noseX) continue;
    if (Math.abs(bolt.y - rocket.y) > BEAM_HALF_THICKNESS + bolt.radius) continue;
    spawnSparkles(bolt.x, bolt.y, "shield");
    bolts.splice(i, 1);
  }
}

function drawLaser() {
  const noseX = rocket.x + 30;
  const y = rocket.y;
  const pulse = 1 + Math.sin(elapsedTime * 28) * 0.18;
  const fade = Math.min(1, laserTimer / 0.35); // плавное включение и выключение
  const half = BEAM_HALF_THICKNESS * pulse;
  const length = viewWidth - noseX;

  ctx.save();
  ctx.globalAlpha = fade;

  // Внешнее свечение
  const outer = ctx.createLinearGradient(noseX, 0, viewWidth, 0);
  outer.addColorStop(0, "rgba(255, 170, 80, 0.5)");
  outer.addColorStop(1, "rgba(255, 120, 40, 0.12)");
  ctx.fillStyle = outer;
  ctx.fillRect(noseX, y - half * 1.7, length, half * 3.4);

  // Средний слой
  ctx.fillStyle = "rgba(255, 205, 120, 0.7)";
  ctx.fillRect(noseX, y - half * 0.85, length, half * 1.7);

  // Раскалённое ядро
  ctx.fillStyle = "rgba(255, 250, 230, 0.95)";
  ctx.fillRect(noseX, y - half * 0.3, length, half * 0.6);

  // Энергетические сгустки, летящие вдоль луча
  ctx.fillStyle = "rgba(255, 245, 210, 0.85)";
  for (let i = 0; i < 5; i += 1) {
    const t = (elapsedTime * 2.2 + i * 0.2) % 1;
    ctx.beginPath();
    ctx.arc(noseX + t * length, y, 3.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  // Дуло у носа ракеты
  const muzzle = ctx.createRadialGradient(noseX, y, 2, noseX, y, 28 * pulse);
  muzzle.addColorStop(0, "rgba(255, 250, 220, 0.95)");
  muzzle.addColorStop(0.5, "rgba(255, 180, 90, 0.6)");
  muzzle.addColorStop(1, "rgba(255, 140, 50, 0)");
  ctx.fillStyle = muzzle;
  ctx.beginPath();
  ctx.arc(noseX, y, 28 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ---------- Счёт и экраны ----------
function addScore(points = 1, silent = false) {
  const oldMultiplier = currentSpeedMultiplier();
  score += points;
  ui.score.textContent = String(score);
  ui.score.classList.remove("bump");
  void ui.score.offsetWidth; // перезапуск анимации
  ui.score.classList.add("bump");
  if (!silent) {
    playScoreSound();
  }
  if (state === GameState.PLAYING && currentSpeedMultiplier() > oldMultiplier) {
    spawnFloatText(rocket.x, rocket.y - 36, "Быстрее!", "#ffb072");
  }
}

function showPanel(panel) {
  for (const element of [ui.startPanel, ui.gameoverPanel, ui.pausePanel]) {
    element.classList.toggle("hidden", element !== panel);
  }
}

function startGame() {
  meteors.length = 0;
  bonuses.length = 0;
  enemies.length = 0;
  bolts.length = 0;
  particles.length = 0;
  enemySpawnTimer = ENEMY_START_DELAY;
  score = 0;
  spawnTimer = 1.1;
  bonusTimer = 2.5;
  hudTimer = 0;
  shakeTime = 0;
  paused = false;
  resetRocket();

  rocket.coins = 0;
  rocket.shieldTimer = 0;
  rocket.boostTimer = 0;
  laserTimer = 0;
  laserCharge = 100;
  stopLaserSound();

  // Новый полёт: первый уровень и полные жизни
  prevLevelIndex = levelIndex;
  levelIndex = 1;
  bgFade = prevLevelIndex !== 1 ? 0 : 1;
  maxLives = START_LIVES + upgradeLevel("lives");
  lives = maxLives;
  invulnTimer = 0;

  state = GameState.PLAYING;
  showPanel(null);
  ui.score.textContent = "0";
  ui.score.classList.remove("hidden");
  ui.coinsCount.textContent = "0";
  ui.coinsDisplay.classList.remove("hidden");
  ui.levelDisplay.classList.remove("hidden");
  ui.livesDisplay.classList.remove("hidden");
  updateEffectsDisplay();
  updateLaserHud();
  updateLevelHud();
  updateLivesHud();

  flap();
}

function crash() {
  if (state === GameState.GAMEOVER) return; // защита от двойной аварии за кадр
  state = GameState.GAMEOVER;
  gameOverAt = performance.now();
  rocket.shieldTimer = 0;
  rocket.boostTimer = 0;
  laserTimer = 0;
  invulnTimer = 0;
  stopLaserSound();
  updateEffectsDisplay();
  updateLaserHud();
  explodeRocket();
  shakeTime = 0.5;
  shakeDuration = 0.5;
  playCrashSound();

  if (score > bestScore) {
    bestScore = score;
    saveBestScore();
  }
  if (levelIndex > bestLevel) {
    bestLevel = levelIndex;
    saveBestLevel();
  }

  window.setTimeout(() => {
    if (state !== GameState.GAMEOVER) return;
    const config = currentLevelConfig();
    ui.finalScore.textContent = String(score);
    ui.bestEnd.textContent = String(bestScore);
    ui.coinsRun.textContent = String(rocket.coins);
    ui.coinsTotalEnd.textContent = String(totalCoins);
    ui.coinsTotalStart.textContent = String(totalCoins);
    ui.finalLevel.textContent = `${config.emoji} Уровень ${config.num} · ${config.name}`;
    ui.score.classList.add("hidden");
    ui.coinsDisplay.classList.add("hidden");
    ui.levelDisplay.classList.add("hidden");
    ui.livesDisplay.classList.add("hidden");
    showPanel(ui.gameoverPanel);
  }, 650);
}

// При паузе замораживаем и звук (гул лазера и прочее оживают на том же месте)
function setAudioPaused(value) {
  if (!audioContext) return;
  try {
    if (value) {
      audioContext.suspend();
    } else {
      audioContext.resume();
    }
  } catch (error) {
    // без звука пауза всё равно работает
  }
}

function showPauseView(view) {
  ui.pauseMain.classList.toggle("hidden", view !== "main");
  ui.pauseSettingsView.classList.toggle("hidden", view !== "settings");
}

function setPaused(value) {
  if (state !== GameState.PLAYING) return;
  paused = value;
  setAudioPaused(value);
  applyMusicState(); // музыка ставится на паузу вместе с игрой
  if (value) {
    showPauseView("main");
  }
  showPanel(value ? ui.pausePanel : null);
}

// ---------- Главное меню ----------
function showMenuView(view) {
  menuView = view;
  ui.menuMain.classList.toggle("hidden", view !== "main");
  ui.menuSettings.classList.toggle("hidden", view !== "settings");
  ui.menuUpgrades.classList.toggle("hidden", view !== "upgrades");
}

function returnToMenu() {
  state = GameState.READY;
  paused = false;
  setAudioPaused(false);
  meteors.length = 0;
  bonuses.length = 0;
  enemies.length = 0;
  bolts.length = 0;
  particles.length = 0;
  laserTimer = 0;
  stopLaserSound();
  resetRocket();
  showMenuView("main");
  showPanel(ui.startPanel);
  ui.bestStart.textContent = String(bestScore);
  ui.bestLevelStart.textContent = `${LEVELS[bestLevel - 1].emoji} ${LEVELS[bestLevel - 1].name}`;
  ui.coinsTotalStart.textContent = String(totalCoins);
  ui.coinsTotalUpgrades.textContent = String(totalCoins);
  ui.score.classList.add("hidden");
  ui.coinsDisplay.classList.add("hidden");
  ui.levelDisplay.classList.add("hidden");
  ui.livesDisplay.classList.add("hidden");
  updateLaserHud();
}

function primaryAction() {
  if (state === GameState.READY && menuView === "main") {
    startGame();
  } else if (state === GameState.PLAYING && !paused) {
    flap();
  } else if (state === GameState.GAMEOVER && performance.now() - gameOverAt > 600) {
    startGame();
  }
}

// ---------- Управление ----------
window.addEventListener("keydown", (event) => {
  // Не мешаем слайдеру громкости и другим полям настроек
  if (event.target instanceof HTMLInputElement) return;
  if (FLAP_KEYS.has(event.code)) {
    event.preventDefault();
    if (event.repeat) return;
    ensureAudio();
    primaryAction();
  } else if (event.code === "KeyP" || event.code === "Escape") {
    if (state === GameState.PLAYING) {
      setPaused(!paused);
    }
  } else if (event.code === "Enter" || event.code === "KeyL") {
    event.preventDefault();
    ensureAudio();
    activateLaser();
  }
});

stage.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  ensureAudio();
  primaryAction();
});

// Кнопка «Играть снова» обрабатывается отдельно, чтобы не было двойного запуска
ui.restartButton.addEventListener("pointerdown", (event) => event.stopPropagation());
ui.restartButton.addEventListener("click", (event) => {
  event.stopPropagation();
  ensureAudio();
  if (state === GameState.GAMEOVER) {
    startGame();
  }
  ui.restartButton.blur();
});

// Кнопка супер-лазера (удобно для тач-экранов)
ui.laserButton.addEventListener("pointerdown", (event) => event.stopPropagation());
ui.laserButton.addEventListener("click", (event) => {
  event.stopPropagation();
  ensureAudio();
  activateLaser();
  ui.laserButton.blur();
});

// ---------- Главное меню ----------
ui.playButton.addEventListener("click", () => {
  ensureAudio();
  startGame();
});

ui.settingsButton.addEventListener("click", () => {
  applySettingsUi();
  showMenuView("settings");
});

ui.upgradesButton.addEventListener("click", () => {
  renderUpgrades();
  showMenuView("upgrades");
});

ui.settingsBack.addEventListener("click", () => showMenuView("main"));
ui.upgradesBack.addEventListener("click", () => showMenuView("main"));

ui.menuButton.addEventListener("click", () => {
  if (state === GameState.GAMEOVER) {
    returnToMenu();
  }
});

ui.pauseContinue.addEventListener("click", () => {
  setPaused(false);
});

ui.pauseSettings.addEventListener("click", () => {
  showPauseView("settings");
});

ui.pauseSettingsBack.addEventListener("click", () => {
  showPauseView("main");
});

ui.pauseMenu.addEventListener("click", () => {
  returnToMenu();
});

// Один и тот же набор настроек работает и в меню, и в паузе
function wireSettingsControls(soundToggle, musicToggle, slider) {
  soundToggle.addEventListener("click", () => {
    settings.sound = !settings.sound;
    saveSettings();
    applySettingsUi();
    if (!settings.sound) {
      stopLaserSound();
    } else {
      ensureAudio();
      playScoreSound(); // пробный звук, чтобы слышно было громкость
    }
  });

  musicToggle.addEventListener("click", () => {
    settings.music = !settings.music;
    saveSettings();
    applySettingsUi();
    ensureAudio();
  });

  slider.addEventListener("input", () => {
    settings.volume = Number(slider.value) / 100;
    saveSettings();
    applySettingsUi();
  });

  slider.addEventListener("change", () => {
    ensureAudio();
    playScoreSound(); // пробный звук после выбора громкости
  });
}

wireSettingsControls(ui.soundToggle, ui.musicToggle, ui.volumeSlider);
wireSettingsControls(ui.pauseSoundToggle, ui.pauseMusicToggle, ui.pauseVolumeSlider);

// Кнопки в панелях не должны запускать игру кликом сквозь панель
for (const control of document.querySelectorAll(".panel button, .panel input")) {
  control.addEventListener("pointerdown", (event) => event.stopPropagation());
}

// ---------- Магазин улучшений ----------
function buyUpgrade(id) {
  const config = UPGRADES[id];
  const level = upgradeLevel(id);
  if (level >= config.maxLevel) return;

  const price = config.prices[level];
  if (totalCoins < price) return;

  totalCoins -= price;
  upgrades[id] = level + 1;
  saveTotalCoins();
  saveUpgrades();
  playPickupSound("coin"); // звон покупки
  renderUpgrades();
}

function renderUpgrades() {
  ui.coinsTotalUpgrades.textContent = String(totalCoins);
  ui.coinsTotalStart.textContent = String(totalCoins);
  ui.upgradesList.innerHTML = "";

  for (const [id, config] of Object.entries(UPGRADES)) {
    const level = upgradeLevel(id);
    const maxed = level >= config.maxLevel;
    const price = maxed ? 0 : config.prices[level];
    const pips = "◆".repeat(level) + "◇".repeat(config.maxLevel - level);

    const row = document.createElement("div");
    row.className = "upgrade-row";
    row.innerHTML = `
      <div class="upgrade-info">
        <div class="upgrade-name">${config.name} <span class="upgrade-pips">${pips}</span></div>
        <div class="upgrade-desc">${config.desc}</div>
      </div>
      <button class="upgrade-buy" data-upgrade="${id}" ${maxed || totalCoins < price ? "disabled" : ""}>
        ${maxed ? "МАКС" : `${price} 🪙`}
      </button>
    `;
    ui.upgradesList.appendChild(row);
  }

  for (const button of ui.upgradesList.querySelectorAll(".upgrade-buy")) {
    button.addEventListener("pointerdown", (event) => event.stopPropagation());
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      ensureAudio();
      buyUpgrade(button.dataset.upgrade);
    });
  }
}

stage.addEventListener("contextmenu", (event) => event.preventDefault());

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === GameState.PLAYING && !paused) {
    setPaused(true);
  }
});

// ---------- Игровой цикл ----------
function update(dt) {
  elapsedTime += dt;
  updateStars(dt);
  updateParticles(dt);

  // Смена уровня по очкам: каждые 40 очков — новый мир
  const targetLevel = levelFromScore(score);
  if (targetLevel > levelIndex && state === GameState.PLAYING) {
    prevLevelIndex = levelIndex;
    levelIndex = targetLevel;
    bgFade = 0;
    showLevelBanner();
    playLevelUpSound();
    updateLevelHud();
  }
  if (bgFade < 1) {
    bgFade = Math.min(1, bgFade + dt / 1.2);
  }
  if (invulnTimer > 0) {
    invulnTimer = Math.max(0, invulnTimer - dt);
  }

  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
  }

  if (state === GameState.READY) {
    rocket.bobTimer += dt;
    rocket.y = rocket.baseY + Math.sin(rocket.bobTimer * 2.4) * 9;
    rocket.tilt = Math.sin(rocket.bobTimer * 2.4) * 0.06;
  } else if (state === GameState.PLAYING) {
    updateRocket(dt);

    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnMeteor();
      spawnTimer = Math.max(0.45, currentSpawnInterval() * random(0.75, 1.2));
    }

    // На высоких уровнях бонусов чуть больше — иначе не выжить
    bonusTimer -= dt;
    if (bonusTimer <= 0) {
      spawnBonus();
      bonusTimer = random(3.5, 6.5) * (1 - (levelIndex - 1) * 0.07);
    }

    // Инопланетяне атакуют только в глубоком космосе
    if (levelIndex === LEVELS.length) {
      enemySpawnTimer -= dt;
      if (enemySpawnTimer <= 0 && enemies.length < ENEMY_MAX_ON_SCREEN) {
        spawnEnemy();
        enemySpawnTimer = random(6, 9);
      }
    } else {
      enemySpawnTimer = ENEMY_START_DELAY;
    }

    updateMeteors(dt);
    updateBonuses(dt);
    updateEnemies(dt);
    updateBolts(dt);
    checkCollisions();
    checkLaserHits();

    // Лазер: разряд при стрельбе, восстановление +10% за 2 секунды
    if (laserTimer > 0) {
      laserTimer = Math.max(0, laserTimer - dt);
      laserCharge = (laserTimer / laserDuration()) * 100;
      if (laserTimer === 0) {
        stopLaserSound();
        updateEffectsDisplay();
        updateLaserHud();
      }
    } else if (laserCharge < 100) {
      laserCharge = Math.min(100, laserCharge + LASER_REGEN_RATE * dt);
    }
    laserPopSoundTimer = Math.max(0, laserPopSoundTimer - dt);

    hudTimer += dt;
    if (hudTimer >= 0.1) {
      hudTimer = 0;
      updateEffectsDisplay();
      updateLaserHud();
    }
  } else {
    updateMeteors(dt); // после аварии метеориты просто улетают
    updateBonuses(dt);
    updateEnemies(dt);
    updateBolts(dt);
  }
}

function render() {
  drawBackground();

  ctx.save();
  if (shakeTime > 0) {
    const power = SHAKE_POWER * (shakeTime / shakeDuration);
    ctx.translate(random(-power, power), random(-power, power));
  }

  drawStars();

  // Линии скорости при ускорении
  if (state === GameState.PLAYING && rocket.boostTimer > 0) {
    ctx.strokeStyle = "rgba(255, 215, 140, 0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i += 1) {
      const y = random(0, viewHeight);
      const x = random(0, viewWidth);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + random(50, 130), y);
      ctx.stroke();
    }
  }

  drawMeteors();
  drawBonuses();
  drawEnemies();
  drawBolts();
  if (laserTimer > 0) {
    drawLaser();
  }
  if (state !== GameState.GAMEOVER) {
    drawRocket();
  }
  drawParticles();

  ctx.restore();
}

let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (!paused) {
    update(dt);
  }
  render();
  requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
ui.bestStart.textContent = String(bestScore);
ui.coinsTotalStart.textContent = String(totalCoins);
ui.bestLevelStart.textContent = `${LEVELS[bestLevel - 1].emoji} ${LEVELS[bestLevel - 1].name}`;
showPanel(ui.startPanel);
applySettingsUi();
updateLaserHud();
updateLevelHud();
updateLivesHud();
requestAnimationFrame(gameLoop);

// Отладочный режим для проверки механик: открывай страницу с ?debug в адресе
if (new URLSearchParams(window.location.search).has("debug")) {
  window.__spaceDash = {
    rocket,
    startGame,
    spawnBonus,
    spawnMeteor,
    activateLaser,
    setLaserCharge: (value) => {
      laserCharge = value;
      updateLaserHud();
    },
    getLaserCharge: () => laserCharge,
    getLaserTimer: () => laserTimer,
    setScore: (value) => {
      score = value;
      ui.score.textContent = String(value);
    },
    getSpeedMultiplier: () => currentSpeedMultiplier(),
    getWorldSpeed: () => worldSpeedMultiplier(),
    getLevelIndex: () => levelIndex,
    getLives: () => lives,
    getSpawnInterval: () => currentSpawnInterval(),
    getMusic: () => ({
      paused: musicTrack.paused,
      time: Number(musicTrack.currentTime.toFixed(1)),
      volume: musicTrack.volume,
    }),
    spawnEnemy,
    enemyCount: () => enemies.length,
    boltCount: () => bolts.length,
    enemyHp: () => (enemies[0] ? enemies[0].hp : 0),
    getState: () => state,
    meteorCount: () => meteors.length,
    bonusCount: () => bonuses.length,
  };
}
