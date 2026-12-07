// Which bonus door is open, and to which room (the user, 2026-12-06, from
// Chris's notes: "Don't think we should have bonus levels on each level").
//
// - Each area has one bonus door, always on the same level: level
//   BONUS_DOOR_LEVEL (3) of each of the six areas (the rainforest has two,
//   Cumulus Rainforest and Storm Canopy, as they're two areas).
// - First time through: each area's door is open to its Zebonky's bonus
//   level 1 until that room is finished.
// - Once every main level is cleared and all six bonus level 1s are
//   finished, only one door in the game is open at a time, in this order:
//   every area's bonus 2 (in BONUS_ORDER), then every area's bonus 3, ...
//   bonus 5, then round again from bonus 1 (the user: "It cycles through all
//   of them"). Finishing the open room opens the next one.
// - A door that isn't open shows as a faint distortion in the air, with no
//   portal, and can't be entered (Platformer.js).
//
// "Finished" is the end card of a room, through its door or when its time
// runs out (the score stands); falling out of an older room isn't.
import { state } from './state.js?v=8a4f3ae';
import { LEVELS, BONUS_DOOR_LEVEL } from './data/world.js?v=8a4f3ae';
import { DOOR_SETS } from './data/bonusRooms.js?v=8a4f3ae';

// The areas in the order they're played: the cove, the rainforest, the
// canopy, then the three the canopy opens (in the map's order).
export const BONUS_ORDER = ['dorsal', 'cumulus', 'canopy', 'squvannahs', 'magenta', 'seafoam'];
const ROOMS = 5;
const CYCLE = BONUS_ORDER.length * ROOMS;
// The cycle's first stop after the first time through: the cove's bonus 2.
const CYCLE_START = BONUS_ORDER.length;

export const doorLevelOf = (biome) => `${biome}-${BONUS_DOOR_LEVEL}`;
export const isDoorLevel = (id) => !!(LEVELS[id] && LEVELS[id].kind === 'level' && LEVELS[id].n === BONUS_DOOR_LEVEL);
// An area's bonus room n (1 to 5): its key in BONUS_ROOMS.
export const roomOf = (biome, n) => (n === 1 ? DOOR_SETS[biome] : `${DOOR_SETS[biome]}-${n}`);

function data() {
  const d = state.data;
  if (!d.bonusDone) d.bonusDone = {};
  if (typeof d.bonusTurn !== 'number') d.bonusTurn = CYCLE_START;
  return d;
}

// Every main level cleared, and every area's bonus level 1 finished.
export function firstPassDone() {
  const d = data();
  const levels = Object.keys(LEVELS).filter((id) => LEVELS[id].kind === 'level');
  return levels.every((id) => state.isCleared(id)) && BONUS_ORDER.every((b) => d.bonusDone[roomOf(b, 1)]);
}

// The one open door after the first time through: [biome, room number].
function turn() {
  const p = data().bonusTurn % CYCLE;
  return [BONUS_ORDER[p % BONUS_ORDER.length], Math.floor(p / BONUS_ORDER.length) + 1];
}

// The room a level's bonus door opens right now, or null (no door, or shut).
export function openRoom(levelId) {
  if (!isDoorLevel(levelId)) return null;
  const biome = LEVELS[levelId].biome;
  if (!DOOR_SETS[biome]) return null;
  if (!firstPassDone()) return data().bonusDone[roomOf(biome, 1)] ? null : roomOf(biome, 1);
  const [b, n] = turn();
  return b === biome ? roomOf(b, n) : null;
}

// Is any door in this area open right now (the map's glowing dot)?
export const isDoorOpen = (levelId) => !!openRoom(levelId);

// A room's end card was reached (not in test mode): mark it, and move the
// cycle on if it was the open one.
export function roomFinished(roomKey) {
  const d = data();
  const wasFirst = !firstPassDone();
  d.bonusDone[roomKey] = true;
  if (!wasFirst) {
    const [b, n] = turn();
    if (roomOf(b, n) === roomKey) d.bonusTurn = (d.bonusTurn + 1) % CYCLE;
  }
  state.save();
}
