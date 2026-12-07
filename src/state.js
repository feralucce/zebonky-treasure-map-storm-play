// Game progress. Kept only in this browser (localStorage), never sent anywhere.
// Storage can be missing or blocked (private windows, previews), so every
// read and write is guarded and the game still runs without it.

import { LEVELS, PATHS, START_NODE, PLAY_BIOMES, biomeLevels } from './data/world.js?v=8a4f3ae';
import { DEFAULT_DIFFICULTY, difficultyById } from './data/difficulty.js?v=8a4f3ae';
import { DEFAULT_CHARACTER, characterById } from './data/characters.js?v=8a4f3ae';
import { bankFor, questionKey } from './data/questions.js?v=8a4f3ae';
import { BUILD } from './version.js?v=8a4f3ae';

const KEY = 'zebonky-tms-save-v1';
// The save before the last one, kept in case the last one is damaged.
const BACKUP = `${KEY}-backup`;

// A stored save that reads back as a save, or null.
function readSave(raw) {
  try {
    const d = raw && JSON.parse(raw);
    return d && typeof d === 'object' && !Array.isArray(d) ? d : null;
  } catch (e) {
    return null;
  }
}

function fresh() {
  return {
    at: START_NODE,
    cleared: {},    // levelId -> { normal: bool, secret: bool }
    treasure: {},   // levelId -> [itemId, ...]
    revealed: [],   // open paths already announced, so new ones can animate in
    walked: [],     // paths walked at least once: only these show paw prints
    tamed: {},      // levelId -> true once every wild Zebonky in it was tamed
    difficulty: DEFAULT_DIFFICULTY,  // the map's slider: junior, explorer or pioneer
    // What the player looks like: the character, and later the parts of the
    // look (data/characters.js LOOK_SLOTS); null = that character's own.
    look: { character: DEFAULT_CHARACTER, hair: null, hat: null, outfit: null, shoes: null },
    view: null,         // the biome the map is zoomed into, or null for the whole map
    biomeDone: {},      // biome -> true once its finish has been shown (zoomed out for)
    // Per difficulty (the user, 2026-10-25): every question answered right,
    // band -> biome -> [question keys]; and the companions it has earned,
    // band -> [biomes], with the one chosen, band -> biome. A companion is
    // earned by answering a biome's whole bank on that difficulty, and
    // travels with them only while they play that difficulty.
    answered: {},
    companionsBy: {},
    companionBy: {},
    // The Z paw prints earned, per level per difficulty:
    // band -> levelId -> { letters, paid } (paws.js).
    rewardsBy: {},
    // Saves made after Storm Canopy became its own five levels (2026-12-01).
    canopySplit: true,
  };
}

export const pathKey = (p) => `${p.from}>${p.to}`;

export const state = {
  data: fresh(),

  // A save that can't be read is copied aside (never overwritten) and the
  // backup is loaded instead (lesson REL-04, Louis's game-pipeline-kit; it
  // used to start a blank game and write over the damaged one).
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      let d = readSave(raw);
      if (raw && !d) {
        localStorage.setItem(`${KEY}-unreadable-${Date.now()}`, raw);
        d = readSave(localStorage.getItem(BACKUP));
      }
      this.data = d ? { ...fresh(), ...d } : fresh();
    } catch (e) {
      this.data = fresh();
    }
    this.migrate();
    // An old save can stand on a level that's no longer open (the start moved).
    if (!LEVELS[this.data.at] || !this.isNodeOpen(this.data.at)) this.data.at = START_NODE;
  },

  // Saves from before companions were per difficulty: theirs stay with the
  // difficulty the save was on.
  migrate() {
    const d = this.data;
    if (Array.isArray(d.companions) && d.companions.length && !Object.keys(d.companionsBy || {}).length) {
      const band = this.difficulty().id;
      d.companionsBy = { [band]: [...d.companions] };
      d.companionBy = { [band]: d.companion || d.companions[0] };
    }
    delete d.companions;
    delete d.companion;
    this.splitCanopy();
  },

  // Storm Canopy was Rainforest 5; since 2026-12-01 it is five levels of its
  // own (canopy-1 to 5, after a new Rainforest 5), and Canopy 5 opens the
  // three areas. A save from before: what was earned on the old
  // Rainforest 5 moves to Canopy 1 (the same level), all but its treasures.
  // Someone who had
  // finished it had the three areas open, so the new Rainforest 5 and
  // Canopy 1 to 5 count as played (replayable as ever) and nothing they
  // had open closes.
  splitCanopy() {
    const d = this.data;
    if (d.canopySplit) return;
    d.canopySplit = true;
    const OLD = 'cumulus-5';
    const NEW = 'canopy-1';
    const move = (o) => {
      if (o && o[OLD] !== undefined) {
        o[NEW] = o[OLD];
        delete o[OLD];
      }
    };
    const wasDone = d.cleared && d.cleared[OLD];
    // (its treasures are the rainforest's, which Canopy 1 doesn't have: they
    // stay with Rainforest 5)
    [d.cleared, d.tamed].forEach(move);
    Object.values(d.rewardsBy || {}).forEach(move);
    if (d.at === OLD && wasDone) d.at = NEW;
    if (wasDone) {
      [OLD, ...biomeLevels('canopy')].forEach((id) => {
        if (!d.cleared[id]) d.cleared[id] = { normal: true, secret: false };
      });
      d.biomeDone = { ...(d.biomeDone || {}), canopy: true };
    }
  },

  // Set while the level designer is test-playing a drawing.
  noSave: false,

  // Inspection mode (index.html?inspect=1, the user, 2026-10-25): the whole
  // game as normal, every level open, without the explorer and without
  // touching the saved game.
  inspectAll: false,

  startInspection() {
    this.inspectAll = true;
    this.noSave = true;
    const keys = PATHS.map(pathKey);
    this.data = { ...fresh(), difficulty: this.data.difficulty, look: this.data.look, revealed: keys, walked: keys };
  },

  // The unlock demo (index.html?unlockdemo=dorsal, the user, 2026-11-16: "a demo
  // of what happens when we unlock the next area"): the map opens as if the
  // biome's fifth level was just finished, so the real unlock plays out:
  // zoom out, the "explored" card, the next area's dot, colour and name.
  // `b` is the biome just finished: dorsal (opens the rainforest) or
  // cumulus (opens the shores, the mountains and the plains at once).
  // Nothing is saved; reload to see it again.
  startDemo(b = 'dorsal') {
    this.noSave = true;
    // the biomes played before b, in the chain cove, rainforest, canopy
    const chain = ['dorsal', 'cumulus', 'canopy'];
    const before = chain.slice(0, Math.max(0, chain.indexOf(b)));
    const cleared = {};
    [...before, b].forEach((bb) => biomeLevels(bb).forEach((id) => { cleared[id] = { normal: true, secret: false }; }));
    const last = `${b}-5`;
    const shown = PATHS.filter((p) => cleared[p.from] && p.from !== last).map(pathKey);
    const biomeDone = {};
    before.forEach((bb) => { biomeDone[bb] = true; });
    this.data = {
      ...fresh(), difficulty: this.data.difficulty, look: this.data.look,
      cleared, revealed: shown, walked: shown, biomeDone, at: last, view: b,
    };
  },

  // The reveal tour (index.html?unlockdemo=all, the user, 2026-11-16: "do
  // it for all of them. Reveal, then zoom in, then reveal the next"): every
  // level open, every path shown, nothing saved; the map paints the areas in
  // one at a time itself (Overworld runTour).
  tour: false,

  startTour() {
    this.tour = true;
    this.noSave = true;
    const keys = PATHS.map(pathKey);
    this.data = { ...fresh(), difficulty: this.data.difficulty, look: this.data.look, revealed: keys, walked: keys };
  },

  save() {
    if (this.noSave) return;
    try {
      // Which build wrote it (lesson REL-11).
      this.data.build = BUILD;
      const prev = localStorage.getItem(KEY);
      if (readSave(prev)) localStorage.setItem(BACKUP, prev);
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch (e) {
      // Storage unavailable: progress lasts for this visit only.
    }
  },

  // Progress goes; the difficulty and the look are settings, so they stay.
  reset() {
    const { difficulty, look } = this.data;
    this.data = { ...fresh(), difficulty, look };
    this.save();
  },

  // The player's look; a save from before looks existed gets the default.
  look() {
    return { ...fresh().look, ...(this.data.look || {}) };
  },

  // The chosen character: { id, name, manifest, ... } from data/characters.js.
  character() {
    return characterById(this.look().character);
  },

  setLook(part, value) {
    this.data.look = { ...this.look(), [part]: value };
    this.save();
  },

  // The slider's band: { id, name, maxEnergy, ... } from data/difficulty.js.
  difficulty() {
    return difficultyById(this.data.difficulty);
  },

  setDifficulty(id) {
    this.data.difficulty = difficultyById(id).id;
    this.save();
  },

  // Replace this device's progress with a loaded one (save code, file, link).
  replaceWith(data) {
    this.data = { ...fresh(), ...data };
    this.migrate();
    // A save code carries levels, treasure and answered questions, not biome
    // finishes: biomes finished on the other device count as finished, with
    // the companions their answered questions earned on each difficulty.
    PLAY_BIOMES.forEach((b) => {
      if (!this.biomeComplete(b)) return;
      this.data.biomeDone = { ...(this.data.biomeDone || {}), [b]: true };
      ['junior', 'explorer', 'pioneer'].forEach((band) => {
        if (this.questionsDone(b, band)) this.addCompanion(b, band);
      });
    });
    if (!LEVELS[this.data.at] || !this.isNodeOpen(this.data.at)) this.data.at = START_NODE;
    this.save();
  },

  // A fresh save, for building a loaded one on.
  blank() {
    return fresh();
  },

  hasSave() {
    const d = this.data;
    return Object.keys(d.cleared).length > 0 || Object.keys(d.treasure).length > 0;
  },

  // A normal path opens however the level was finished (a secret door
  // still counts as playing it); a secret path needs the secret.
  isPathOpen(p) {
    if (this.inspectAll || this.tour) return true;
    const c = this.data.cleared[p.from];
    if (!c) return false;
    return p.exit === 'secret' ? !!c.secret : !!(c.normal || c.secret);
  },

  openPaths() {
    return PATHS.filter((p) => this.isPathOpen(p));
  },

  isNodeOpen(id) {
    return id === START_NODE || this.openPaths().some((p) => p.to === id);
  },

  // Paths that are open but have not been drawn yet. Marks them as drawn.
  takeNewPaths() {
    const fresh = this.openPaths().filter((p) => !this.data.revealed.includes(pathKey(p)));
    fresh.forEach((p) => this.data.revealed.push(pathKey(p)));
    if (fresh.length) this.save();
    return fresh;
  },

  // Paw prints show on a path once it has been walked, either way.
  hasWalked(p) {
    const w = this.data.walked || [];
    return w.includes(pathKey(p)) || w.includes(`${p.to}>${p.from}`);
  },

  markWalked(p) {
    if (this.hasWalked(p)) return;
    this.data.walked = [...(this.data.walked || []), pathKey(p)];
    this.save();
  },

  // The tamed star: every wild Zebonky in the level fed at least once.
  hasTamedAll(id) {
    return !!(this.data.tamed && this.data.tamed[id]);
  },

  markTamed(id) {
    if (this.hasTamedAll(id)) return;
    this.data.tamed = { ...(this.data.tamed || {}), [id]: true };
    this.save();
  },

  isCleared(id) {
    const c = this.data.cleared[id];
    return !!(c && (c.normal || c.secret));
  },

  foundSecret(id) {
    const c = this.data.cleared[id];
    return !!(c && c.secret);
  },

  treasureFor(id) {
    return this.data.treasure[id] || [];
  },

  hasTreasure(levelId, itemId) {
    return this.treasureFor(levelId).includes(itemId);
  },

  giveTreasure(levelId, itemId) {
    const list = this.treasureFor(levelId);
    if (!list.includes(itemId)) {
      this.data.treasure[levelId] = [...list, itemId];
      this.save();
    }
  },

  // A level earns its check mark when every quiz treasure in it is collected.
  isChecked(id) {
    return LEVELS[id].items.every((it) => this.hasTreasure(id, it.id));
  },

  // ---------- biomes and companions ----------

  // Every level in the biome played through.
  biomeComplete(b) {
    return biomeLevels(b).every((id) => this.isCleared(id));
  },

  // ---------- answered questions (per difficulty) ----------

  answeredIn(b, band = this.difficulty().id) {
    return ((this.data.answered || {})[band] || {})[b] || [];
  },

  markAnswered(b, q, band = this.difficulty().id) {
    const k = questionKey(q);
    const have = this.answeredIn(b, band);
    if (have.includes(k)) return;
    const a = this.data.answered || (this.data.answered = {});
    a[band] = { ...(a[band] || {}), [b]: [...have, k] };
    this.save();
  },

  // { done, total } for a biome's bank on a difficulty.
  questionProgress(b, band = this.difficulty().id) {
    const bank = bankFor(b, band);
    const have = new Set(this.answeredIn(b, band));
    return { done: bank.filter((q) => have.has(questionKey(q))).length, total: bank.length };
  },

  questionsDone(b, band = this.difficulty().id) {
    const p = this.questionProgress(b, band);
    return p.total > 0 && p.done >= p.total;
  },

  // Every question in the biome's bank answered, on the difficulty played now.
  biomeQuestionsDone(b) {
    return this.questionsDone(b);
  },

  // ---------- companions (per difficulty) ----------

  companions(band = this.difficulty().id) {
    return (this.data.companionsBy || {})[band] || [];
  },

  // The one travelling with them on this difficulty, or null.
  companion(band = this.difficulty().id) {
    const c = (this.data.companionBy || {})[band];
    return this.companions(band).includes(c) ? c : null;
  },

  addCompanion(b, band = this.difficulty().id) {
    const d = this.data;
    if (this.companions(band).includes(b)) return;
    d.companionsBy = { ...(d.companionsBy || {}), [band]: [...this.companions(band), b] };
    if (!this.companion(band)) d.companionBy = { ...(d.companionBy || {}), [band]: b };
  },

  // What the map should do on arriving back from a level in biome b:
  // 'reward' (its Zebonky joins), 'questions' (finished, but not every
  // question answered), or null (stay in the biome). Records it.
  biomeEvent(b) {
    const d = this.data;
    d.biomeDone = d.biomeDone || {};
    const has = this.companions().includes(b);
    let event = null;
    if (this.biomeComplete(b) && !d.biomeDone[b]) {
      d.biomeDone[b] = true;
      event = this.biomeQuestionsDone(b) && !has ? 'reward' : (has ? null : 'questions');
      if (!event) this.save();
    } else if (d.biomeDone[b] && this.biomeQuestionsDone(b) && !has) {
      event = 'reward';
    }
    if (event === 'reward') this.addCompanion(b);
    if (event) this.save();
    return event;
  },

  setView(b) {
    this.data.view = b;
    this.save();
  },

  setCompanion(b, band = this.difficulty().id) {
    this.data.companionBy = { ...(this.data.companionBy || {}), [band]: b };
    this.save();
  },

  // Called by a level when the player reaches an exit.
  // result: { exit: 'normal' | 'secret' }
  completeLevel(id, exit) {
    const c = this.data.cleared[id] || { normal: false, secret: false };
    c[exit] = true;
    this.data.cleared[id] = c;
    this.save();
  },

  totals() {
    const ids = Object.keys(LEVELS);
    let items = 0;
    let maxItems = 0;
    ids.forEach((id) => {
      items += this.treasureFor(id).length;
      maxItems += LEVELS[id].items.length;
    });
    return {
      checks: ids.filter((id) => this.isChecked(id)).length,
      levels: ids.length,
      items,
      maxItems,
    };
  },
};
