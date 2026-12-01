import { ARTSETS, texKey } from '../data/artsets.js?v=5382f49';
import { BONUS_ROOMS } from '../data/bonusRooms.js?v=5382f49';
import { testParams, DRAWN } from '../data/levels.js?v=5382f49';
import { playableLevelId, BIOMES, MAP_W, MAP_H } from '../data/world.js?v=5382f49';
import { CHARACTERS } from '../data/characters.js?v=5382f49';
import { state } from '../state.js?v=5382f49';
import { COLORS, heading, text } from '../theme.js?v=5382f49';
import { showcaseData, showcaseArtset } from '../showcase.js?v=5382f49';
import { explorerTourData, tourArtset, loadTourStrips } from '../explorerTour.js?v=5382f49';
import { BUILD } from '../version.js?v=5382f49';
import { METERS } from '../zmeter.js?v=5382f49';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  // The loading splash: a progress bar that only ever moves forward (the
  // file count grows as the art set lists come in), and a note that the
  // beta loads slower than the finished game will.
  buildSplash() {
    const cx = MAP_W / 2;
    const cy = MAP_H / 2;
    const w = 620;
    const g = this.add.graphics();
    g.fillStyle(COLORS.ink, 1);
    g.fillRoundedRect(cx - w / 2 - 40 + 6, cy - 150 + 8, w + 80, 300, 26);
    g.fillStyle(COLORS.parchment, 1);
    g.fillRoundedRect(cx - w / 2 - 40, cy - 150, w + 80, 300, 26);
    g.lineStyle(4, COLORS.ink, 1);
    g.strokeRoundedRect(cx - w / 2 - 40, cy - 150, w + 80, 300, 26);
    this.add.text(cx, cy - 100, 'Getting Zebonkia ready...', heading(34)).setOrigin(0.5);
    const bar = this.add.graphics();
    const pct = this.add.text(cx, cy + 22, '0%', heading(20)).setOrigin(0.5);
    this.add.text(cx, cy + 82, 'This game is in beta, so it loads slower now than it will when it\'s finished.',
      text(17, '#6b4a2e', { align: 'center', wordWrap: { width: w } })).setOrigin(0.5);
    let shown = 0;
    const draw = (v) => {
      shown = Math.max(shown, v);
      bar.clear();
      bar.fillStyle(COLORS.ink, 1);
      bar.fillRoundedRect(cx - w / 2, cy - 32, w, 30, 15);
      bar.fillStyle(0xe8cf98, 1);
      bar.fillRoundedRect(cx - w / 2 + 4, cy - 28, w - 8, 22, 11);
      if (shown > 0.01) {
        bar.fillStyle(COLORS.green, 1);
        bar.fillRoundedRect(cx - w / 2 + 4, cy - 28, Math.max(22, (w - 8) * shown), 22, 11);
      }
      pct.setText(`${Math.round(shown * 100)}%`);
    };
    draw(0);
    this.load.on('progress', (v) => {
      // Lists add files as they arrive, so judge by files done of files known.
      const total = this.load.totalToLoad || 1;
      draw(Math.min(v, this.load.totalComplete / total));
    });
  }

  preload() {
    this.buildSplash();
    // Chris's parchment map in layers: the line drawing, and each area's
    // colour, shown once it's open (tools/make_map_layers.py). Tagged with
    // the build, so a browser's saved copy can't outlive a publish (the
    // play site lets browsers keep files 10 minutes; the user saw the old
    // white edge online after the fix went up, 2026-11-16).
    const mv = `?v=${BUILD}`;
    this.load.json('maplayers', `assets/map/layers.json${mv}`);
    this.load.once('filecomplete-json-maplayers', (key, type, data) => {
      this.load.image('map-base', `assets/map/${data.base}${mv}`);
      data.layers.forEach((l) => this.load.image(`map-${l.area}`, `assets/map/${l.file}${mv}`));
    });
    // Each biome's box on the map, for the map's zoom (the box only: the
    // zoom shows the map itself now).
    this.load.json('closeups', 'assets/map/closeups.json');
    // The biomes' Zebonkies, shown when one joins as a companion.
    Object.values(BIOMES).forEach((b) => b.zebonky && this.load.image(`zebonky-${b.zebonky.id}`, `assets/zebonkies/${b.zebonky.id}.png`));

    // Concept art: simple rounded-box SVGs, drawn at their native size.
    [
      'player-idle', 'player-walk', 'player-jump',
      'ground', 'ground-top', 'platform',
      'treasure', 'goal', 'secret-door',
      'bg-hill', 'bg-cloud',
      'sand', 'sand-top', 'rock', 'rock-top',
      'water', 'water-top', 'waterfall', 'fin', 'sign',
    ].forEach((key) => this.load.svg(key, `assets/svg/${key}.svg`));
    // On-screen touch buttons: Kenney's Mobile Controls, Style H (CC0),
    // made by tools/make_touch_buttons.py (2026-11-20; the old cream/green
    // SVGs are still in assets/svg). White icons, so a tint colours them.
    ['btn-jump', 'btn-power', 'btn-round', 'dpad-up', 'dpad-down', 'dpad-left', 'dpad-right']
      .forEach((key) => this.load.image(key, `assets/ui/touch/${key}.png`));

    // Shared game sprites cut from the Zebonky reference kit.
    this.load.image('crate', 'assets/sprites/crate.png');
    this.load.image('zpaw', 'assets/sprites/zpaw.png');
    ['left', 'right', 'up', 'upleft', 'upright'].forEach((d) => this.load.svg(`sign-${d}`, `assets/sprites/sign_${d}.svg`));
    this.load.image('zbar-full', 'assets/hud/zbar_full.png');
    this.load.image('zbar-spent', 'assets/hud/zbar_spent.png');
    this.load.json('zbar', 'assets/hud/zbar.json');
    // A Z-bolt on its own, cut from Chris's bar (the Z meter rooms' prize and pickup).
    this.load.image('zbolt', 'assets/hud/zbolt.png');
    // Chris's sparkle (the Unicorpions' food; Unity's rings room collects them).
    this.load.image('good-vibe', 'assets/food/good_vibe.png');
    // A rings room's picture (tools/make_crystal_heart.py).
    Object.values(BONUS_ROOMS).forEach((r) => r.ringMaze && this.load.image(r.ringMaze.picture, r.ringMaze.pictureFile));
    // The bonus rooms' Z meters (zmeter.js): each Zebonky's pieces, cut
    // from Chris's art by tools/zmeter/make_pieces.py.
    Object.entries(METERS).forEach(([name, m]) => m.pieces.forEach((p) => this.load.image(`zmeter-${name}-${p}`, `assets/hud/zmeter/${name}/${p}.png`)));

    // Charlie's gallop from behind (Chase the Bananalope): six drawn frames,
    // a stand-in until Chris draws his (zebonky-reference/charlie_back/draw_gallop.py).
    for (let i = 1; i <= 6; i++) this.load.image(`chase-charlie-back-${i}`, `assets/bonus/chase/charlie-back-${i}.png`);

    // The explorers (players): one strip of frames per animation, for every
    // character in the selector.
    CHARACTERS.forEach((c) => {
      this.load.json(c.id, c.manifest);
      this.load.once(`filecomplete-json-${c.id}`, (key, type, data) => {
        Object.entries(data.anims).forEach(([name, a]) => {
          this.load.spritesheet(`${c.id}-${name}`, `${c.base}${a.file}`,
            { frameWidth: a.frameWidth || data.frameWidth, frameHeight: a.frameHeight || data.frameHeight });
        });
      });
    });

    // Art sets: read each manifest, then queue every picture it names. A
    // showcase strip (zebonkies.html) loads only its Zebonky's own set.
    const q = new URLSearchParams(window.location.search);
    const strip = showcaseArtset(q.get('showcase')) || tourArtset(q.get('explorers'));
    // The explorer tour (index.html?explorers=girl or =boy): her new strips.
    if (tourArtset(q.get('explorers'))) loadTourStrips(this, q.get('explorers'));
    (strip ? [strip] : ARTSETS).forEach((name) => {
      const base = `assets/artsets/${name}/`;
      this.load.json(`artset:${name}`, `${base}artset.json`);
      this.load.once(`filecomplete-json-artset:${name}`, (key, type, data) => {
        const files = new Set();
        const add = (f) => f && files.add(f);
        Object.values(data.sets || {}).forEach((set) => Object.values(set)
          .filter(Array.isArray).flat().forEach(add));
        // Seamless ground: its pictures are the .png entries of the skin.
        Object.values(data.sets || {}).forEach((set) => set.skin && Object.values(set.skin)
          .filter((v) => typeof v === 'string' && v.endsWith('.png')).forEach(add));
        Object.values(data.platform || {}).flat().forEach(add);
        (data.scatter || []).forEach(add);
        (data.background || []).forEach((b) => {
          add(b.file);
          (b.pieces || []).forEach(add);
          if (b.column) ['top', 'mid', 'bottom'].forEach((k) => add(b.column[k]));
        });
        (data.foreground || []).forEach((f) => add(f.file));
        if (data.cave_background) add(data.cave_background.file);
        add(data.food);
        (data.foods || []).forEach(add);
        // Chris's "good vibe" sparkle in the colours of this food (tools/make_food.py).
        if (data.food && data.food.includes('/food/')) add(data.food.replace(/([^/]+)\.png$/, 'sparkle_$1.png'));
        // Water (surface and body) and the vine wall, from Chris's biome sets.
        if (data.water) [...(data.water.top || []), ...(data.water.body || []), data.water.falls,
          data.water.top_strip, data.water.body_strip].forEach(add);
        add(data.vines);
        add(data.vine_strand);
        add(data.vine_strand_top);
        (data.platform_decor || []).forEach(add);
        const dr = data.dressing || {};
        [dr.trunk, ...(dr.ground_plants || []), ...(dr.hangers || [])].forEach(add);
        Object.values(data.canopy || {}).flat().forEach(add);
        // Bonus rooms with painted islands (tools/moss_bonus_islands.py).
        Object.entries(BONUS_ROOMS).filter(([, r]) => r.artset === name && r.painted)
          .forEach(([id, r]) => r.islands.forEach((_, i) => (r.painted === true || r.painted.includes(i))
            && add(`bonus/${id}-island-${i}.png`)));
        // The bonus level door (tools/make_bonus_door.py): its opening
        // frames, in each of its five dressings.
        if (data.door_bonus) {
          const db = data.door_bonus;
          (db.variants || [db.file]).forEach((f) => this.load.spritesheet(texKey(name, f), base + f,
            { frameWidth: db.frameWidth, frameHeight: db.frameHeight }));
        }
        // The biome's portal (tools/portal/make_portal.py), for a bonus
        // level door hidden somewhere special (a level with `portal`).
        // What lies at the bottom of a pit (tools/make_pit_spikes.py).
        if (data.pit_spikes) add(data.pit_spikes.file);
        if (data.portal) {
          this.load.spritesheet(texKey(name, data.portal.file), base + data.portal.file,
            { frameWidth: data.portal.frameWidth, frameHeight: data.portal.frameHeight });
          // its clear middle, where the scene behind shows, warped (src/portalWarp.js)
          if (data.portal.inside) add(data.portal.inside);
        }
        // The region's Zebonky: one strip of frames per animation.
        const z = data.zebonky;
        if (z) {
          Object.values(z.anims).forEach((a) => {
            files.delete(a.file);
            this.load.spritesheet(texKey(name, a.file), base + a.file, { frameWidth: z.frameWidth, frameHeight: z.frameHeight });
          });
        }
        files.forEach((f) => {
          const k = texKey(name, f);
          if (f.endsWith('.svg')) this.load.svg(k, base + f);
          else this.load.image(k, base + f);
        });
      });
    });

    // Levels drawn in the designer and saved into assets/levels/. Always
    // fetched fresh (the files are small): a browser's cached copy would
    // keep showing a level from before an update.
    const fresh = `?v=${Date.now()}`;
    this.load.json('drawn-levels', `assets/levels/index.json${fresh}`);
    this.load.once('filecomplete-json-drawn-levels', (key, type, list) => {
      (Array.isArray(list) ? list : []).forEach((id) => this.load.json(`drawn:${id}`, `assets/levels/${id}.json${fresh}`));
    });
  }

  create() {
    const list = this.cache.json.get('drawn-levels');
    (Array.isArray(list) ? list : []).forEach((id) => {
      const layout = this.cache.json.get(`drawn:${id}`);
      if (layout && Array.isArray(layout.rows)) DRAWN[id] = layout;
    });
    // index.html?test=1 plays the drawing the level designer just handed over.
    const test = testParams();
    // A demo drawing can borrow another level's name and questions
    // ("level" in its file), e.g. a second look at the same level.
    if (test && test.demo && DRAWN[test.layoutId] && DRAWN[test.layoutId].level) {
      test.levelId = DRAWN[test.layoutId].level;
    }
    if (test) test.levelId = playableLevelId(test.levelId);
    // index.html?inspect=1: inspection mode, the whole game with every level
    // open and no explorer (?inspect=<level id> goes straight to that level).
    // index.html?showcase=1 (or =<name>): the Zebonky showcase.
    const show = new URLSearchParams(window.location.search).get('showcase');
    // index.html?explorers=girl (or =boy): the explorer tour (src/explorerTour.js).
    const tour = new URLSearchParams(window.location.search).get('explorers');
    if (tour) {
      this.scene.start('Level', explorerTourData(tour));
      return;
    }
    if (show) {
      this.scene.start('Level', showcaseData(show === '1' ? 'shaan' : show));
      return;
    }
    // index.html?bonus=dorsal-1: that level, straight into its bonus room.
    const bonus = new URLSearchParams(window.location.search).get('bonus');
    if (bonus) {
      this.scene.start('Level', { levelId: playableLevelId(bonus), bonusNow: true });
      return;
    }
    // index.html?bonustest=dorsal-1: that level's bonus room on its own, in
    // test mode (falling off starts it over).
    // index.html?bonusinspect=dorsal-1: that room still, in inspection mode.
    const bonusInspect = new URLSearchParams(window.location.search).get('bonusinspect');
    // (A room not in a level's slot yet, like Surf and Slope's
    // `dorsal-surf`, is found by its own key.)
    const roomId = (id) => (BONUS_ROOMS[id] ? id : playableLevelId(id));
    if (bonusInspect) {
      this.scene.start('BonusRoom', { levelId: roomId(bonusInspect), test: true, inspect: true });
      return;
    }
    const bonusTest = new URLSearchParams(window.location.search).get('bonustest');
    if (bonusTest) {
      this.scene.start('BonusRoom', { levelId: roomId(bonusTest), test: true });
      return;
    }
    // index.html?unlockdemo=dorsal (or =cumulus): the map just after that
    // area's last level, showing the next area unlock (state.startDemo).
    // ?unlockdemo=all: every area revealed in turn, each zoomed into
    // (state.startTour, Overworld runTour).
    const unlockDemo = new URLSearchParams(window.location.search).get('unlockdemo');
    if (unlockDemo) {
      if (unlockDemo === 'all') state.startTour();
      else state.startDemo(['cumulus', 'canopy'].includes(unlockDemo) ? unlockDemo : 'dorsal');
      this.scene.start('Overworld');
      return;
    }
    const inspect = new URLSearchParams(window.location.search).get('inspect');
    if (inspect) {
      state.startInspection();
      if (inspect === '1') this.scene.start('Overworld');
      else this.scene.start('Level', { levelId: playableLevelId(inspect), inspect: true });
      return;
    }
    if (test) this.scene.start('Level', test);
    else this.scene.start('Overworld');
  }
}
