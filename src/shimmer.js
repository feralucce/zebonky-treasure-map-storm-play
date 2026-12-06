// A shut bonus level door (the user, 2026-12-06: "a weird distortion in the
// air, no portal"): where the portal would stand, the air wobbles. Three
// faint, door-sized ripple pictures (wavy rings, drawn once), each swaying,
// squeezing and fading out of step with the others, added on top of the
// scene so they only lighten it a little. No body: it can't be entered.

const KEY = 'bonus-shimmer';
const W = 110;
const H = 150;

function texture(scene) {
  if (scene.textures.exists(KEY)) return;
  const tex = scene.textures.createCanvas(KEY, W, H);
  const c = tex.getContext();
  const cx = W / 2;
  const cy = H / 2;
  // wavy rings, fading toward the edge
  for (let k = 0; k < 7; k++) {
    const r = 10 + k * 8;
    c.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const wob = 1 + 0.12 * Math.sin(a * 5 + k);
      const x = cx + Math.cos(a) * r * wob * 0.72;
      const y = cy + Math.sin(a) * r * wob;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath();
    c.lineWidth = 3;
    c.strokeStyle = `rgba(255,255,255,${(0.5 * (1 - k / 7)).toFixed(2)})`;
    c.stroke();
  }
  // a soft middle
  const g = c.createRadialGradient(cx, cy, 2, cx, cy, 50);
  g.addColorStop(0, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  tex.refresh();
}

// x, y: the door's middle. tint: the area's colour, faintly.
export function addShimmer(scene, x, y, tint = 0xffffff) {
  texture(scene);
  const parts = [0, 1, 2].map((i) => {
    const s = scene.add.image(x + (i - 1) * 6, y, KEY).setDepth(-0.5).setTint(tint)
      .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.3);
    scene.tweens.add({
      targets: s, scaleX: { from: 0.85, to: 1.1 }, scaleY: { from: 1.05, to: 0.9 }, angle: { from: -4, to: 4 },
      alpha: { from: 0.18, to: 0.42 }, duration: 1300 + i * 370, delay: i * 240, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });
    return s;
  });
  return parts;
}
