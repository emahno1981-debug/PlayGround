// ─── КАНО: КРЮК БЕЗДНЫ — художественная отрисовка на Canvas 2D ───────────────
import { TAU, PLAY, CENTER, clamp, lerp, angDiff } from './data.js';

export const JP = '"IPAGothic","WenQuanYi Zen Hei","Noto Sans CJK JP",sans-serif';
export const UI = '"Lato","DejaVu Sans","Liberation Sans",sans-serif';

export function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
export function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
export function glow(ctx, x, y, r, color, a = .5) {
  if (r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, a)); g.addColorStop(.5, hexA(color, a * .45)); g.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
export function starPath(ctx, x, y, r1, r2, n = 4, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
export function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * .32);
  ctx.bezierCurveTo(x - s * .95, y - s * .3, x - s * .5, y - s * .95, x, y - s * .38);
  ctx.bezierCurveTo(x + s * .5, y - s * .95, x + s * .95, y - s * .3, x, y + s * .32); ctx.closePath();
}

// ═════════════════════════════════════════════════════════════════════════════
//  ТИТУЛЬНАЯ ИЛЛЮСТРАЦИЯ КАНО (логический холст 620 × 760)
// ═════════════════════════════════════════════════════════════════════════════
export function drawKanoTitle(ctx, t) {
  const bob = Math.sin(t * 1.4) * 4;
  const sway = Math.sin(t * 1.1) * 6;
  ctx.save();
  ctx.translate(0, bob);

  // адское пламя за спиной
  for (let i = 0; i < 6; i++) {
    const fx = 250 + i * 38 + Math.sin(t * 1.3 + i) * 8;
    const fh = 110 + Math.sin(t * 2 + i * 1.7) * 30 + (i % 3) * 30;
    const fg = ctx.createLinearGradient(fx, 700, fx, 700 - fh - 260);
    fg.addColorStop(0, 'rgba(255,60,50,0)'); fg.addColorStop(.5, 'rgba(255,70,45,.22)'); fg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.moveTo(fx - 46, 720);
    ctx.bezierCurveTo(fx - 70, 560, fx - 8, 520 - fh * .4, fx - 18 + Math.sin(t + i) * 14, 470 - fh);
    ctx.bezierCurveTo(fx + 22, 520 - fh * .3, fx + 62, 600, fx + 42, 720); ctx.closePath(); ctx.fill();
  }

  // задние пряди волос (развеваются вправо)
  const hairBack = (x0, y0, mx, my, ex, ey, w) => {
    ctx.beginPath(); ctx.moveTo(x0, y0 - w);
    ctx.quadraticCurveTo(mx, my - w * 1.3, ex, ey + sway);
    ctx.quadraticCurveTo(mx, my + w * .9, x0, y0 + w); ctx.closePath();
  };
  const hg = ctx.createLinearGradient(230, 120, 560, 420);
  hg.addColorStop(0, '#fbf5ff'); hg.addColorStop(.45, '#ded4f0'); hg.addColorStop(.8, '#a999cf'); hg.addColorStop(1, '#ff5b6e');
  ctx.fillStyle = hg; ctx.strokeStyle = '#2c1426'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  hairBack(270, 185, 420, 95, 548, 168, 26); ctx.fill(); ctx.stroke();
  hairBack(300, 190, 455, 150, 575, 255, 28); ctx.fill(); ctx.stroke();
  hairBack(330, 215, 470, 240, 560, 352, 26); ctx.fill(); ctx.stroke();
  hairBack(330, 260, 430, 345, 505, 430, 22); ctx.fill(); ctx.stroke();
  hairBack(250, 195, 175, 150, 150, 92, 18); ctx.fill(); ctx.stroke();
  // тёмные внутренние пряди
  ctx.fillStyle = '#8f7fbd';
  hairBack(340, 250, 415, 320, 472, 386, 12); ctx.fill();
  hairBack(380, 170, 480, 190, 545, 255, 10); ctx.fill();

  // рога
  const drawHorn = (pts, w0, flip) => {
    ctx.save(); ctx.scale(flip, 1);
    const [bx, by, c1x, c1y, tx, ty] = pts;
    const hgr = ctx.createLinearGradient(bx, by, tx, ty);
    hgr.addColorStop(0, '#2a1626'); hgr.addColorStop(.45, '#5e1c32'); hgr.addColorStop(.8, '#d92f4e'); hgr.addColorStop(1, '#ff8a7a');
    ctx.fillStyle = hgr; ctx.strokeStyle = '#190a14'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx - w0, by);
    ctx.quadraticCurveTo(c1x - w0 * .55, c1y, tx, ty);
    ctx.quadraticCurveTo(c1x + w0 * .25, c1y + 26, bx + w0, by + 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // блик и кольца
    ctx.strokeStyle = 'rgba(255,200,185,.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx - w0 * .45, by - 28); ctx.quadraticCurveTo(c1x - w0 * .35, c1y + 8, tx + 10, ty + 34); ctx.stroke();
    ctx.strokeStyle = 'rgba(25,10,20,.55)'; ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      const p = i / 4, q = 1 - p;
      const x = q * q * (bx - w0 * .5) + 2 * q * p * (c1x - w0 * .3) + p * p * tx;
      const y = q * q * by + 2 * q * p * c1y + p * p * ty;
      ctx.beginPath(); ctx.moveTo(x - 12, y + 8); ctx.quadraticCurveTo(x, y - 4, x + 10, y + 4); ctx.stroke();
    }
    ctx.restore();
  };
  // левый рог (отзеркален)
  ctx.save(); ctx.translate(620, 0);
  drawHorn([355, 188, 388, 98, 472, 40], 30, -1);
  ctx.restore();
  drawHorn([248, 188, 236, 98, 168, 42], 30, 1);

  // ── плащ / тело ──
  // задняя часть плаща
  ctx.fillStyle = '#160d1c'; ctx.strokeStyle = '#09050d'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(222, 400); ctx.bezierCurveTo(140, 480, 96 + sway * .4, 640, 60 + sway, 758);
  ctx.lineTo(560 + sway, 758); ctx.bezierCurveTo(535, 640, 500, 470, 418, 400); ctx.closePath(); ctx.fill(); ctx.stroke();
  // подкладка плаща (алая)
  const coatG = ctx.createLinearGradient(180, 420, 470, 750);
  coatG.addColorStop(0, '#2a1428'); coatG.addColorStop(.5, '#1a0d1f'); coatG.addColorStop(1, '#120812');
  ctx.fillStyle = coatG;
  ctx.beginPath(); ctx.moveTo(228, 398); ctx.bezierCurveTo(178, 470, 150, 600, 128, 758);
  ctx.lineTo(520, 758); ctx.bezierCurveTo(500, 610, 476, 470, 412, 398); ctx.closePath(); ctx.fill();
  // алая окантовка по краям
  ctx.strokeStyle = '#e63955'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(130, 752); ctx.bezierCurveTo(148, 600, 180, 470, 230, 404); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(518, 752); ctx.bezierCurveTo(498, 605, 476, 468, 410, 404); ctx.stroke();
  // золотая нить
  ctx.strokeStyle = '#f2b45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(137, 752); ctx.bezierCurveTo(156, 602, 188, 474, 238, 412); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(510, 752); ctx.bezierCurveTo(490, 605, 468, 470, 404, 412); ctx.stroke();

  // грудь / торс (тёмная кожа с тату и бинтами)
  const skinG = ctx.createLinearGradient(280, 380, 360, 660);
  skinG.addColorStop(0, '#d9a58f'); skinG.addColorStop(.5, '#b57c6d'); skinG.addColorStop(1, '#7a4a48');
  ctx.fillStyle = skinG; ctx.strokeStyle = '#2a1019'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(282, 372); ctx.lineTo(318, 610); ctx.lineTo(356, 610); ctx.lineTo(364, 372); ctx.closePath(); ctx.fill(); ctx.stroke();
  // линии мышц
  ctx.strokeStyle = 'rgba(60,20,30,.55)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(320, 430); ctx.lineTo(320, 520); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(286, 448); ctx.quadraticCurveTo(306, 458, 318, 448); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(358, 448); ctx.quadraticCurveTo(338, 458, 320, 448); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(290, 500); ctx.quadraticCurveTo(305, 514, 320, 512); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(352, 500); ctx.quadraticCurveTo(337, 514, 322, 512); ctx.stroke();
  // татуировки на груди
  ctx.strokeStyle = '#e63d55'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(292, 424); ctx.quadraticCurveTo(305, 438, 300, 452); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(352, 424); ctx.quadraticCurveTo(338, 438, 344, 454); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(356, 470); ctx.lineTo(370, 462); ctx.lineTo(360, 482); ctx.stroke();
  // бинты на животе
  ctx.fillStyle = '#e9ddcf'; ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 3;
  ctx.save(); ctx.beginPath(); ctx.moveTo(288, 536); ctx.lineTo(350, 528); ctx.lineTo(352, 560); ctx.lineTo(292, 568); ctx.closePath(); ctx.clip();
  ctx.fillRect(280, 520, 80, 60);
  ctx.strokeStyle = '#9a857d'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(278, 530 + i * 9); ctx.lineTo(360, 522 + i * 9); ctx.stroke(); }
  ctx.restore();
  // контуры лацканов
  ctx.strokeStyle = '#09050d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(276, 384); ctx.lineTo(318, 640); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(370, 384); ctx.lineTo(330, 640); ctx.stroke();
  ctx.strokeStyle = '#ff4a5f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(274, 390); ctx.lineTo(310, 610); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(372, 390); ctx.lineTo(338, 610); ctx.stroke();

  // широкий алый пояс
  ctx.fillStyle = '#9e1f38'; ctx.strokeStyle = '#2a0a14'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(234, 604); ctx.quadraticCurveTo(320, 626, 416, 598); ctx.lineTo(430, 654);
  ctx.quadraticCurveTo(326, 684, 222, 660); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff7a7a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(236, 616); ctx.quadraticCurveTo(322, 638, 418, 612); ctx.stroke();
  // узел и свисающие концы пояса
  ctx.fillStyle = '#c22a46'; ctx.strokeStyle = '#2a0a14'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(392, 622); ctx.quadraticCurveTo(430, 650, 424 + sway * .6, 748); ctx.lineTo(390 + sway * .6, 748);
  ctx.quadraticCurveTo(398, 660, 376, 640); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(386, 628, 22, 15, -.3, 0, TAU); ctx.fill(); ctx.stroke();

  // меховой воротник
  ctx.fillStyle = '#f3e9df'; ctx.strokeStyle = '#2c1426'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  const fur = [[196, 410, 38], [228, 390, 42], [268, 372, 36], [306, 380, 32], [342, 380, 32], [382, 376, 36], [420, 394, 40], [448, 420, 34], [220, 438, 28], [424, 446, 28]];
  for (const [fx, fy, fr] of fur) {
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + .3, rad = fr * (i % 2 ? .72 : 1.05);
      const px = fx + Math.cos(a) * rad, py = fy + Math.sin(a) * rad * .78;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(180,160,160,.28)';
  for (const [fx, fy, fr] of fur) { ctx.beginPath(); ctx.ellipse(fx + 4, fy + 6, fr * .5, fr * .32, .4, 0, TAU); ctx.fill(); }

  // шея
  ctx.fillStyle = '#c68d7b'; ctx.strokeStyle = '#2a1019'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(294, 330); ctx.lineTo(288, 384); ctx.quadraticCurveTo(322, 404, 360, 384); ctx.lineTo(352, 330); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(40,10,20,.35)'; ctx.beginPath(); ctx.ellipse(322, 352, 30, 13, 0, 0, TAU); ctx.fill();

  // ── левая рука (у сердца, с демоническим пламенем) ──
  ctx.save(); ctx.translate(196, 520);
  const armG = ctx.createLinearGradient(-40, -60, 40, 80); armG.addColorStop(0, '#d39a83'); armG.addColorStop(1, '#8d5850');
  ctx.fillStyle = '#21101f'; ctx.strokeStyle = '#09050d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-46, -112); ctx.lineTo(16, -132); ctx.lineTo(84, 52); ctx.lineTo(22, 88); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = armG; ctx.beginPath(); ctx.moveTo(-4, -96); ctx.lineTo(34, -104); ctx.lineTo(42, -10); ctx.lineTo(10, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // бинт на предплечье
  ctx.fillStyle = '#efe3d4'; ctx.beginPath(); ctx.moveTo(10, -6); ctx.lineTo(44, -14); ctx.lineTo(60, 44); ctx.lineTo(22, 56); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#a08b83'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(12 + i * 2, 2 + i * 12); ctx.lineTo(44 + i * 3, -6 + i * 12); ctx.stroke(); }
  // кулак
  ctx.fillStyle = '#d39a83'; ctx.beginPath(); ctx.ellipse(42, 68, 26, 22, .4, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#7a403c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, 62); ctx.lineTo(52, 68); ctx.moveTo(28, 72); ctx.lineTo(50, 78); ctx.stroke();
  // пламя в ладони
  const fg2 = ctx.createRadialGradient(60, 44, 2, 60, 44, 54);
  fg2.addColorStop(0, 'rgba(255,240,190,.95)'); fg2.addColorStop(.35, 'rgba(255,100,60,.8)'); fg2.addColorStop(1, 'rgba(255,30,60,0)');
  ctx.fillStyle = fg2; ctx.beginPath(); ctx.arc(60, 44, 54, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffcf7a';
  ctx.beginPath(); ctx.moveTo(60, 70); ctx.quadraticCurveTo(28 + Math.sin(t * 4) * 5, 42, 64, 2 + Math.sin(t * 5) * 5);
  ctx.quadraticCurveTo(70, 34, 92, 40 + Math.cos(t * 4) * 5); ctx.quadraticCurveTo(86, 62, 60, 70); ctx.fill();
  ctx.restore();

  // ── ГОЛОВА ──
  // уши
  ctx.fillStyle = '#e7b6a2'; ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(246, 246); ctx.lineTo(208, 222 + Math.sin(t * 2) * 1.5); ctx.lineTo(248, 284); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(386, 244); ctx.lineTo(428, 216); ctx.lineTo(388, 286); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c66a70'; ctx.beginPath(); ctx.moveTo(248, 256); ctx.lineTo(224, 238); ctx.lineTo(248, 274); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(390, 252); ctx.lineTo(414, 232); ctx.lineTo(390, 274); ctx.closePath(); ctx.fill();
  // серьга-магатама
  ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(398, 284); ctx.lineTo(402, 310); ctx.stroke();
  ctx.fillStyle = '#ff405c'; ctx.beginPath(); ctx.arc(403, 320, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 2.5; ctx.stroke();

  // лицо
  const faceG = ctx.createLinearGradient(260, 190, 350, 360);
  faceG.addColorStop(0, '#fbe0cd'); faceG.addColorStop(.55, '#efc0aa'); faceG.addColorStop(1, '#d59583');
  ctx.fillStyle = faceG; ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(248, 232);
  ctx.bezierCurveTo(246, 178, 280, 160, 316, 162);
  ctx.bezierCurveTo(358, 158, 390, 182, 388, 236);
  ctx.bezierCurveTo(392, 280, 372, 320, 318, 354);
  ctx.bezierCurveTo(268, 326, 244, 284, 248, 232); ctx.closePath(); ctx.fill(); ctx.stroke();
  // тень скулы
  ctx.fillStyle = 'rgba(150,70,70,.16)';
  ctx.beginPath(); ctx.ellipse(282, 292, 28, 18, .3, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(356, 290, 26, 16, -.3, 0, TAU); ctx.fill();

  // глаза
  const eye = (cx, cy, flip) => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(flip, 1);
    // белок
    ctx.fillStyle = '#fff7f2';
    ctx.beginPath(); ctx.moveTo(-25, 2); ctx.quadraticCurveTo(-4, -16, 22, -3); ctx.quadraticCurveTo(4, 13, -25, 2); ctx.closePath(); ctx.fill();
    // радужка
    const ig = ctx.createLinearGradient(0, -12, 0, 12); ig.addColorStop(0, '#fff07a'); ig.addColorStop(.45, '#ff8a3c'); ig.addColorStop(1, '#e01f3f');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(1, -1, 11, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2c0812'; ctx.beginPath(); ctx.ellipse(2, -1, 3.2, 9.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(-3, -6, 3.2, 0, TAU); ctx.fill();
    // верхнее веко (толстая стрелка)
    ctx.strokeStyle = '#250b17'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-28, 1); ctx.quadraticCurveTo(-4, -19, 26, -4); ctx.stroke();
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(24, -4); ctx.lineTo(37, -11); ctx.stroke();
    // нижнее веко
    ctx.strokeStyle = 'rgba(70,25,35,.65)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-18, 7); ctx.quadraticCurveTo(2, 14, 19, 5); ctx.stroke();
    // бровь
    ctx.strokeStyle = '#2a1220'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-30, -20); ctx.quadraticCurveTo(-4, -30, 28, -20); ctx.stroke();
    // красная подводка
    ctx.strokeStyle = '#e83952'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-26, 9); ctx.quadraticCurveTo(-8, 19, 8, 16); ctx.stroke();
    ctx.restore();
  };
  eye(282, 258, 1);
  eye(354, 256, -1);

  // нос
  ctx.strokeStyle = 'rgba(120,55,55,.65)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(317, 272); ctx.lineTo(312, 290); ctx.quadraticCurveTo(317, 296, 326, 292); ctx.stroke();

  // рот (усмешка с клыком)
  ctx.strokeStyle = '#3a1220'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.fillStyle = '#3a1220';
  ctx.beginPath(); ctx.moveTo(288, 314); ctx.quadraticCurveTo(318, 330, 350, 306); ctx.quadraticCurveTo(322, 322, 288, 314); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff7ee'; ctx.beginPath(); ctx.moveTo(332, 317); ctx.lineTo(340, 334); ctx.lineTo(344, 314); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a1220'; ctx.lineWidth = 2.5; ctx.stroke();
  // красные метки под глазами
  ctx.strokeStyle = '#e83952'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(268, 284); ctx.lineTo(258, 306); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(372, 282); ctx.lineTo(383, 302); ctx.stroke();
  // шрам на щеке
  ctx.strokeStyle = 'rgba(150,60,65,.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(368, 304); ctx.lineTo(377, 316); ctx.stroke();

  // ── передние пряди волос ──
  const hairG = ctx.createLinearGradient(240, 140, 420, 300);
  hairG.addColorStop(0, '#ffffff'); hairG.addColorStop(.5, '#e9e1f7'); hairG.addColorStop(1, '#bcaee0');
  ctx.fillStyle = hairG; ctx.strokeStyle = '#2c1426'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  const bang = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) { ctx.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); } ctx.closePath(); ctx.fill(); ctx.stroke(); };
  // верхняя шапка волос
  bang([244, 230, 236, 168, 270, 130, 320, 126, 370, 122, 404, 150, 394, 208, 380, 168, 350, 150, 326, 178, 300, 148, 266, 170, 244, 230]);
  // левые пряди
  bang([252, 190, 226, 216, 230, 256, 258, 286, 252, 250, 258, 220, 268, 202, 276, 190, 264, 182, 252, 190]);
  // центральные пряди
  bang([300, 150, 280, 190, 290, 232, 312, 246, 306, 214, 314, 188, 328, 168, 332, 158, 314, 148, 300, 150]);
  bang([336, 152, 356, 180, 348, 214, 334, 228, 340, 204, 336, 182, 320, 164, 326, 152, 330, 148, 336, 152]);
  // правая прядь, уходящая к виску
  bang([320, 132, 366, 134, 404, 164, 398, 224, 388, 266, 404, 220, 390, 184, 366, 166, 342, 154, 326, 140, 320, 132]);
  // торчащие кончики
  bang([366, 136, 412, 126, 430, 96, 402, 124, 380, 124, 360, 132, 350, 138, 370, 140, 366, 136]);
  bang([262, 140, 224, 124, 202, 94, 232, 126, 260, 132, 272, 140, 268, 148, 262, 140]);
  // алые кончики прядей
  ctx.fillStyle = 'rgba(255,70,95,.5)';
  ctx.beginPath(); ctx.moveTo(224, 124); ctx.lineTo(202, 94); ctx.lineTo(232, 120); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(412, 126); ctx.lineTo(430, 96); ctx.lineTo(408, 120); ctx.closePath(); ctx.fill();

  // ── ПРАВАЯ РУКА С ГИГАНТСКИМ КРЮКОМ ──
  ctx.save();
  const hookAngle = Math.sin(t * .8) * .025;
  ctx.translate(454, 448); ctx.rotate(hookAngle);
  // рукав
  ctx.fillStyle = '#1c0d1e'; ctx.strokeStyle = '#09050d'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-58, -56); ctx.lineTo(22, -72); ctx.lineTo(72, 38); ctx.lineTo(14, 62); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e63955'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(20, -66); ctx.lineTo(66, 30); ctx.stroke();
  // кисть
  ctx.fillStyle = '#d9a58f'; ctx.beginPath(); ctx.ellipse(62, 46, 27, 23, -.4, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#7a403c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(48, 42); ctx.lineTo(72, 32); ctx.moveTo(52, 52); ctx.lineTo(78, 42); ctx.moveTo(58, 61); ctx.lineTo(82, 52); ctx.stroke();
  // цепь-рукоять (уходит вверх-вправо)
  const chainPts = [];
  for (let i = 0; i <= 11; i++) { const p = i / 11; chainPts.push([66 + p * 86 + Math.sin(p * 5) * 8, 36 - p * 172 + Math.sin(p * 3.1) * 5]); }
  ctx.strokeStyle = '#0d0710'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); chainPts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  ctx.strokeStyle = '#b7a6c9'; ctx.lineWidth = 5;
  for (let i = 0; i < chainPts.length - 1; i++) {
    const [x1, y1] = chainPts[i], [x2, y2] = chainPts[i + 1];
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1);
    ctx.save(); ctx.translate(mx, my); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, 0, 5, 10, 0, 0, TAU); ctx.strokeStyle = i % 2 ? '#e7d7f0' : '#8c7ba3'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
  // сам крюк — огромный серп
  ctx.translate(158, -146);
  // свечение
  glow(ctx, 12, 34, 110, '#ff3355', .28);
  const mg = ctx.createLinearGradient(-10, -110, 70, 110);
  mg.addColorStop(0, '#f7eefc'); mg.addColorStop(.35, '#c3b6d8'); mg.addColorStop(.7, '#5e4d72'); mg.addColorStop(1, '#2a1a34');
  ctx.fillStyle = mg; ctx.strokeStyle = '#0c0610'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -104); // верхний острый кончик
  ctx.bezierCurveTo(30, -146, 104, -110, 106, -28);
  ctx.bezierCurveTo(108, 38, 66, 96, 18, 116); // нижний острый кончик
  ctx.bezierCurveTo(54, 70, 68, 28, 62, -14);
  ctx.bezierCurveTo(58, -60, 22, -84, -26, -104);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // красная кромка крюка
  ctx.strokeStyle = '#ff3b55'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-18, -100); ctx.bezierCurveTo(34, -134, 96, -102, 98, -26); ctx.bezierCurveTo(100, 34, 62, 86, 24, 108); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,200,.8)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-10, -96); ctx.bezierCurveTo(36, -125, 88, -97, 91, -28); ctx.stroke();
  // гравировка
  ctx.save(); ctx.translate(58, 8); ctx.fillStyle = 'rgba(35,15,45,.55)'; ctx.font = `900 42px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.rotate(.12); ctx.fillText('鬼', 0, 0); ctx.restore();
  // кольцо-крепление
  ctx.fillStyle = '#2a1a34'; ctx.strokeStyle = '#e7d7f0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-10, 98, 17, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.restore();

  // цепь, обвивающая плечо и уходящая вниз
  ctx.strokeStyle = '#1a0e20'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(176, 438); ctx.quadraticCurveTo(120 + sway * .4, 520, 140 + sway * .5, 620); ctx.stroke();
  ctx.strokeStyle = '#b7a6c9'; ctx.lineWidth = 4; ctx.setLineDash([10, 7]); ctx.stroke(); ctx.setLineDash([]);

  // летящие угольки
  for (let i = 0; i < 14; i++) {
    const tt = t * .45 + i * 1.77;
    const px = (i * 97 + Math.sin(tt) * 40) % 600 + 10, py = 720 - ((tt * 70 + i * 53) % 640);
    const a = .35 + .35 * Math.sin(t * 3 + i);
    glow(ctx, px, py, 9, '#ff8a4d', a); ctx.fillStyle = `rgba(255,220,160,${a})`; ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
//  КАНО В ИГРЕ (чиби-спрайт) И ЕГО КРЮК
// ═════════════════════════════════════════════════════════════════════════════
export function drawKanoChibi(ctx, x, y, t, o = {}) {
  const { aim = 0, moving = false, rage = false, hurt = 0, invuln = 0, dash = false, swing = false, bobT = 0 } = o;
  const face = Math.cos(aim) >= 0 ? 1 : -1;
  const walk = moving ? Math.sin(t * 12) : 0;
  const bob = moving ? Math.abs(Math.sin(t * 12)) * 2.4 : Math.sin(t * 2.6) * 1.2;
  ctx.save();
  ctx.translate(x, y);
  // тень
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 22, 24, 9, 0, 0, TAU); ctx.fill();
  if (rage) {
    glow(ctx, 0, -4, 68 + Math.sin(t * 10) * 5, '#ff2e48', .38);
    // демонический хвост-пламя
    ctx.fillStyle = 'rgba(255,60,70,.55)';
    const fl = Math.sin(t * 12) * 7;
    ctx.beginPath(); ctx.moveTo(-10 * face, 12); ctx.quadraticCurveTo(-36 * face, 4 + fl, -42 * face, -24 - fl);
    ctx.quadraticCurveTo(-26 * face, -10, -14 * face, 0); ctx.closePath(); ctx.fill();
    // рваные крылья из тьмы
    ctx.fillStyle = 'rgba(30,8,22,.72)';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(s * 10, -8); ctx.quadraticCurveTo(s * 44, -42 - fl * .4, s * 54, -16);
      ctx.lineTo(s * 38, -18); ctx.lineTo(s * 42, 2); ctx.lineTo(s * 26, -6); ctx.lineTo(s * 20, 10); ctx.closePath(); ctx.fill();
    }
  } else {
    glow(ctx, 0, 0, 46, '#ff3b52', .14);
  }
  ctx.scale(face, 1);
  if (dash) ctx.globalAlpha = .72;
  // ноги
  ctx.strokeStyle = '#190d1d'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(-9 + walk * 5, 21); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, 10); ctx.lineTo(9 - walk * 5, 21); ctx.stroke();
  // плащ-хаори
  ctx.fillStyle = '#241126'; ctx.strokeStyle = '#0a0510'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-11, -8); ctx.quadraticCurveTo(-22, 6, -20 - Math.sin(t * 7) * 3, 18); ctx.lineTo(16, 18);
  ctx.quadraticCurveTo(20, 5, 11, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  // алая окантовка
  ctx.strokeStyle = '#ff4058'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-18, 16); ctx.quadraticCurveTo(-19, 4, -11, -6); ctx.stroke();
  // торс
  ctx.fillStyle = '#30162b'; ctx.beginPath(); ctx.moveTo(-10, -11); ctx.lineTo(10, -11); ctx.lineTo(12, 9); ctx.lineTo(-12, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
  // грудь и пояс
  ctx.fillStyle = '#ecc3a8'; ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(4, -8); ctx.lineTo(3, 3); ctx.lineTo(-3, 3); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ff4058'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(3, -4); ctx.stroke();
  ctx.fillStyle = '#b3223e'; ctx.fillRect(-11, 5, 23, 5);
  // меховой воротник
  ctx.fillStyle = '#f1e7dc'; ctx.strokeStyle = '#2a1426'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(-9, -18); ctx.lineTo(-4, -11); ctx.lineTo(0, -17); ctx.lineTo(5, -11); ctx.lineTo(10, -18); ctx.lineTo(15, -10);
  ctx.quadraticCurveTo(8, -4, 0, -6); ctx.quadraticCurveTo(-8, -4, -15, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
  // голова
  const hy = -22 - bob * .5;
  ctx.fillStyle = '#f3cdb6'; ctx.strokeStyle = '#2a1019'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(1, hy, 14.5, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // ухо
  ctx.fillStyle = '#f3cdb6'; ctx.beginPath(); ctx.moveTo(-11, hy - 1); ctx.lineTo(-20, hy - 8); ctx.lineTo(-12, hy + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  // волосы (белые пряди)
  ctx.fillStyle = '#f4efff'; ctx.strokeStyle = '#2c1426'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-14, hy - 2); ctx.quadraticCurveTo(-16, hy - 18, 2, hy - 18);
  ctx.quadraticCurveTo(18, hy - 19, 16, hy - 2);
  ctx.lineTo(11, hy - 9); ctx.lineTo(7, hy - 2); ctx.lineTo(2, hy - 11); ctx.lineTo(-3, hy - 3); ctx.lineTo(-7, hy - 10); ctx.lineTo(-11, hy - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // развевающиеся пряди сзади (лицом вправо → назад влево)
  ctx.beginPath(); ctx.moveTo(-10, hy - 8); ctx.quadraticCurveTo(-26, hy - 2 + Math.sin(t * 8) * 3, -28, hy + 10 + Math.sin(t * 8) * 2);
  ctx.quadraticCurveTo(-18, hy + 6, -12, hy + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,70,95,.6)';
  ctx.beginPath(); ctx.moveTo(-26, hy + 6); ctx.lineTo(-28, hy + 10 + Math.sin(t * 8) * 2); ctx.lineTo(-21, hy + 7); ctx.closePath(); ctx.fill();
  // рога
  ctx.fillStyle = '#ff4058'; ctx.strokeStyle = '#1a0a14'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(-7, hy - 14); ctx.quadraticCurveTo(-16, hy - 28, -4, hy - 34); ctx.quadraticCurveTo(-6, hy - 24, 1, hy - 16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, hy - 15); ctx.quadraticCurveTo(14, hy - 29, 8, hy - 36); ctx.quadraticCurveTo(20, hy - 24, 12, hy - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  // глаза (смотрят вправо)
  ctx.fillStyle = '#fff7ee'; ctx.beginPath(); ctx.ellipse(5, hy, 3.6, 3, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(12.5, hy, 3, 2.8, 0, 0, TAU); ctx.fill();
  const blink = Math.sin(t * 1.3 + 1) > .985 ? .15 : 1;
  ctx.fillStyle = '#ff3d45'; ctx.beginPath(); ctx.ellipse(6, hy, 2, 2.6 * blink, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13, hy, 1.8, 2.4 * blink, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#230b15'; ctx.beginPath(); ctx.ellipse(6.6, hy, .8, 2.1 * blink, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(13.5, hy, .7, 1.9 * blink, 0, 0, TAU); ctx.fill();
  // брови-усмешка
  ctx.strokeStyle = '#2a1019'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, hy - 5); ctx.lineTo(8, hy - 3.5); ctx.moveTo(11, hy - 3.5); ctx.lineTo(16, hy - 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, hy + 7); ctx.quadraticCurveTo(10, hy + 9, 13, hy + 6); ctx.stroke();
  // красная метка на щеке
  ctx.strokeStyle = '#ff4058'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(10, hy + 2); ctx.lineTo(12, hy + 4); ctx.stroke();
  // маленький клык
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(11, hy + 7); ctx.lineTo(12.5, hy + 10); ctx.lineTo(13.5, hy + 6.5); ctx.closePath(); ctx.fill();
  ctx.restore();
  // крюк всегда остаётся в руке Кано, а не появляется только во время удара
  drawHookIdle(ctx, x, y - bob * .25, t, aim, null, rage, swing);
  // вспышка урона / неуязвимость
  if (hurt > 0) { ctx.save(); ctx.globalAlpha = Math.min(.65, hurt * 2.2); ctx.fillStyle = '#ff2b4a'; ctx.beginPath(); ctx.arc(x, y - 8, 30, 0, TAU); ctx.fill(); ctx.restore(); }
  if (invuln > 0 && hurt <= 0) { ctx.save(); ctx.globalAlpha = .25 + .2 * Math.sin(t * 26); ctx.strokeStyle = '#ffd7a0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 28, 0, TAU); ctx.stroke(); ctx.restore(); }
}

// Крюк в покое (в руке)
export function drawHookIdle(ctx, x, y, t, aim, s, rage, swinging = false) {
  const face = Math.cos(aim) >= 0 ? 1 : -1, side = Math.sin(aim) >= 0 ? 1 : -1;
  ctx.save(); ctx.translate(x + face * 17, y + 2); ctx.rotate(aim * (swinging ? .3 : .18) + Math.sin(t * 2.5) * .05); ctx.scale(face, 1);
  const scale = swinging ? 1.08 : 1;
  ctx.scale(scale, scale);
  glow(ctx, 12, 0, 20, rage ? '#ff3048' : '#ff7a6a', .25);
  ctx.strokeStyle = '#170b1d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(15, -12 * side); ctx.stroke();
  ctx.strokeStyle = '#b9a9cc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-4, 4); ctx.lineTo(15, -12 * side); ctx.stroke();
  // ладонь поверх рукояти, чтобы крюк читался именно как оружие в руке
  ctx.fillStyle = '#e8b9a5'; ctx.strokeStyle = '#3a1420'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(-2, 3, 4.5, 4, -.45, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#9a5a55'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-4, 2); ctx.lineTo(-1, 5); ctx.moveTo(-2, 1); ctx.lineTo(1, 4); ctx.stroke();
  hookHead(ctx, 16, -13 * side, .9, rage ? '#ffd6c0' : '#d9cbe8', '#ff3b55');
  ctx.restore();
}
export function hookHead(ctx, x, y, sc, metal, edge, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc * flip); ctx.rotate(-.4);
  ctx.fillStyle = metal; ctx.strokeStyle = '#0d0712'; ctx.lineWidth = 3.2; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -16); ctx.bezierCurveTo(4, -26, 22, -14, 20, 2); ctx.bezierCurveTo(18, 14, 8, 22, -2, 24);
  ctx.bezierCurveTo(8, 14, 10, 6, 8, -2); ctx.bezierCurveTo(6, -10, -3, -13, -15, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = edge; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-12, -14); ctx.bezierCurveTo(4, -22, 19, -12, 17, 2); ctx.bezierCurveTo(15, 12, 8, 18, 0, 21); ctx.stroke();
  ctx.restore();
}

// Взмах крюка: дуга + цепь + лезвие
export function drawHookSwing(ctx, p, stats, t, rage, style = 'blood') {
  if (!p.swingT || p.swingT <= 0) return;
  const dur = p.swingDur, el = dur - p.swingT, prog = clamp(el / dur, 0, 1);
  const ease = 1 - Math.pow(1 - prog, 2.2);
  const half = stats.arc / 2, start = p.swingAim - p.swingDir * half, a1 = start + p.swingDir * stats.arc * ease;
  const range = stats.range, hot = rage ? '#ff2e48' : (style === 'blood' ? '#ff5a6e' : null);
  ctx.save(); ctx.translate(p.x, p.y);
  // след дуги
  const trailA = p.swingDir > 0 ? a1 - Math.min(stats.arc, stats.arc * ease + .5) : a1;
  const trailB = p.swingDir > 0 ? a1 : a1 + Math.min(stats.arc, stats.arc * ease + .5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const mid = (trailA + trailB) / 2;
  const g = ctx.createRadialGradient(0, 0, range * .25, 0, 0, range * 1.08);
  g.addColorStop(0, 'rgba(255,80,90,0)'); g.addColorStop(.55, rage ? 'rgba(255,50,70,.22)' : 'rgba(255,110,120,.16)'); g.addColorStop(1, 'rgba(255,170,170,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, range * 1.06, trailA, trailB, trailB < trailA); ctx.closePath(); ctx.fill();
  ctx.lineCap = 'round';
  ctx.strokeStyle = rage ? 'rgba(255,60,80,.32)' : 'rgba(255,120,130,.24)'; ctx.lineWidth = range * .42;
  ctx.beginPath(); ctx.arc(0, 0, range * .82, trailA, trailB, trailB < trailA); ctx.stroke();
  // яркая кромка
  ctx.strokeStyle = rage ? 'rgba(255,225,210,.9)' : 'rgba(255,238,225,.78)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, range * 1.02, trailA, trailB, trailB < trailA); ctx.stroke();
  ctx.strokeStyle = rage ? 'rgba(255,45,75,.85)' : 'rgba(255,90,110,.7)'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(0, 0, range * .96, trailA, trailB, trailB < trailA); ctx.stroke();
  ctx.restore();
  // цепь от руки к крюку
  const hx = Math.cos(a1) * range * .9, hy = Math.sin(a1) * range * .9;
  ctx.strokeStyle = '#150a1b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(Math.cos(a1) * 16, Math.sin(a1) * 16); ctx.quadraticCurveTo(Math.cos(a1) * range * .45 + Math.sin(a1) * 14, Math.sin(a1) * range * .45 - Math.cos(a1) * 14, hx, hy); ctx.stroke();
  ctx.strokeStyle = '#c9b9dc'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
  // крюк
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a1 + Math.PI / 2 + (p.swingDir > 0 ? 0 : 0)); ctx.scale(1.25 * stats.hookSize, 1.25 * stats.hookSize);
  glow(ctx, 0, 0, 30, rage ? '#ff2e48' : '#ff6a7a', .35);
  hookHead(ctx, -2, -2, 1.05, rage ? '#ffe3d6' : '#e6d8f0', rage ? '#ff2e48' : '#ff5872');
  ctx.restore();
  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
//  ВРАГИ
// ═════════════════════════════════════════════════════════════════════════════
function eyesLook(ctx, x1, x2, y, player, e, color = '#ff3b45', r = 3.4) {
  const a = Math.atan2(player.y - e.y, player.x - e.x);
  ctx.fillStyle = '#fff';
  for (const ex of [x1, x2]) { ctx.beginPath(); ctx.ellipse(ex, y, r + 1.6, r + 2, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = color;
  for (const ex of [x1, x2]) { ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 1.6, y + Math.sin(a) * 1.2, r * .62, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#1a0812';
  for (const ex of [x1, x2]) { ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 2.2, y + Math.sin(a) * 1.6, r * .3, 0, TAU); ctx.fill(); }
}

function drawSlime(ctx, e, t, p) {
  const R = e.r, wob = 1 + Math.sin(t * 5 + e.seed * 7) * .06, x = e.x, y = e.y;
  glow(ctx, x, y - R * .3, R * 2.1, e.color, .16);
  const g = ctx.createRadialGradient(x - R * .3, y - R * .7, R * .1, x, y, R * 1.2);
  g.addColorStop(0, '#ffd0d8'); g.addColorStop(.35, e.color); g.addColorStop(1, '#591632');
  ctx.fillStyle = g; ctx.strokeStyle = '#200915'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - R, y + R * .65);
  ctx.bezierCurveTo(x - R * 1.15, y - R * .55 * wob, x - R * .55, y - R * 1.05 * wob, x, y - R * 1.02 * wob);
  ctx.bezierCurveTo(x + R * .6, y - R * 1.05 * wob, x + R * 1.15, y - R * .5 * wob, x + R, y + R * .65);
  ctx.quadraticCurveTo(x, y + R * .95, x - R, y + R * .65); ctx.closePath(); ctx.fill(); ctx.stroke();
  // рожки
  ctx.fillStyle = '#351026';
  ctx.beginPath(); ctx.moveTo(x - R * .55, y - R * .72); ctx.lineTo(x - R * .75, y - R * 1.32); ctx.lineTo(x - R * .25, y - R * .94); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + R * .55, y - R * .72); ctx.lineTo(x + R * .75, y - R * 1.32); ctx.lineTo(x + R * .25, y - R * .94); ctx.closePath(); ctx.fill();
  // блик
  ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.ellipse(x - R * .35, y - R * .52, R * .24, R * .14, -.5, 0, TAU); ctx.fill();
  eyesLook(ctx, x - R * .34, x + R * .34, y - R * .08, p, e, '#ffdf5a', R * .2);
  // пасть
  ctx.strokeStyle = '#2a0816'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y + R * .22, R * .24, .15, Math.PI - .15); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - R * .16, y + R * .36); ctx.lineTo(x - R * .1, y + R * .5); ctx.lineTo(x - R * .04, y + R * .38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + R * .16, y + R * .36); ctx.lineTo(x + R * .1, y + R * .5); ctx.lineTo(x + R * .04, y + R * .38); ctx.closePath(); ctx.fill();
}

function drawCrow(ctx, e, t, p) {
  const R = e.r, x = e.x, y = e.y + Math.sin(t * 5 + e.seed) * 3, flap = Math.sin(t * 15 + e.seed * 5);
  glow(ctx, x, y, R * 1.8, '#7a5cff', .16);
  // крылья
  ctx.fillStyle = '#241a44'; ctx.strokeStyle = '#0d0718'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .3, y - R * .2);
    ctx.quadraticCurveTo(x + s * R * 1.7, y - R * (1.1 + flap * .45), x + s * R * 2.05, y - R * (.3 - flap * .6));
    ctx.lineTo(x + s * R * 1.45, y - R * .28); ctx.lineTo(x + s * R * 1.55, y + R * .05); ctx.lineTo(x + s * R * .95, y + R * .16);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // хвост
  ctx.fillStyle = '#1a1236'; ctx.beginPath(); ctx.moveTo(x - R * .5, y + R * .4); ctx.lineTo(x - R * 1.1, y + R * 1.05); ctx.lineTo(x - R * .15, y + R * .65); ctx.lineTo(x + R * .1, y + R * 1.0); ctx.lineTo(x + R * .5, y + R * .4); ctx.closePath(); ctx.fill(); ctx.stroke();
  // тело
  ctx.fillStyle = '#2d2156'; ctx.beginPath(); ctx.ellipse(x, y + R * .18, R * .72, R * .85, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // голова с красной маской тэнгу
  ctx.fillStyle = '#e0364f'; ctx.beginPath(); ctx.ellipse(x, y - R * .62, R * .62, R * .52, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.ellipse(x - R * .22, y - R * .7, R * .17, R * .12, -.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + R * .22, y - R * .7, R * .17, R * .12, .2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1b0b18'; ctx.beginPath(); ctx.arc(x - R * .2, y - R * .7, R * .06, 0, TAU); ctx.arc(x + R * .2, y - R * .7, R * .06, 0, TAU); ctx.fill();
  // клюв
  ctx.fillStyle = '#f4b34f'; ctx.beginPath(); ctx.moveTo(x - R * .22, y - R * .48); ctx.lineTo(x, y + R * .02); ctx.lineTo(x + R * .22, y - R * .48); ctx.quadraticCurveTo(x, y - R * .34, x - R * .22, y - R * .48); ctx.closePath(); ctx.fill(); ctx.stroke();
  // брови
  ctx.strokeStyle = '#2a0c18'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .46, y - R * .94); ctx.lineTo(x - R * .12, y - R * .78); ctx.moveTo(x + R * .46, y - R * .94); ctx.lineTo(x + R * .12, y - R * .78); ctx.stroke();
}

function drawEye(ctx, e, t, p) {
  const R = e.r, x = e.x, y = e.y + Math.sin(t * 3.2 + e.seed) * 4;
  glow(ctx, x, y, R * 2.2, e.color, .2);
  // крылышки-ресницы
  ctx.fillStyle = '#38204e'; ctx.strokeStyle = '#160a22'; ctx.lineWidth = 2.2;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const fl = Math.sin(t * 11 + i) * R * .18;
    ctx.beginPath(); ctx.moveTo(x + s * R * .55, y - R * .15 + i * R * .2);
    ctx.quadraticCurveTo(x + s * R * 1.55, y - R * .65 + i * R * .28 + fl, x + s * R * 1.9, y - R * .15 + i * R * .34 + fl);
    ctx.quadraticCurveTo(x + s * R * 1.25, y - R * .05 + i * R * .24, x + s * R * .6, y + R * .08 + i * R * .2); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // глазное яблоко
  const g = ctx.createRadialGradient(x - R * .25, y - R * .3, R * .1, x, y, R * 1.05);
  g.addColorStop(0, '#fff7f4'); g.addColorStop(.65, '#f4cdd4'); g.addColorStop(1, '#bd7896');
  ctx.fillStyle = g; ctx.strokeStyle = '#260b1e'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill(); ctx.stroke();
  // прожилки
  ctx.strokeStyle = 'rgba(210,50,80,.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x - R * .85, y - R * .2); ctx.quadraticCurveTo(x - R * .58, y - R * .42, x - R * .5, y - R * .22);
  ctx.moveTo(x + R * .75, y + R * .45); ctx.quadraticCurveTo(x + R * .55, y + R * .28, x + R * .42, y + R * .45); ctx.stroke();
  // радужка смотрит на игрока
  const a = Math.atan2(p.y - e.y, p.x - e.x);
  const ix = x + Math.cos(a) * R * .22, iy = y + Math.sin(a) * R * .2;
  const ig = ctx.createRadialGradient(ix - R * .08, iy - R * .1, 1, ix, iy, R * .48);
  ig.addColorStop(0, '#fff59a'); ig.addColorStop(.5, e.color); ig.addColorStop(1, '#5a1552');
  ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, R * .48, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a0f30'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#150612'; ctx.beginPath(); ctx.ellipse(ix, iy, R * .1, R * .34, a + Math.PI / 2, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(ix - R * .18, iy - R * .18, R * .1, 0, TAU); ctx.fill();
  // верхнее веко
  ctx.strokeStyle = '#260b1e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y, R * 1.01, -2.6, -.45); ctx.stroke();
}

function drawLantern(ctx, e, t, p) {
  const R = e.r, x = e.x, y = e.y + Math.sin(t * 2.6 + e.seed) * 5;
  glow(ctx, x, y, R * 2.7, '#ffae42', .26 + Math.sin(t * 7 + e.seed) * .04);
  // пламя над фонарём
  ctx.fillStyle = '#ffcf5a';
  const f = Math.sin(t * 9 + e.seed) * 4;
  ctx.beginPath(); ctx.moveTo(x, y - R * 1.85); ctx.quadraticCurveTo(x - R * .32, y - R * 1.45, x, y - R * 1.18); ctx.quadraticCurveTo(x + R * .35 + f, y - R * 1.5, x, y - R * 1.85); ctx.fill();
  // корпус фонаря
  const g = ctx.createLinearGradient(x - R, y, x + R, y); g.addColorStop(0, '#a83a22'); g.addColorStop(.45, '#ffb24d'); g.addColorStop(1, '#c24824');
  ctx.fillStyle = g; ctx.strokeStyle = '#2a0c15'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - R * .72, y - R * .95); ctx.quadraticCurveTo(x - R * 1.18, y, x - R * .72, y + R * .95);
  ctx.lineTo(x + R * .72, y + R * .95); ctx.quadraticCurveTo(x + R * 1.18, y, x + R * .72, y - R * .95); ctx.closePath(); ctx.fill(); ctx.stroke();
  // рёбра
  ctx.strokeStyle = 'rgba(70,20,20,.5)'; ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x - R * .72, y + i * R * .5); ctx.quadraticCurveTo(x, y + i * R * .62, x + R * .72, y + i * R * .5); ctx.stroke(); }
  // крышки
  ctx.fillStyle = '#24101d'; ctx.strokeStyle = '#0d0610'; ctx.lineWidth = 2.5;
  rr(ctx, x - R * .58, y - R * 1.2, R * 1.16, R * .3, 5); ctx.fill(); ctx.stroke();
  rr(ctx, x - R * .55, y + R * .9, R * 1.1, R * .28, 5); ctx.fill(); ctx.stroke();
  // кисточка
  ctx.strokeStyle = '#e8455d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + R * 1.18); ctx.lineTo(x + Math.sin(t * 3 + e.seed) * 5, y + R * 1.75); ctx.stroke();
  // огромный глаз
  ctx.fillStyle = '#fff9f0'; ctx.beginPath(); ctx.ellipse(x, y, R * .5, R * .4, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#2a0c15'; ctx.lineWidth = 2.5; ctx.stroke();
  const a = Math.atan2(p.y - e.y, p.x - e.x);
  ctx.fillStyle = '#d92c45'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * .13, y + Math.sin(a) * R * .1, R * .23, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a0710'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * R * .17, y + Math.sin(a) * R * .13, R * .06, R * .17, a + Math.PI / 2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * .13 - R * .07, y + Math.sin(a) * R * .1 - R * .08, R * .05, 0, TAU); ctx.fill();
}

function drawMask(ctx, e, t, p) {
  const R = e.r, x = e.x, y = e.y + Math.sin(t * 3 + e.seed) * 3;
  const charging = e.state === 'charge_tele' || e.state === 'windup';
  glow(ctx, x, y, R * 2.2, e.color, charging ? .4 : .18);
  // аура-пламя
  ctx.fillStyle = 'rgba(30,8,35,.55)';
  for (let i = 0; i < 5; i++) {
    const a = t * 1.5 + i * 1.3, px = x + Math.cos(a) * R * 1.05, py = y + Math.sin(a * 1.2) * R * .9 + R * .5;
    ctx.beginPath(); ctx.ellipse(px, py, R * .26, R * .55 + Math.sin(t * 8 + i) * 4, a, 0, TAU); ctx.fill();
  }
  // рога
  ctx.fillStyle = '#f5e6d8'; ctx.strokeStyle = '#260c1a'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .48, y - R * .6); ctx.quadraticCurveTo(x - R * .95, y - R * 1.2, x - R * .62, y - R * 1.55); ctx.quadraticCurveTo(x - R * .48, y - R * 1.1, x - R * .18, y - R * .8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .48, y - R * .6); ctx.quadraticCurveTo(x + R * .95, y - R * 1.2, x + R * .62, y - R * 1.55); ctx.quadraticCurveTo(x + R * .48, y - R * 1.1, x + R * .18, y - R * .8); ctx.closePath(); ctx.fill(); ctx.stroke();
  // маска
  const g = ctx.createLinearGradient(x, y - R, x, y + R); g.addColorStop(0, '#fff4e8'); g.addColorStop(.6, '#f3cdb8'); g.addColorStop(1, '#c97f7a');
  ctx.fillStyle = g; ctx.strokeStyle = '#260c1a'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x, y - R); ctx.bezierCurveTo(x + R * .9, y - R * .95, x + R * .95, y - R * .1, x + R * .62, y + R * .52);
  ctx.quadraticCurveTo(x + R * .2, y + R * 1.02, x, y + R * 1.12); ctx.quadraticCurveTo(x - R * .2, y + R * 1.02, x - R * .62, y + R * .52);
  ctx.bezierCurveTo(x - R * .95, y - R * .1, x - R * .9, y - R * .95, x, y - R); ctx.closePath(); ctx.fill(); ctx.stroke();
  // алые узоры
  ctx.strokeStyle = '#e0324b'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .55, y - R * .35); ctx.lineTo(x - R * .2, y - R * .15); ctx.moveTo(x + R * .55, y - R * .35); ctx.lineTo(x + R * .2, y - R * .15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - R * .72); ctx.lineTo(x, y - R * .48); ctx.moveTo(x - R * .18, y - R * .62); ctx.lineTo(x + R * .18, y - R * .62); ctx.stroke();
  // глаза
  for (const s of [-1, 1]) {
    ctx.fillStyle = charging ? '#fff2a8' : '#ffca4d'; ctx.strokeStyle = '#260c1a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x + s * R * .18, y - R * .18); ctx.quadraticCurveTo(x + s * R * .42, y - R * .38, x + s * R * .62, y - R * .14);
    ctx.quadraticCurveTo(x + s * R * .44, y + R * .03, x + s * R * .18, y - R * .18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1a0710'; ctx.beginPath(); ctx.arc(x + s * R * .4 + Math.cos(Math.atan2(p.y - e.y, p.x - e.x)) * 3, y - R * .13, R * .08, 0, TAU); ctx.fill();
  }
  // пасть с клыками
  ctx.fillStyle = '#3a0c1c'; ctx.beginPath(); ctx.moveTo(x - R * .42, y + R * .38); ctx.quadraticCurveTo(x, y + R * .62, x + R * .42, y + R * .38);
  ctx.quadraticCurveTo(x + R * .3, y + R * .82, x, y + R * .84); ctx.quadraticCurveTo(x - R * .3, y + R * .82, x - R * .42, y + R * .38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff7ee';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .3, y + R * .44); ctx.lineTo(x + s * R * .22, y + R * .72); ctx.lineTo(x + s * R * .12, y + R * .53); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + s * R * .08, y + R * .55); ctx.lineTo(x + s * R * .02, y + R * .72); ctx.lineTo(x - s * R * .06, y + R * .55); ctx.closePath(); ctx.fill();
  }
}

function drawSpider(ctx, e, t, p) {
  const R = e.r, x = e.x, y = e.y + Math.sin(t * 6 + e.seed) * 2;
  glow(ctx, x, y, R * 2, e.color, .18);
  // лапы
  ctx.strokeStyle = '#2a1140'; ctx.lineWidth = 3.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? -1 : 1, k = i % 4;
    const a = (-.95 + k * .62) * 1.05, len = R * (1.45 + (k % 2) * .25), fl = Math.sin(t * 13 + i * 1.8 + e.seed) * 4;
    const kx = x + s * Math.cos(a * .45) * R * .8, ky = y - R * .1 - Math.abs(Math.sin(a)) * R * .45 + fl;
    const fx = x + s * (R * .65 + Math.abs(Math.cos(a)) * len), fy = y + R * .42 + Math.sin(a) * R * .45 + fl * .6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = '#6b3d92'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.strokeStyle = '#2a1140'; ctx.lineWidth = 3.8;
  }
  // брюшко
  const g = ctx.createRadialGradient(x - R * .25, y - R * .3, R * .1, x, y, R);
  g.addColorStop(0, '#d6a4ff'); g.addColorStop(.55, e.color); g.addColorStop(1, '#3a1758');
  ctx.fillStyle = g; ctx.strokeStyle = '#1a0828'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y, R, R * .88, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // узор на брюшке
  ctx.fillStyle = '#ff5d8f';
  ctx.beginPath(); ctx.moveTo(x, y - R * .55); ctx.lineTo(x + R * .24, y - R * .12); ctx.lineTo(x, y + R * .32); ctx.lineTo(x - R * .24, y - R * .12); ctx.closePath(); ctx.fill();
  // глазки
  const a = Math.atan2(p.y - e.y, p.x - e.x);
  for (let i = 0; i < 6; i++) {
    const ex = x + (i - 2.5) * R * .24, ey = y - R * .28 - (i === 0 || i === 5 ? -R * .12 : (i === 2 || i === 3 ? R * .14 : 0));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, ey, R * .12, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 1.5, ey + Math.sin(a) * 1.2, R * .075, 0, TAU); ctx.fill();
    ctx.fillStyle = '#160716'; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 2.2, ey + Math.sin(a) * 1.8, R * .035, 0, TAU); ctx.fill();
  }
  // бантик
  ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#3a1a10'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + R * .72); ctx.lineTo(x - R * .32, y + R * .56); ctx.lineTo(x - R * .3, y + R * .9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + R * .72); ctx.lineTo(x + R * .32, y + R * .56); ctx.lineTo(x + R * .3, y + R * .9); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y + R * .72, R * .1, 0, TAU); ctx.fill(); ctx.stroke();
}

export function drawEnemy(ctx, e, t, player) {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate((e.chargeSpin || 0));
  if (e.spawnT > 0) { ctx.globalAlpha = clamp(1 - e.spawnT / .55, 0, 1); const sc = .5 + .5 * (1 - clamp(e.spawnT / .55, 0, 1)); ctx.scale(sc, sc); }
  ctx.translate(-e.x, -e.y);
  // тень
  ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * .85, e.r * .95, e.r * .32, 0, 0, TAU); ctx.fill();
  if (e.elite) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = hexA(e.color, .55 + .2 * Math.sin(t * 4 + e.seed)); ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 36;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.7, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    glow(ctx, e.x, e.y, e.r * 2.5, e.color, .18);
    ctx.restore();
  }
  const fn = { slime: drawSlime, crow: drawCrow, eye: drawEye, lantern: drawLantern, mask: drawMask, spider: drawSpider }[e.type] || drawSlime;
  fn(ctx, e, t, player);
  // корона элиты
  if (e.elite) {
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 2;
    const cy = e.y - e.r * 1.55;
    ctx.beginPath(); ctx.moveTo(e.x - e.r * .5, cy + 8); ctx.lineTo(e.x - e.r * .55, cy - 8); ctx.lineTo(e.x - e.r * .22, cy + 2); ctx.lineTo(e.x, cy - 14); ctx.lineTo(e.x + e.r * .22, cy + 2); ctx.lineTo(e.x + e.r * .55, cy - 8); ctx.lineTo(e.x + e.r * .5, cy + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // статусы
  if (e.freezeT > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(120,220,255,.3)'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.15, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(210,245,255,.9)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * e.r * .5, e.y + Math.sin(a) * e.r * .5); ctx.lineTo(e.x + Math.cos(a) * e.r * 1.35, e.y + Math.sin(a) * e.r * 1.35); ctx.stroke(); }
    ctx.restore();
  }
  if (e.burnT > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const bx = e.x + Math.sin(t * 9 + i * 2.1 + e.seed) * e.r * .55, by = e.y - e.r * (.3 + ((t * 1.4 + i * .37) % 1) * .9); glow(ctx, bx, by, 13, '#ff8a3d', .65); }
    ctx.restore();
  }
  if (e.chillT > 0 && e.freezeT <= 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(140,225,255,.75)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(e.x, e.y, e.r * 1.3, 0, TAU); ctx.stroke(); ctx.restore();
  }
  if (e.curseT > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(185,120,255,${.55 + .2 * Math.sin(t * 6 + e.seed)})`; ctx.font = `900 ${Math.round(e.r * .72)}px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('呪', e.x, e.y - e.r * 1.42); ctx.restore();
  }
  ctx.restore();
  // полоска HP элиты
  if (e.elite && e.hp < e.maxHp) {
    const w = e.r * 2.2, bx = e.x - w / 2, by = e.y - e.r * 1.95;
    ctx.fillStyle = 'rgba(8,4,14,.75)'; rr(ctx, bx - 1, by - 1, w + 2, 7, 3); ctx.fill();
    ctx.fillStyle = e.color; rr(ctx, bx, by, w * clamp(e.hp / e.maxHp, 0, 1), 5, 2.5); ctx.fill();
  }
  // вспышка урона
  if (e.flash > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(e.flash * 5, 0, .65);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * .95, 0, TAU); ctx.fill(); ctx.restore();
  }
}

// ═════════════════════════════════════════════════════════════════════════════
//  БОССЫ
// ═════════════════════════════════════════════════════════════════════════════
function bossShadow(ctx, b) {
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + b.r * 1.25, b.r * 1.25, b.r * .36, 0, 0, TAU); ctx.fill();
}
function drawBossOni(ctx, b, t, p) {
  const R = b.r, x = b.x, y = b.y + Math.sin(t * 2.2) * 6, fl = Math.sin(t * 4) * .5;
  glow(ctx, x, y, R * 3.4, '#ff3b4d', .26);
  // тёмное пламя-тело
  ctx.fillStyle = 'rgba(30,8,22,.78)';
  ctx.beginPath(); ctx.moveTo(x - R * 1.4, y + R * 1.3);
  ctx.bezierCurveTo(x - R * 1.6, y + R * .2, x - R * .9, y - R * .2, x - R * .5, y + R * .3);
  ctx.bezierCurveTo(x - R * .3, y - R * .5, x + R * .3, y - R * .5, x + R * .5, y + R * .3);
  ctx.bezierCurveTo(x + R * .9, y - R * .2, x + R * 1.6, y + R * .2, x + R * 1.4, y + R * 1.3);
  ctx.quadraticCurveTo(x, y + R * 1.6, x - R * 1.4, y + R * 1.3); ctx.closePath(); ctx.fill();
  // броня-плечи
  ctx.fillStyle = '#2a1428'; ctx.strokeStyle = '#0e0612'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .7, y + R * .55); ctx.lineTo(x + s * R * 1.55, y + R * .35 + Math.sin(t * 3 + s) * 5);
    ctx.lineTo(x + s * R * 1.42, y + R * 1.05); ctx.lineTo(x + s * R * .62, y + R * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + s * R * .78, y + R * .7); ctx.lineTo(x + s * R * 1.44, y + R * .54); ctx.stroke();
    ctx.strokeStyle = '#0e0612'; ctx.lineWidth = 4;
  }
  // канат с кистями на плечах
  for (const s of [-1, 1]) {
    ctx.strokeStyle = '#d64a5e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + s * R * (1.05 + i * .12), y + R * .8); ctx.lineTo(x + s * R * (1.0 + i * .14) + Math.sin(t * 4 + i) * 4, y + R * (1.15 + i * .06)); ctx.stroke(); }
  }
  // канабо (палица)
  ctx.save(); ctx.translate(x + R * 1.25, y + R * .1); ctx.rotate(.35 + Math.sin(t * 2.5) * .12);
  ctx.fillStyle = '#3a2236'; ctx.strokeStyle = '#0e0612'; ctx.lineWidth = 4;
  rr(ctx, -12, -R * 1.55, 24, R * 1.7, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c9b6d6';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-16, -R * 1.3 + i * R * .26, 5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(16, -R * 1.22 + i * R * .26, 5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#ff4058'; rr(ctx, -14, -R * .2, 28, 10, 4); ctx.fill();
  ctx.restore();
  // шлем-кабуто
  ctx.fillStyle = '#3b1a34'; ctx.strokeStyle = '#0e0612'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y - R * .48, R * .98, R * .62, 0, Math.PI, TAU); ctx.closePath(); ctx.fill(); ctx.stroke();
  // золотой полумесяц на шлеме
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x, y - R * .95, R * .5, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  // рога
  ctx.fillStyle = '#ffcf8a'; ctx.strokeStyle = '#2a0c1a'; ctx.lineWidth = 3.5;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .62, y - R * .72); ctx.quadraticCurveTo(x + s * R * 1.12, y - R * 1.35, x + s * R * .8, y - R * 1.75);
    ctx.quadraticCurveTo(x + s * R * .86, y - R * 1.2, x + s * R * .38, y - R * .9); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // алая маска они
  const mg = ctx.createLinearGradient(x, y - R * .6, x, y + R * .9); mg.addColorStop(0, '#ff7a6a'); mg.addColorStop(.55, '#e02f47'); mg.addColorStop(1, '#8d1733');
  ctx.fillStyle = mg; ctx.strokeStyle = '#260916'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - R * .72); ctx.bezierCurveTo(x + R * .86, y - R * .66, x + R * .86, y + R * .05, x + R * .56, y + R * .52);
  ctx.quadraticCurveTo(x + R * .22, y + R * .88, x, y + R * .95); ctx.quadraticCurveTo(x - R * .22, y + R * .88, x - R * .56, y + R * .52);
  ctx.bezierCurveTo(x - R * .86, y + R * .05, x - R * .86, y - R * .66, x, y - R * .72); ctx.closePath(); ctx.fill(); ctx.stroke();
  // брови и глаза
  ctx.strokeStyle = '#2a0a14'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .52, y - R * .32); ctx.lineTo(x - R * .14, y - R * .12); ctx.moveTo(x + R * .52, y - R * .32); ctx.lineTo(x + R * .14, y - R * .12); ctx.stroke();
  const eg = ctx.createRadialGradient(x, y, 2, x, y, R * .5); eg.addColorStop(0, '#fff8b0'); eg.addColorStop(.6, '#ffc93d'); eg.addColorStop(1, '#ff5b2e');
  for (const s of [-1, 1]) {
    ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(x + s * R * .32, y - R * .05, R * .18, R * .11, s * .25, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2a0a14'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#2a0a14'; ctx.beginPath(); ctx.ellipse(x + s * R * .32 + Math.cos(Math.atan2(p.y - b.y, p.x - b.x)) * 3, y - R * .05, R * .035, R * .09, 0, 0, TAU); ctx.fill();
  }
  // пасть с клыками
  ctx.fillStyle = '#2a0714'; ctx.beginPath(); ctx.moveTo(x - R * .45, y + R * .38); ctx.quadraticCurveTo(x, y + R * .5, x + R * .45, y + R * .38);
  ctx.quadraticCurveTo(x + R * .3, y + R * .82, x, y + R * .85); ctx.quadraticCurveTo(x - R * .3, y + R * .82, x - R * .45, y + R * .38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff4e4';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .36, y + R * .43); ctx.lineTo(x + s * R * .25, y + R * .74); ctx.lineTo(x + s * R * .12, y + R * .52); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + s * R * .08, y + R * .55); ctx.lineTo(x + s * R * .02, y + R * .72); ctx.lineTo(x - s * R * .06, y + R * .55); ctx.closePath(); ctx.fill();
  }
  // усы
  ctx.strokeStyle = '#2a0a14'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - R * .22, y + R * .34); ctx.quadraticCurveTo(x - R * .6, y + R * .26, x - R * .7, y + R * .1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .22, y + R * .34); ctx.quadraticCurveTo(x + R * .6, y + R * .26, x + R * .7, y + R * .1); ctx.stroke();
}

function drawBossKitsune(ctx, b, t, p) {
  const R = b.r, x = b.x, y = b.y + Math.sin(t * 2.5) * 6;
  // девять хвостов веером
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * .96 + i * (Math.PI * 1.05 / 8) + Math.sin(t * 1.8 + i * .8) * .05;
    const len = R * (2.15 + (i % 2) * .3), sw = Math.sin(t * 2.2 + i * .9) * 14;
    ctx.save(); ctx.translate(x, y + R * .35); ctx.rotate(a + Math.PI / 2);
    glow(ctx, sw * .4, -len * .55, R * .75, '#9fdcff', .14);
    const g = ctx.createLinearGradient(0, 0, sw, -len); g.addColorStop(0, '#f3ecff'); g.addColorStop(.65, '#dfe9ff'); g.addColorStop(1, '#ff5f7d');
    ctx.fillStyle = g; ctx.strokeStyle = '#211330'; ctx.lineWidth = 3.2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-R * .17, 0); ctx.bezierCurveTo(-R * .5, -len * .35, -R * .18 + sw, -len * .78, sw * 1.4, -len);
    ctx.bezierCurveTo(R * .3 + sw, -len * .62, R * .42, -len * .28, R * .17, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -R * .3); ctx.quadraticCurveTo(sw * .5, -len * .5, sw * 1.2, -len * .88); ctx.stroke();
    ctx.restore();
  }
  glow(ctx, x, y, R * 2.8, '#8fd4ff', .22);
  // кимоно-облако
  ctx.fillStyle = '#f4f0ff'; ctx.strokeStyle = '#211330'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * 1.15, y + R * 1.1); ctx.quadraticCurveTo(x - R * 1.4, y + R * .2, x - R * .55, y + R * .1);
  ctx.lineTo(x + R * .55, y + R * .1); ctx.quadraticCurveTo(x + R * 1.4, y + R * .2, x + R * 1.15, y + R * 1.1);
  ctx.quadraticCurveTo(x, y + R * 1.45, x - R * 1.15, y + R * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff5f7d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - R * .95, y + R * .92); ctx.quadraticCurveTo(x, y + R * 1.18, x + R * .95, y + R * .92); ctx.stroke();
  ctx.strokeStyle = '#e8b45a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - R * .95, y + R * .8); ctx.quadraticCurveTo(x, y + R * 1.04, x + R * .95, y + R * .8); ctx.stroke();
  // уши
  ctx.fillStyle = '#fffaf2'; ctx.strokeStyle = '#211330'; ctx.lineWidth = 4;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .3, y - R * .55); ctx.lineTo(x + s * R * .72, y - R * 1.32); ctx.lineTo(x + s * R * .82, y - R * .42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff6d86'; ctx.beginPath(); ctx.moveTo(x + s * R * .42, y - R * .62); ctx.lineTo(x + s * R * .68, y - R * 1.08); ctx.lineTo(x + s * R * .72, y - R * .55); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fffaf2';
  }
  // голова-маска лисы
  const g = ctx.createLinearGradient(x, y - R, x, y + R); g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#f1e8fa'); g.addColorStop(1, '#cbb9e6');
  ctx.fillStyle = g; ctx.strokeStyle = '#211330'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - R * .88); ctx.bezierCurveTo(x + R * .86, y - R * .8, x + R * .95, y - R * .05, x + R * .5, y + R * .42);
  ctx.quadraticCurveTo(x + R * .18, y + R * .76, x, y + R * 1.15); ctx.quadraticCurveTo(x - R * .18, y + R * .76, x - R * .5, y + R * .42);
  ctx.bezierCurveTo(x - R * .95, y - R * .05, x - R * .86, y - R * .8, x, y - R * .88); ctx.closePath(); ctx.fill(); ctx.stroke();
  // красные узоры
  ctx.strokeStyle = '#ff3b5c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .62, y - R * .46); ctx.quadraticCurveTo(x - R * .42, y - R * .32, x - R * .16, y - R * .42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .62, y - R * .46); ctx.quadraticCurveTo(x + R * .42, y - R * .32, x + R * .16, y - R * .42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - R * .72); ctx.lineTo(x, y - R * .42); ctx.moveTo(x - R * .22, y - R * .38); ctx.lineTo(x + R * .22, y - R * .38); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * R * .3, y + R * .05); ctx.lineTo(x + s * R * .55, y + R * .22); ctx.stroke(); }
  // глаза-щелки
  const a = Math.atan2(p.y - b.y, p.x - b.x);
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#ffcf4a'; ctx.beginPath(); ctx.moveTo(x + s * R * .15, y - R * .08); ctx.quadraticCurveTo(x + s * R * .4, y - R * .24, x + s * R * .62, y - R * .06);
    ctx.quadraticCurveTo(x + s * R * .4, y + R * .08, x + s * R * .15, y - R * .08); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#211330'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#ff2f55'; ctx.beginPath(); ctx.arc(x + s * R * .38 + Math.cos(a) * 3, y - R * .08, R * .08, 0, TAU); ctx.fill();
  }
  // нос и ухмылка
  ctx.fillStyle = '#211330'; ctx.beginPath(); ctx.moveTo(x - R * .12, y + R * .34); ctx.lineTo(x, y + R * .24); ctx.lineTo(x + R * .12, y + R * .34); ctx.lineTo(x, y + R * .46); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#211330'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x - R * .22, y + R * .58); ctx.quadraticCurveTo(x, y + R * .68, x + R * .22, y + R * .58); ctx.stroke();
  // лисьи огоньки вокруг
  for (let i = 0; i < 4; i++) {
    const a2 = t * .9 + i * Math.PI / 2, ox = x + Math.cos(a2) * R * 1.85, oy = y + Math.sin(a2) * R * 1.25 - R * .2;
    glow(ctx, ox, oy, R * .5, i % 2 ? '#8fd4ff' : '#ff7a9c', .55);
    ctx.fillStyle = i % 2 ? '#d5f2ff' : '#ffd0dc'; ctx.beginPath(); ctx.arc(ox, oy, R * .13, 0, TAU); ctx.fill();
  }
}

function drawBossJorogumo(ctx, b, t, p) {
  const R = b.r, x = b.x, y = b.y + Math.sin(t * 2.1) * 5;
  glow(ctx, x, y, R * 3.2, '#b56cff', .22);
  // 8 длинных лап
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? -1 : 1, k = i % 4, base = -.95 + k * .62, fl = Math.sin(t * 6 + i * 1.5) * 10;
    const kx = x + s * R * 1.15, ky = y - R * (.75 + Math.sin(base) * .3) + fl * .4;
    const ex = x + s * R * (2.15 + Math.cos(base) * .35), ey = y + R * (.35 + Math.sin(base) * .8) + fl;
    ctx.strokeStyle = '#1c0b2c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * R * .35, y + R * .1); ctx.lineTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#7c4bb0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#ff5b9c'; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, TAU); ctx.fill();
  }
  // паутинное брюшко
  const bg = ctx.createRadialGradient(x - R * .3, y + R * .2, 8, x, y + R * .4, R * 1.35);
  bg.addColorStop(0, '#e2b6ff'); bg.addColorStop(.5, '#7d3bb8'); bg.addColorStop(1, '#2a1044');
  ctx.fillStyle = bg; ctx.strokeStyle = '#12071d'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y + R * .45, R * 1.22, R * 1.05, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // узор на брюшке
  ctx.strokeStyle = '#ff6ba8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + R * .25); ctx.lineTo(x, y + R * 1.05); ctx.moveTo(x - R * .38, y + R * .5); ctx.lineTo(x, y + R * .75); ctx.lineTo(x + R * .38, y + R * .5); ctx.stroke();
  // кимоно-воротник
  ctx.fillStyle = '#f3e8ff'; ctx.strokeStyle = '#1c0b2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - R * .78, y + R * .45); ctx.lineTo(x - R * .2, y - R * .35); ctx.lineTo(x, y - R * .05); ctx.lineTo(x, y + R * .62); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .78, y + R * .45); ctx.lineTo(x + R * .2, y - R * .35); ctx.lineTo(x, y - R * .05); ctx.lineTo(x, y + R * .62); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff5b9c'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - R * .64, y + R * .36); ctx.lineTo(x - R * .16, y - R * .22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .64, y + R * .36); ctx.lineTo(x + R * .16, y - R * .22); ctx.stroke();
  // голова женщины-паука
  ctx.fillStyle = '#f5dfe8'; ctx.strokeStyle = '#1c0b2c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y - R * .56, R * .5, R * .58, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // чёрные волосы
  ctx.fillStyle = '#1c0f2e';
  ctx.beginPath(); ctx.moveTo(x - R * .55, y - R * .56); ctx.quadraticCurveTo(x - R * .62, y - R * 1.3, x, y - R * 1.22);
  ctx.quadraticCurveTo(x + R * .62, y - R * 1.3, x + R * .55, y - R * .56); ctx.quadraticCurveTo(x + R * .36, y - R * .9, x, y - R * .86);
  ctx.quadraticCurveTo(x - R * .36, y - R * .9, x - R * .55, y - R * .56); ctx.closePath(); ctx.fill();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * R * .48, y - R * .8); ctx.quadraticCurveTo(x + s * R * 1.0, y - R * .45, x + s * R * .78, y + R * .2); ctx.quadraticCurveTo(x + s * R * .62, y - R * .3, x + s * R * .36, y - R * .55); ctx.closePath(); ctx.fill(); }
  // золотая корона-канзаши
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .42, y - R * 1.12); ctx.lineTo(x + R * .42, y - R * 1.12); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * R * .44, y - R * 1.1); ctx.lineTo(x + s * R * .8, y - R * 1.42); ctx.stroke(); ctx.fillStyle = '#ff5b9c'; ctx.beginPath(); ctx.arc(x + s * R * .8, y - R * 1.42, 6, 0, TAU); ctx.fill(); }
  // глаза (6 штук)
  const a = Math.atan2(p.y - b.y, p.x - b.x);
  const es = [[-.2, -.6], [.2, -.6], [-.32, -.44], [.32, -.44], [-.12, -.44], [.12, -.44]];
  for (const [ex, ey] of es) {
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.ellipse(x + ex * R, y + ey * R, R * .08, R * .055, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c1245a'; ctx.beginPath(); ctx.ellipse(x + ex * R + Math.cos(a) * 2, y + ey * R, R * .035, R * .05, 0, 0, TAU); ctx.fill();
  }
  // улыбка
  ctx.strokeStyle = '#8c1f46'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .16, y - R * .27); ctx.quadraticCurveTo(x, y - R * .19, x + R * .16, y - R * .27); ctx.stroke();
  // паутинные нити
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - R * 2.3, y - R * 1.4 + i * 30 + Math.sin(t + i) * 6); ctx.quadraticCurveTo(x, y + i * 24 - R, x + R * 2.3, y - R * 1.3 + i * 28); ctx.stroke(); }
}

function drawBossTengu(ctx, b, t, p) {
  const R = b.r, x = b.x, y = b.y + Math.sin(t * 2.4) * 8, flap = Math.sin(t * 4.2);
  glow(ctx, x, y, R * 3, '#ffae42', .22);
  // чёрные крылья
  ctx.fillStyle = '#20122c'; ctx.strokeStyle = '#0c0612'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(x + s * R * .35, y - R * .1);
    ctx.quadraticCurveTo(x + s * R * 1.8, y - R * (1.7 + flap * .3), x + s * R * 2.7, y - R * (1.1 - flap * .35));
    ctx.lineTo(x + s * R * 2.15, y - R * .75); ctx.lineTo(x + s * R * 2.35, y - R * .35); ctx.lineTo(x + s * R * 1.75, y - R * .3);
    ctx.lineTo(x + s * R * 1.9, y + R * .1); ctx.lineTo(x + s * R * 1.2, y - R * .02); ctx.lineTo(x + s * R * 1.25, y + R * .38);
    ctx.lineTo(x + s * R * .55, y + R * .22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#8a4be0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + s * R * .6, y - R * .12); ctx.quadraticCurveTo(x + s * R * 1.6, y - R * 1.15, x + s * R * 2.45, y - R * (1.0 - flap * .25)); ctx.stroke();
    ctx.strokeStyle = '#0c0612'; ctx.lineWidth = 4;
  }
  // белое хаори
  ctx.fillStyle = '#f3ecfa'; ctx.strokeStyle = '#1b1028'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - R * .95, y + R * 1.28); ctx.quadraticCurveTo(x - R * 1.1, y + R * .2, x - R * .45, y + R * .05);
  ctx.lineTo(x + R * .45, y + R * .05); ctx.quadraticCurveTo(x + R * 1.1, y + R * .2, x + R * .95, y + R * 1.28);
  ctx.quadraticCurveTo(x, y + R * 1.55, x - R * .95, y + R * 1.28); ctx.closePath(); ctx.fill(); ctx.stroke();
  // синий хаори-жилет
  ctx.fillStyle = '#35265e'; ctx.beginPath(); ctx.moveTo(x - R * .58, y + R * .1); ctx.lineTo(x - R * .8, y + R * 1.25); ctx.lineTo(x - R * .1, y + R * 1.34); ctx.lineTo(x, y + R * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .58, y + R * .1); ctx.lineTo(x + R * .8, y + R * 1.25); ctx.lineTo(x + R * .1, y + R * 1.34); ctx.lineTo(x, y + R * .55); ctx.closePath(); ctx.fill(); ctx.stroke();
  // белые помпоны
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b1028'; ctx.lineWidth = 3;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * R * .72, y + R * .8, R * .17, 0, TAU); ctx.fill(); ctx.stroke(); }
  // голова-маска тэнгу (красная, длинный нос)
  const g = ctx.createLinearGradient(x, y - R, x, y + R * .4); g.addColorStop(0, '#ff8a5c'); g.addColorStop(.6, '#e33a3f'); g.addColorStop(1, '#9c1e3c');
  ctx.fillStyle = g; ctx.strokeStyle = '#260916'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(x, y - R * .5, R * .62, R * .55, 0, 0, TAU); ctx.fill(); ctx.stroke();
  // длинный нос
  ctx.beginPath(); ctx.moveTo(x - R * .2, y - R * .5); ctx.quadraticCurveTo(x - R * .24, y - R * .02, x, y + R * .45);
  ctx.quadraticCurveTo(x + R * .24, y - R * .02, x + R * .2, y - R * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,210,180,.4)'; ctx.beginPath(); ctx.ellipse(x - R * .05, y - R * .12, R * .07, R * .28, .1, 0, TAU); ctx.fill();
  // брови
  ctx.strokeStyle = '#f6efe0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - R * .52, y - R * .78); ctx.quadraticCurveTo(x - R * .36, y - R * .92, x - R * .16, y - R * .76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + R * .52, y - R * .78); ctx.quadraticCurveTo(x + R * .36, y - R * .92, x + R * .16, y - R * .76); ctx.stroke();
  // глаза
  const a = Math.atan2(p.y - b.y, p.x - b.x);
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#fff3a8'; ctx.beginPath(); ctx.arc(x + s * R * .32, y - R * .64, R * .11, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#260916'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#260916'; ctx.beginPath(); ctx.arc(x + s * R * .32 + Math.cos(a) * 2, y - R * .64 + Math.sin(a) * 2, R * .05, 0, TAU); ctx.fill();
  }
  // рот
  ctx.strokeStyle = '#260916'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - R * .25, y - R * .2); ctx.quadraticCurveTo(x, y - R * .06, x + R * .25, y - R * .2); ctx.stroke();
  // веер в руке
  ctx.save(); ctx.translate(x - R * 1.05, y + R * .55); ctx.rotate(-.25 + Math.sin(t * 2.6) * .16);
  ctx.fillStyle = '#f5ecdc'; ctx.strokeStyle = '#1b1028'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R * 1.05, -2.45, -1.05); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#d63a52'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * .82, -2.35, -1.15); ctx.stroke();
  ctx.strokeStyle = '#1b1028'; ctx.lineWidth = 2.5; for (let i = 0; i < 5; i++) { const a3 = -2.4 + i * .28; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a3) * R * 1.02, Math.sin(a3) * R * 1.02); ctx.stroke(); }
  ctx.restore();
  // вихрь
  ctx.strokeStyle = 'rgba(255,220,170,.4)'; ctx.lineWidth = 3;
  for (let i = 0; i < 2; i++) { const rx = R * (1.65 + i * .35), ry = R * (.35 + i * .08), rot = t * (1.5 + i); ctx.beginPath(); ctx.ellipse(x, y + R * .8, rx, ry, .15, rot, rot + 2.2); ctx.stroke(); }
}

function drawBossIzanami(ctx, b, t, p) {
  const R = b.r, x = b.x, y = b.y + Math.sin(t * 1.8) * 6;
  // гало из глаз
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const a = t * .4 + i * TAU / 8, ox = x + Math.cos(a) * R * 2.15, oy = y - R * .25 + Math.sin(a) * R * 1.45;
    glow(ctx, ox, oy, R * .5, '#cf8cff', .28);
    ctx.fillStyle = '#f7ebff'; ctx.beginPath(); ctx.ellipse(ox, oy, R * .19, R * .12, a, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9b3cff'; ctx.beginPath(); ctx.arc(ox, oy, R * .075, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0620'; ctx.beginPath(); ctx.ellipse(ox, oy, R * .025, R * .065, a, 0, TAU); ctx.fill();
  }
  ctx.restore();
  glow(ctx, x, y, R * 3.5, '#b45cff', .22);
  // длинные чёрные волосы-щупальца
  ctx.fillStyle = '#0f0719'; ctx.strokeStyle = '#05030a'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const s = i < 4 ? -1 : i > 4 ? 1 : 0, k = i % 4, base = i === 4 ? Math.PI / 2 : (s < 0 ? Math.PI * (.58 + k * .13) : Math.PI * (.42 - k * .13));
    const a = base + Math.sin(t * 1.1 + i) * .09, len = R * (2.35 + (i % 3) * .2), bx = x + (i - 4) * R * .13;
    const ex = bx + Math.cos(a) * len, ey = y - R * .25 + Math.sin(a) * len;
    ctx.beginPath(); ctx.moveTo(bx - R * .16, y - R * .55);
    ctx.quadraticCurveTo(bx + Math.cos(a) * len * .55 - R * .3 * Math.sin(a), y + Math.sin(a) * len * .55, ex, ey);
    ctx.quadraticCurveTo(bx + Math.cos(a) * len * .55 + R * .26 * Math.sin(a), y + Math.sin(a) * len * .55, bx + R * .16, y - R * .55);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // тёмное кимоно-облако с звёздами
  const kg = ctx.createLinearGradient(x, y, x, y + R * 1.7); kg.addColorStop(0, '#2c1048'); kg.addColorStop(.55, '#180a2c'); kg.addColorStop(1, '#3e1358');
  ctx.fillStyle = kg; ctx.strokeStyle = '#09040f'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(x - R * 1.25, y + R * 1.45);
  ctx.bezierCurveTo(x - R * 1.6, y + R * .2, x - R * .9, y - R * .05, x - R * .5, y + R * .1);
  ctx.lineTo(x + R * .5, y + R * .1); ctx.bezierCurveTo(x + R * .9, y - R * .05, x + R * 1.6, y + R * .2, x + R * 1.25, y + R * 1.45);
  ctx.quadraticCurveTo(x, y + R * 1.85, x - R * 1.25, y + R * 1.45); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 16; i++) {
    const sx = x - R * .95 + ((i * 73) % (R * 1.9)), sy = y + R * .35 + ((i * 47) % (R * .95));
    ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.55)' : '#ffd166'; ctx.beginPath(); ctx.arc(sx, sy, i % 4 ? 2 : 3.2, 0, TAU); ctx.fill();
  }
  // ворот кимоно
  ctx.fillStyle = '#f0e4ff'; ctx.strokeStyle = '#09040f'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - R * .62, y + R * .3); ctx.lineTo(x, y - R * .08); ctx.lineTo(x + R * .62, y + R * .3); ctx.lineTo(x + R * .38, y + R * .5); ctx.lineTo(x, y + R * .26); ctx.lineTo(x - R * .38, y + R * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e03b6a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - R * .5, y + R * .38); ctx.lineTo(x, y + R * .12); ctx.lineTo(x + R * .5, y + R * .38); ctx.stroke();
  // бледное лицо
  const fg = ctx.createLinearGradient(x, y - R * 1.1, x, y - R * .1); fg.addColorStop(0, '#fbf2ff'); fg.addColorStop(.7, '#e3c9ee'); fg.addColorStop(1, '#b995d4');
  ctx.fillStyle = fg; ctx.strokeStyle = '#160a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - R * 1.08); ctx.bezierCurveTo(x + R * .52, y - R * 1.02, x + R * .56, y - R * .45, x + R * .34, y - R * .16);
  ctx.quadraticCurveTo(x + R * .14, y + R * .04, x, y + R * .12); ctx.quadraticCurveTo(x - R * .14, y + R * .04, x - R * .34, y - R * .16);
  ctx.bezierCurveTo(x - R * .56, y - R * .45, x - R * .52, y - R * 1.02, x, y - R * 1.08); ctx.closePath(); ctx.fill(); ctx.stroke();
  // корона с рогами
  ctx.fillStyle = '#2b1438'; ctx.strokeStyle = '#0c0614'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(x - R * .56, y - R * .96); ctx.lineTo(x - R * .78, y - R * 1.48); ctx.lineTo(x - R * .3, y - R * 1.1); ctx.lineTo(x, y - R * 1.56);
  ctx.lineTo(x + R * .3, y - R * 1.1); ctx.lineTo(x + R * .78, y - R * 1.48); ctx.lineTo(x + R * .56, y - R * .96); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; for (const sx of [-.45, 0, .45]) { ctx.beginPath(); ctx.arc(x + sx * R, y - R * 1.03 + (sx === 0 ? -R * .26 : 0), R * .07, 0, TAU); ctx.fill(); }
  // глаза — пустые светящиеся
  const a = Math.atan2(p.y - b.y, p.x - b.x);
  for (const s of [-1, 1]) {
    glow(ctx, x + s * R * .21, y - R * .62, R * .3, '#e38bff', .5);
    ctx.fillStyle = '#1b0728'; ctx.beginPath(); ctx.ellipse(x + s * R * .21, y - R * .62, R * .13, R * .07, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f6c8ff'; ctx.beginPath(); ctx.arc(x + s * R * .21 + Math.cos(a) * 3, y - R * .62, R * .045, 0, TAU); ctx.fill();
    // слёзы-тени
    ctx.strokeStyle = 'rgba(70,20,100,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + s * R * .22, y - R * .52); ctx.lineTo(x + s * R * .25, y - R * .32); ctx.stroke();
  }
  // трещины на лице
  ctx.strokeStyle = 'rgba(120,60,160,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - R * .08, y - R * .45); ctx.lineTo(x - R * .02, y - R * .36); ctx.lineTo(x - R * .07, y - R * .3); ctx.stroke();
  // губы
  ctx.fillStyle = '#5b1a5e'; ctx.beginPath(); ctx.moveTo(x - R * .1, y - R * .25); ctx.quadraticCurveTo(x, y - R * .29, x + R * .1, y - R * .25); ctx.quadraticCurveTo(x, y - R * .18, x - R * .1, y - R * .25); ctx.fill();
  // призрачные руки
  for (const s of [-1, 1]) {
    const hx = x + s * R * 1.45, hy = y + R * .15 + Math.sin(t * 2 + s * 2) * R * .22;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(s * .45);
    ctx.fillStyle = 'rgba(232,208,255,.78)'; ctx.strokeStyle = '#2a1140'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(0, 0, R * .22, R * .3, 0, 0, TAU); ctx.fill(); ctx.stroke();
    for (let f = 0; f < 4; f++) { ctx.beginPath(); ctx.moveTo(-R * .15 + f * R * .1, -R * .2); ctx.lineTo(-R * .2 + f * R * .12, -R * .48 - (f % 2) * R * .07); ctx.stroke(); }
    ctx.restore();
  }
}
export function drawBoss(ctx, b, t, player) {
  ctx.save();
  if (b.state === 'intro') { ctx.globalAlpha = clamp(1 - b.stateT / 1.0, 0, 1); const sc = .7 + .3 * clamp(1 - b.stateT / 1.0, 0, 1); ctx.translate(b.x, b.y); ctx.scale(sc, sc); ctx.translate(-b.x, -b.y); }
  if (b.deadT > 0) ctx.globalAlpha = clamp(1 - b.deadT / 1.2, 0, 1);
  bossShadow(ctx, b);
  const fn = { oni: drawBossOni, kitsune: drawBossKitsune, jorogumo: drawBossJorogumo, tengu: drawBossTengu, izanami: drawBossIzanami }[b.id] || drawBossOni;
  fn(ctx, b, t, player);
  // телеграф атаки — свечение
  if (b.state === 'attack' && b.attack && b.attackGlow) glow(ctx, b.x, b.y, b.r * 2.2, '#ff3b55', .18);
  if (b.hitFlash > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(b.hitFlash * 4, 0, .4);
    glow(ctx, b.x, b.y, b.r * 1.8, '#ffffff', 1); ctx.restore();
  }
  ctx.restore();
}

// ═════════════════════════════════════════════════════════════════════════════
//  КОМНАТА, ОБЪЕКТЫ, СНАРЯДЫ, ЭФФЕКТЫ
// ═════════════════════════════════════════════════════════════════════════════
export function drawRoom(ctx, theme, room, run, t) {
  const { accent, accent2, tileA, tileB, wallA, wallB, line } = theme;
  // фон вокруг комнаты
  const bg = ctx.createLinearGradient(0, 0, 0, 720); bg.addColorStop(0, theme.bgTop); bg.addColorStop(.55, theme.bgMid); bg.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(-100, -60, 1480, 840);
  // далёкое свечение и звёзды
  glow(ctx, 1030, 90, 420, accent, .16); glow(ctx, 200, 660, 380, accent2, .1);
  for (let i = 0; i < 42; i++) {
    const sx = (i * 197 + 31) % 1280, sy = (i * 113 + 47) % 720, tw = .25 + .3 * Math.sin(t * 1.7 + i * 2.3);
    ctx.fillStyle = hexA(i % 5 ? '#ffffff' : accent2, tw); ctx.beginPath(); ctx.arc(sx, sy - 10, i % 4 ? 1.3 : 2, 0, TAU); ctx.fill();
  }
  // тень платформы
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
  rr(ctx, 76, 96, 1128, 616, 30); ctx.fillStyle = wallB; ctx.fill(); ctx.restore();
  // внешние стены
  const wg = ctx.createLinearGradient(0, 96, 0, 712); wg.addColorStop(0, wallA); wg.addColorStop(.5, wallB); wg.addColorStop(1, wallA);
  rr(ctx, 76, 96, 1128, 616, 30); ctx.fillStyle = wg; ctx.fill();
  ctx.strokeStyle = hexA(accent, .5); ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 8; rr(ctx, 86, 106, 1108, 596, 24); ctx.stroke();
  // декоративные панели стен
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 2;
  for (let x = 200; x < 1150; x += 150) { ctx.beginPath(); ctx.moveTo(x, 104); ctx.lineTo(x, 132); ctx.moveTo(x + 20, 680); ctx.lineTo(x + 20, 702); ctx.stroke(); }
  // пол
  ctx.save(); rr(ctx, PLAY.x, PLAY.y, PLAY.w, PLAY.h, 10); ctx.clip();
  const fg = ctx.createRadialGradient(CENTER.x, CENTER.y, 40, CENTER.x, CENTER.y, 640); fg.addColorStop(0, tileA); fg.addColorStop(1, tileB);
  ctx.fillStyle = fg; ctx.fillRect(PLAY.x, PLAY.y, PLAY.w, PLAY.h);
  const step = 74;
  for (let iy = 0; iy < 8; iy++) for (let ix = 0; ix < 15; ix++) {
    const tx = PLAY.x + ix * step, ty = PLAY.y + iy * step;
    if ((ix + iy) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,.028)'; ctx.fillRect(tx, ty, step, step); }
    ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 1.5; ctx.strokeRect(tx + .5, ty + .5, step, step);
  }
  // диагональные блики
  ctx.fillStyle = hexA(accent, .035); ctx.beginPath(); ctx.moveTo(PLAY.x, PLAY.y); ctx.lineTo(PLAY.x + 380, PLAY.y); ctx.lineTo(PLAY.x, PLAY.y + 360); ctx.closePath(); ctx.fill();
  // центральная печать
  ctx.save(); ctx.translate(CENTER.x, CENTER.y);
  ctx.strokeStyle = hexA(accent, .16); ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 196, 0, TAU); ctx.stroke();
  ctx.setLineDash([4, 16]); ctx.lineWidth = 5; ctx.strokeStyle = hexA(accent, .13);
  ctx.save(); ctx.rotate(t * .08); ctx.beginPath(); ctx.arc(0, 0, 172, 0, TAU); ctx.stroke(); ctx.restore();
  ctx.setLineDash([]);
  ctx.save(); ctx.rotate(-t * .05); ctx.strokeStyle = hexA(accent2, .12); ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 186, Math.sin(a) * 186); ctx.lineTo(Math.cos(a) * 216, Math.sin(a) * 216); ctx.stroke(); }
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = hexA(accent, .07); ctx.font = `700 190px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(room.type === 'boss' ? '鬼' : '封', 0, 6);
  ctx.restore();
  // угловые блики-виньетка
  const vg = ctx.createRadialGradient(CENTER.x, CENTER.y, 240, CENTER.x, CENTER.y, 640);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = vg; ctx.fillRect(PLAY.x, PLAY.y, PLAY.w, PLAY.h);
  // парящие лепестки/угольки
  for (let i = 0; i < 12; i++) {
    const px = PLAY.x + ((i * 149 + t * (12 + i % 5 * 4)) % PLAY.w), py = PLAY.y + ((i * 97 + t * (9 + i % 3 * 5)) % PLAY.h);
    ctx.save(); ctx.translate(px, py); ctx.rotate(t * .7 + i); ctx.fillStyle = hexA(i % 3 ? accent : accent2, .18); ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 2, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  // рамка пола
  rr(ctx, PLAY.x, PLAY.y, PLAY.w, PLAY.h, 10); ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = hexA(line, .55); ctx.lineWidth = 2.5; ctx.stroke();
  // угловые фонари
  for (const [lx, ly] of [[PLAY.x + 16, PLAY.y + 16], [PLAY.x + PLAY.w - 16, PLAY.y + 16], [PLAY.x + 16, PLAY.y + PLAY.h - 16], [PLAY.x + PLAY.w - 16, PLAY.y + PLAY.h - 16]]) {
    glow(ctx, lx, ly, 64, '#ffb14a', .28 + .05 * Math.sin(t * 4 + lx)); ctx.fillStyle = '#1a0c18'; rr(ctx, lx - 8, ly - 10, 16, 22, 4); ctx.fill();
    ctx.fillStyle = '#ffb14a'; rr(ctx, lx - 4, ly - 5, 8, 11, 2); ctx.fill();
  }
  // ДВЕРИ
  const r = room.neighbors || {};
  const doors = [];
  if (r.n) doors.push(['n', 588, 98, 104, 42]); if (r.s) doors.push(['s', 588, 672, 104, 40]);
  if (r.w) doors.push(['w', 78, 354, 44, 104]); if (r.e) doors.push(['e', 1158, 354, 44, 104]);
  for (const [dir, dx, dy, dw, dh] of doors) {
    const isBoss = run.rooms && run.rooms.get(room.key(room.x + (dir === 'w' ? -1 : dir === 'e' ? 1 : 0), room.y + (dir === 'n' ? -1 : dir === 's' ? 1 : 0)))?.type === 'boss';
    const open = room.cleared;
    ctx.save();
    ctx.fillStyle = '#0b0612'; rr(ctx, dx, dy, dw, dh, 8); ctx.fill();
    ctx.strokeStyle = isBoss ? '#ff4058' : hexA(accent, .8); ctx.lineWidth = 3; ctx.stroke();
    if (open) {
      const cx = dx + dw / 2, cy = dy + dh / 2, pg = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(dw, dh) * .62);
      pg.addColorStop(0, hexA(isBoss ? '#ff3b55' : accent2, .95)); pg.addColorStop(.55, hexA(isBoss ? '#ff3b55' : accent, .6)); pg.addColorStop(1, hexA(accent, 0));
      ctx.fillStyle = pg; ctx.fillRect(dx, dy, dw, dh);
      glow(ctx, cx, cy, 58, isBoss ? '#ff4058' : accent, .4 + .1 * Math.sin(t * 4));
      // стрелки-шевроны
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate({ n: Math.PI / 2, s: -Math.PI / 2, w: 0, e: Math.PI }[dir] + Math.PI);
        const off = i * 9 + Math.sin(t * 5 + i) * 2; ctx.beginPath(); ctx.moveTo(-7, -9 + off); ctx.lineTo(0, -2 + off); ctx.lineTo(7, -9 + off); ctx.stroke(); ctx.restore();
      }
    } else {
      // запертая дверь с печатью
      ctx.fillStyle = hexA('#1a0712', .9); rr(ctx, dx + 5, dy + 5, dw - 10, dh - 10, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,60,80,.7)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(dx + 10, dy + dh / 2); ctx.lineTo(dx + dw - 10, dy + dh / 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,90,100,.9)'; ctx.font = `700 24px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('封', dx + dw / 2, dy + dh / 2 + 1);
    }
    ctx.restore();
  }
}

// ─── объекты комнат ─────────────────────────────────────────────────────────
export function drawObjects(ctx, run, t) {
  const room = run.room; if (!room || !room.objects) return;
  for (const o of room.objects) {
    if (o.kind === 'chest') drawChest(ctx, o, t);
    else if (o.kind === 'shrine') drawShrine(ctx, o, t);
    else if (o.kind === 'pedestal') drawPedestal(ctx, o, t, run);
    else if (o.kind === 'portal') drawPortal(ctx, o, t);
    else if (o.kind === 'shopcat') drawShopCat(ctx, o, t);
  }
}
function drawChest(ctx, o, t) {
  const x = o.x, y = o.y;
  glow(ctx, x, y, 130, '#ffb347', o.opened ? .12 : .28 + Math.sin(t * 3) * .05);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y + 34, 60, 15, 0, 0, TAU); ctx.fill();
  // сундук
  ctx.fillStyle = '#2a1322'; ctx.strokeStyle = '#0d0611'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
  rr(ctx, x - 46, y - 8, 92, 48, 8); ctx.fill(); ctx.stroke();
  // крышка
  ctx.save(); if (o.opened) { ctx.translate(x, y - 8); ctx.scale(1, .35); ctx.translate(-x, y + 8); }
  ctx.fillStyle = '#3b1c2e'; ctx.beginPath(); ctx.moveTo(x - 48, y - 6); ctx.lineTo(x - 48, y - 30); ctx.quadraticCurveTo(x, y - 58, x + 48, y - 30); ctx.lineTo(x + 48, y - 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // золотые полосы
  ctx.fillStyle = '#e8b45a'; ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 2.5;
  rr(ctx, x - 48, y - 12, 96, 9, 3); ctx.fill(); ctx.stroke();
  rr(ctx, x - 48, y + 24, 96, 9, 3); ctx.fill(); ctx.stroke();
  rr(ctx, x - 9, y - 10, 18, 30, 4); ctx.fill(); ctx.stroke();
  // замок-печать
  if (!o.opened) {
    glow(ctx, x, y + 6, 26, '#ff4058', .6);
    ctx.fillStyle = '#ff4058'; ctx.beginPath(); ctx.arc(x, y + 6, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe4d0'; ctx.font = `700 16px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('宝', x + 62, y - 38 + Math.sin(t * 3) * 3);
  } else {
    // луч из открытого сундука
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, y - 20, x, y - 110); g.addColorStop(0, 'rgba(255,200,100,.35)'); g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, y - 18); ctx.lineTo(x - 58, y - 120); ctx.lineTo(x + 58, y - 120); ctx.lineTo(x + 30, y - 18); ctx.closePath(); ctx.fill(); ctx.restore();
  }
}
function drawShrine(ctx, o, t) {
  const x = o.x, y = o.y;
  glow(ctx, x, y - 14, 150, '#ffb347', o.used ? .1 : .26 + Math.sin(t * 2.4) * .05);
  ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(x, y + 44, 86, 20, 0, 0, TAU); ctx.fill();
  // основание
  ctx.fillStyle = '#2a1424'; ctx.strokeStyle = '#0d0611'; ctx.lineWidth = 4;
  rr(ctx, x - 74, y + 30, 148, 18, 5); ctx.fill(); ctx.stroke();
  // столбы тории
  ctx.fillStyle = o.used ? '#6e2939' : '#e03b4f';
  for (const s of [-1, 1]) { rr(ctx, x + s * 42 - 8, y - 92, 16, 122, 4); ctx.fill(); ctx.stroke(); }
  // перекладины
  ctx.fillStyle = o.used ? '#7a3040' : '#ff4a5e';
  ctx.beginPath(); ctx.moveTo(x - 86, y - 100); ctx.quadraticCurveTo(x, y - 112, x + 86, y - 100); ctx.lineTo(x + 80, y - 82); ctx.quadraticCurveTo(x, y - 94, x - 80, y - 82); ctx.closePath(); ctx.fill(); ctx.stroke();
  rr(ctx, x - 64, y - 66, 128, 13, 4); ctx.fill(); ctx.stroke();
  // табличка
  ctx.fillStyle = '#f5e9d6'; ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 2.5; rr(ctx, x - 11, y - 86, 22, 30, 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#b3203a'; ctx.font = `700 17px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.used ? '済' : '祈', x, y - 70);
  // пар/огоньки
  for (let i = 0; i < 3; i++) { const px = x - 30 + i * 30 + Math.sin(t * 1.6 + i * 2) * 8, py = y + 10 - ((t * 21 + i * 19) % 50); glow(ctx, px, py, 12, o.used ? '#9a8aa8' : '#ffb347', .38); }
}
function drawPortal(ctx, o, t) {
  const x = o.x, y = o.y;
  glow(ctx, x, y, 150, '#c46bff', .34 + .06 * Math.sin(t * 3));
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 4; i++) {
    const r = 28 + i * 15 + Math.sin(t * 3 + i) * 3, a = t * (i % 2 ? -1 : 1) * (1 + i * .3);
    ctx.strokeStyle = i % 2 ? '#ff567a' : '#c77bff'; ctx.lineWidth = 5 - i * .7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r, a, a + 2.1); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r, a + 3.4, a + 4.8); ctx.stroke();
  }
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 46); g.addColorStop(0, '#fff5ff'); g.addColorStop(.35, '#e08aff'); g.addColorStop(1, 'rgba(70,20,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 30px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = .85; ctx.fillText('門', 0, 2);
  ctx.restore();
}
function drawShopCat(ctx, o, t) {
  const x = o.x, y = o.y + Math.sin(t * 2.2) * 4;
  glow(ctx, x, y, 70, '#ffd166', .2);
  ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 42, 40, 10, 0, 0, TAU); ctx.fill();
  // облако
  ctx.fillStyle = '#f1e8f8'; ctx.strokeStyle = '#2a1432'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 26, y + 30, 17, 0, TAU); ctx.arc(x, y + 34, 21, 0, TAU); ctx.arc(x + 26, y + 30, 17, 0, TAU); ctx.fill(); ctx.stroke();
  // котик-манэки-нэко
  ctx.fillStyle = '#fff8ef'; ctx.beginPath(); ctx.ellipse(x, y + 2, 22, 26, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 22, 21, 0, TAU); ctx.fill(); ctx.stroke();
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * 19, y - 28); ctx.lineTo(x + s * 16, y - 50); ctx.lineTo(x + s * 4, y - 36); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8f9e'; ctx.beginPath(); ctx.moveTo(x + s * 15, y - 33); ctx.lineTo(x + s * 14, y - 44); ctx.lineTo(x + s * 8, y - 37); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff8ef'; }
  // поднятая лапка
  ctx.beginPath(); ctx.ellipse(x + 26, y - 12, 7, 16, .25, 0, TAU); ctx.fill(); ctx.stroke();
  // ушки-глазки
  ctx.strokeStyle = '#2a1432'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 8, y - 22, 4, .15, Math.PI - .15); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 8, y - 22, 4, .15, Math.PI - .15); ctx.stroke();
  ctx.fillStyle = '#ff8f9e'; ctx.beginPath(); ctx.moveTo(x - 3, y - 16); ctx.lineTo(x + 3, y - 16); ctx.lineTo(x, y - 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63a52'; rr(ctx, x - 18, y - 4, 36, 8, 3); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(x, y + 1, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#3a1c10'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.font = `700 20px ${JP}`; ctx.textAlign = 'center'; ctx.fillText('商', x, y - 62 + Math.sin(t * 2.5) * 3);
}
import { RELIC_BY_ID, GIFT_BY_ID, RARITIES, PATHS } from './data.js';
function drawMedallion(ctx, x, y, r, item, kind, t, dim = false) {
  const color = kind === 'gift' ? '#ffd166' : (kind === 'heal' ? '#ff5d7a' : PATHS[item?.path || 'blood'].color);
  const rarity = kind === 'relic' ? RARITIES[item.rarity].color : color;
  glow(ctx, x, y, r * 2.1, color, dim ? .08 : .35 + .06 * Math.sin(t * 3));
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4) * 4);
  // медальон
  const g = ctx.createRadialGradient(-r * .3, -r * .35, 2, 0, 0, r); g.addColorStop(0, '#3a1e3e'); g.addColorStop(1, '#120915');
  ctx.fillStyle = g; ctx.strokeStyle = rarity; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .86, -r * .5); ctx.lineTo(r * .86, r * .5); ctx.lineTo(0, r); ctx.lineTo(-r * .86, r * .5); ctx.lineTo(-r * .86, -r * .5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = hexA(rarity, .35); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -r + 7); ctx.lineTo(r * .86 - 7, -r * .5 + 4); ctx.lineTo(r * .86 - 7, r * .5 - 4); ctx.lineTo(0, r - 7); ctx.lineTo(-r * .86 + 7, r * .5 - 4); ctx.lineTo(-r * .86 + 7, -r * .5 + 4); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = kind === 'gift' ? '#ffe5a8' : (kind === 'heal' ? '#ffd4dd' : PATHS[item?.path || 'blood'].soft);
  ctx.font = `700 ${Math.round(r * .92)}px ${JP}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(kind === 'gift' ? item.kanji : kind === 'heal' ? '心' : item.kanji, 0, 2);
  if (dim) { ctx.fillStyle = 'rgba(8,4,14,.62)'; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * .86, -r * .5); ctx.lineTo(r * .86, r * .5); ctx.lineTo(0, r); ctx.lineTo(-r * .86, r * .5); ctx.lineTo(-r * .86, -r * .5); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawPedestal(ctx, o, t, run) {
  const x = o.x, y = o.y;
  if (o.sold) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y + 34, 40, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#21152d'; ctx.strokeStyle = '#0d0714'; ctx.lineWidth = 3; rr(ctx, x - 32, y + 8, 64, 26, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hexA('#ff5d7a', .5); ctx.font = `700 17px ${JP}`; ctx.textAlign = 'center'; ctx.fillText('売', x, y + 27); return;
  }
  glow(ctx, x, y, 88, o.kind === 'heal' ? '#ff6b8e' : o.kind === 'gift' ? '#ffd166' : PATHS[o.item.path].color, .18);
  // пьедестал
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y + 38, 44, 11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a1a34'; ctx.strokeStyle = '#0e0714'; ctx.lineWidth = 3.5;
  rr(ctx, x - 30, y + 6, 60, 28, 6); ctx.fill(); ctx.stroke();
  rr(ctx, x - 38, y + 28, 76, 12, 4); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = hexA('#ffd166', .55); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 24, y + 14); ctx.lineTo(x + 24, y + 14); ctx.stroke();
  const item = o.kind === 'relic' ? RELIC_BY_ID[o.itemId] : GIFT_BY_ID[o.itemId];
  drawMedallion(ctx, x, y - 26, 29, item, o.kind, t + (o.x % 7) * .3);
  // цена
  const can = run && run.souls >= o.price;
  ctx.fillStyle = 'rgba(10,6,16,.86)'; rr(ctx, x - 34, y + 46, 68, 24, 12); ctx.fill();
  ctx.strokeStyle = can ? 'rgba(255,209,102,.7)' : 'rgba(255,93,122,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = can ? '#ffe3a1' : '#ff93a6'; ctx.font = `800 15px ${UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✦ ' + o.price, x, y + 59);
}

// ─── подбор предметов ─────────────────────────────────────────────────────────
export function drawPickups(ctx, run, t) {
  for (const p of run.pickups) {
    const bob = Math.sin(t * 4 + p.seed * 5) * 3;
    if (p.kind === 'soul') {
      glow(ctx, p.x, p.y + bob, 18, '#ffcf6b', .45);
      ctx.save(); ctx.translate(p.x, p.y + bob); ctx.rotate(t * 1.6 + p.seed);
      ctx.fillStyle = '#ffe2a0'; ctx.strokeStyle = '#5a2a12'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(6, 0); ctx.lineTo(0, 8); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff8e6'; ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(3, -1); ctx.lineTo(0, 1); ctx.lineTo(-3, -1); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      glow(ctx, p.x, p.y + bob, 24, '#ff4f72', .5);
      const pulse = 1 + Math.sin(t * 5 + p.seed) * .08;
      ctx.save(); ctx.translate(p.x, p.y + bob); ctx.scale(pulse, pulse);
      heartPath(ctx, 0, 0, 12); ctx.fillStyle = '#ff4f6d'; ctx.fill(); ctx.strokeStyle = '#420d20'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(-4, -5, 3.4, 2, -.6, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}

// ─── орбитальные клинки и духи ────────────────────────────────────────────────
export function drawOrbitBlades(ctx, run, t) {
  const p = run.player, s = run.stats, n = s.orbitBlades; if (!n) return;
  const R = 68 + n * 2.2 + Math.sin(t * 3) * 2, spin = t * (s.bladeStorm ? 3.1 : 2.4) + (p.dashT > 0 ? 6 : 0);
  const col = s.bladeStorm ? '#ff7aa8' : (s.counts?.blade >= 2 ? '#ff9abb' : '#ffd0dd');
  for (let i = 0; i < n; i++) {
    const a = spin + i * TAU / n, bx = p.x + Math.cos(a) * R, by = p.y + Math.sin(a) * R - 4;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(a + Math.PI / 2);
    glow(ctx, 0, 0, 22 * s.bladeSize, '#ff4f7a', .32);
    ctx.fillStyle = '#ffe9ef'; ctx.strokeStyle = '#3a1020'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -16 * s.bladeSize); ctx.quadraticCurveTo(8 * s.bladeSize, -4, 3 * s.bladeSize, 12 * s.bladeSize);
    ctx.lineTo(0, 7 * s.bladeSize); ctx.lineTo(-3 * s.bladeSize, 12 * s.bladeSize); ctx.quadraticCurveTo(-8 * s.bladeSize, -4, 0, -16 * s.bladeSize); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ff3b62'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -13 * s.bladeSize); ctx.lineTo(0, 0); ctx.stroke();
    ctx.restore();
  }
}
export function drawSpirits(ctx, run, t) {
  const p = run.player, s = run.stats, n = s.spirits; if (!n) return;
  const col = s.counts?.spirit >= 2 ? '#7cffe0' : '#b8ffd9';
  for (let i = 0; i < n; i++) {
    const a = t * 1.25 + i * TAU / n, R = 56 + Math.sin(t * 3 + i) * 5, x = p.x + Math.cos(a) * R, y = p.y - 12 + Math.sin(a) * R * .55 + Math.sin(t * 4.2 + i * 1.7) * 4;
    glow(ctx, x, y, 24, col, .38);
    ctx.save(); ctx.translate(x, y);
    // хвостик
    ctx.fillStyle = hexA(col, .55); ctx.beginPath(); ctx.moveTo(-5, 2); ctx.quadraticCurveTo(-16, 10 + Math.sin(t * 6 + i) * 3, -20, 2); ctx.quadraticCurveTo(-12, 4, -6, -2); ctx.closePath(); ctx.fill();
    // тельце
    ctx.fillStyle = '#f2fff9'; ctx.strokeStyle = '#1c4a44'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-10, 2, -7, -6); ctx.lineTo(-9, -12); ctx.lineTo(-2, -8); ctx.quadraticCurveTo(2, -10, 6, -6); ctx.lineTo(10, -11); ctx.lineTo(8, -3); ctx.quadraticCurveTo(10, 4, 0, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#173b39'; ctx.beginPath(); ctx.arc(-2.5, -2.5, 1.4, 0, TAU); ctx.arc(3, -2.5, 1.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff8aa8'; ctx.beginPath(); ctx.arc(-4.5, .5, 1.6, 0, TAU); ctx.arc(5, .5, 1.6, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

// ─── снаряды игрока / волны / отражённые ────────────────────────────────────
export function drawPlayerProjectiles(ctx, run, t) {
  for (const b of run.bullets) {
    const ang = Math.atan2(b.vy, b.vx);
    ctx.save(); ctx.translate(b.x, b.y);
    const col = b.color || '#ff6b7d';
    glow(ctx, 0, 0, b.r * 3.4, col, .32);
    if (b.kind === 'reflected') {
      ctx.save(); ctx.rotate(ang);
      // хвост
      const g = ctx.createLinearGradient(-48, 0, 0, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .75));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-52, -b.r * .55); ctx.quadraticCurveTo(-20, -b.r * .7, 0, 0); ctx.quadraticCurveTo(-20, b.r * .7, -52, b.r * .55); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff1e8'; ctx.strokeStyle = '#30101a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, b.r * .55, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#3a0e1a'; ctx.beginPath(); ctx.arc(b.r * .4, 0, b.r * .22, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (b.kind === 'wave') {
      ctx.save(); ctx.rotate(ang);
      drawWaveShape(ctx, b, t, col);
      ctx.restore();
    } else {
      // снаряд духа
      ctx.save(); ctx.rotate(ang);
      const g = ctx.createLinearGradient(-30, 0, 0, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .7));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-32, 0); ctx.quadraticCurveTo(-8, -b.r, 0, 0); ctx.quadraticCurveTo(-8, b.r, -32, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}
function drawWaveShape(ctx, b, t, col) {
  const R = b.r * 1.65, style = b.style || 'blood', s = b.size || 1;
  if (style === 'star' || style === 'wish') {
    // хвост-комета
    const g = ctx.createLinearGradient(-70 * s, 0, 0, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .6));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-80 * s, 0); ctx.lineTo(-6 * s, -R * .7); ctx.lineTo(0, 0); ctx.lineTo(-6 * s, R * .7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff7d6'; ctx.strokeStyle = col; ctx.lineWidth = 3; starPath(ctx, 0, 0, R * 1.35, R * .5, 4, t * 8); ctx.fill(); ctx.stroke();
    if (style === 'wish') { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; starPath(ctx, 0, 0, R * 1.9, R * .4, 4, -t * 5); ctx.stroke(); }
    return;
  }
  if (style === 'void' || style === 'blackHole' || style === 'eclipse') {
    glow(ctx, 0, 0, R * 2.8, '#9d5cff', .55);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 1.5); g.addColorStop(0, '#08030e'); g.addColorStop(.52, '#1c0930'); g.addColorStop(.8, '#a35cff'); g.addColorStop(1, 'rgba(160,90,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.55, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#e3b4ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.85, R * .62, t * 5, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#fff'; starPath(ctx, 0, 0, R * .4, R * .16, 4, -t * 4); ctx.fill();
    return;
  }
  if (style === 'fire') {
    // лисье пламя: голова лисы из огня
    const g = ctx.createLinearGradient(-50 * s, 0, 30 * s, 0); g.addColorStop(0, 'rgba(255,80,30,0)'); g.addColorStop(.6, 'rgba(255,130,50,.85)'); g.addColorStop(1, '#fff0b0');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-62 * s, 0); ctx.quadraticCurveTo(-26 * s, -R * 1.05, 8 * s, -R * .8);
    ctx.lineTo(2 * s, -R * 1.55); ctx.lineTo(22 * s, -R * .82); ctx.quadraticCurveTo(40 * s, 0, 22 * s, R * .82);
    ctx.lineTo(2 * s, R * 1.55); ctx.lineTo(8 * s, R * .8); ctx.quadraticCurveTo(-26 * s, R * 1.05, -62 * s, 0); ctx.fill();
    ctx.fillStyle = '#5a1408'; ctx.beginPath(); ctx.ellipse(10 * s, -R * .26, R * .16, R * .12, .2, 0, TAU); ctx.ellipse(10 * s, R * .26, R * .16, R * .12, -.2, 0, TAU); ctx.fill();
    return;
  }
  if (style === 'ice') {
    ctx.save(); ctx.rotate(-.12);
    const g = ctx.createLinearGradient(-50 * s, 0, 30 * s, 0); g.addColorStop(0, 'rgba(120,220,255,0)'); g.addColorStop(.55, 'rgba(140,230,255,.8)'); g.addColorStop(1, '#f2fbff');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-60 * s, 0); ctx.lineTo(-6 * s, -R * .7); ctx.lineTo(28 * s, 0); ctx.lineTo(-6 * s, R * .7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-6 * s, -R * .7); ctx.lineTo(28 * s, 0); ctx.lineTo(-6 * s, R * .7); ctx.stroke();
    ctx.restore(); return;
  }
  if (style === 'storm' || style === 'bolt') {
    ctx.strokeStyle = '#fff4a8'; ctx.lineWidth = 5 * s; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-52 * s, 0); ctx.lineTo(-28 * s, -R * .55); ctx.lineTo(-12 * s, R * .1); ctx.lineTo(6 * s, -R * .7); ctx.lineTo(20 * s, 0); ctx.lineTo(34 * s, R * .2); ctx.stroke();
    ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 10 * s; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .45; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    return;
  }
  // серп / клинок / кровь / дух
  const g = ctx.createLinearGradient(-45 * s, 0, 26 * s, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(.55, hexA(col, .75)); g.addColorStop(1, '#fff4ec');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-48 * s, 0); ctx.quadraticCurveTo(-16 * s, -R * 1.15, 26 * s, -R * .52);
  ctx.quadraticCurveTo(4 * s, -R * .15, 30 * s, R * .7); ctx.quadraticCurveTo(-12 * s, R * 1.12, -48 * s, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff3e8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20 * s, -R * .62); ctx.quadraticCurveTo(8 * s, -R * .3, 25 * s, -R * .48); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .6; ctx.beginPath(); ctx.moveTo(-30 * s, R * .42); ctx.quadraticCurveTo(0, R * .55, 24 * s, R * .62); ctx.stroke();
}
export function drawEnemyBullets(ctx, run, t) {
  for (const b of run.bullets) {
    const col = b.color || '#ff4d7a';
    glow(ctx, b.x, b.y, b.r * 3.6, col, .3);
    const g = ctx.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, 1, b.x, b.y, b.r * 1.15);
    g.addColorStop(0, '#fff6f0'); g.addColorStop(.38, col); g.addColorStop(.85, '#4a0d2c'); g.addColorStop(1, '#1a0515');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20,4,20,.85)'; ctx.lineWidth = 2; ctx.stroke();
    if (b.kind === 'web') { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; starPath(ctx, b.x, b.y, b.r * 1.15, b.r * .38, 4, t * 2); ctx.stroke(); }
    if (b.kind === 'feather') {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
      ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -b.r * 1.2); ctx.lineTo(0, b.r * 1.4); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, b.r * .55, b.r * 1.25, 0, 0, TAU); ctx.fill(); ctx.restore();
    }
  }
}

// ─── эффекты, телеграфы, опасные зоны, урон ──────────────────────────────────
export function drawTelegraphs(ctx, run, t) {
  for (const h of run.enemyHazards || []) {
    ctx.save(); const a = h.life / h.max;
    if (h.kind === 'web') {
      glow(ctx, h.x, h.y, h.r * 1.2, '#b56cff', .16);
      ctx.fillStyle = 'rgba(120,60,180,.22)'; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(225,190,255,${.4 + .2 * a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) { const ang = i * TAU / 8 + t * .2; ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.lineTo(h.x + Math.cos(ang) * h.r, h.y + Math.sin(ang) * h.r); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(h.x, h.y, h.r * .55, 0, TAU); ctx.stroke();
    } else if (h.kind === 'fire') {
      const fl = Math.sin(t * 14 + h.seed) * .2 + 1;
      glow(ctx, h.x, h.y, h.r * 1.6 * fl, '#ff7a2e', .26 * a);
      ctx.fillStyle = `rgba(255,120,40,${.25 * Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * .85 * fl, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  for (const tg of run.telegraphs || []) {
    const p = clamp(tg.t / tg.max, 0, 1), a = .2 + .35 * (1 - p);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (tg.type === 'circle') {
      const col = tg.color || '#ff3b55';
      glow(ctx, tg.x, tg.y, tg.r, col, .16 + .1 * p);
      ctx.fillStyle = hexA(col, .1 + .08 * p); ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = hexA(col, a + .3); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r, 0, TAU); ctx.stroke();
      ctx.fillStyle = hexA(col, .18 + .18 * p); ctx.beginPath(); ctx.arc(tg.x, tg.y, tg.r * p, 0, TAU); ctx.fill();
    } else {
      const col = tg.color || '#ff3b55', dx = tg.x2 - tg.x1, dy = tg.y2 - tg.y1, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
      ctx.translate(tg.x1, tg.y1); ctx.rotate(ang);
      ctx.fillStyle = hexA(col, .08 + .07 * p); ctx.fillRect(0, -tg.w / 2, len, tg.w);
      ctx.strokeStyle = hexA(col, a + .25); ctx.lineWidth = 3; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 60;
      ctx.beginPath(); ctx.moveTo(0, -tg.w / 2); ctx.lineTo(len, -tg.w / 2); ctx.moveTo(0, tg.w / 2); ctx.lineTo(len, tg.w / 2); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
}
export function drawEffects(ctx, run, t) {
  ctx.save();
  for (const e of run.effects) {
    const k = clamp(e.t / e.max, 0, 1), a = 1 - k;
    if (e.kind === 'ring') {
      const r = lerp(e.r0, e.r1, 1 - Math.pow(1 - k, 2));
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * (e.alpha || 1);
      ctx.strokeStyle = e.color; ctx.lineWidth = (e.width || 6) * (1 - k * .5);
      ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.stroke();
      if (e.fill) { ctx.fillStyle = hexA(e.color, .1 * a); ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.fill(); }
      ctx.restore();
    } else if (e.kind === 'lightning') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let pass = 0; pass < 2; pass++) { ctx.strokeStyle = pass ? '#fff9dd' : e.color || '#ffe066'; ctx.lineWidth = pass ? 3 : 9; ctx.globalAlpha = a * (pass ? 1 : .6); ctx.beginPath(); e.pts.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.stroke(); }
      ctx.restore();
    } else if (e.kind === 'chain') {
      ctx.save(); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = Math.min(1, a * 1.4);
      ctx.strokeStyle = '#1a0a14'; ctx.beginPath(); ctx.moveTo(e.x1, e.y1); ctx.lineTo(e.x2, e.y2); ctx.stroke();
      ctx.strokeStyle = e.color || '#e2d4f2'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
      if (e.hookX !== undefined) {
        ctx.translate(e.hookX, e.hookY); ctx.rotate(e.ang || 0); glow(ctx, 0, 0, 36, '#ff3b55', .45 * a);
        hookHead(ctx, 0, 0, 1.45, '#f6e5ee', '#ff3b55', 1);
      }
      ctx.restore();
    } else if (e.kind === 'ghost') {
      ctx.save(); ctx.globalAlpha = a * .5; ctx.translate(e.x, e.y); ctx.fillStyle = '#ff3b52';
      glow(ctx, 0, 0, 36, '#ff2e48', .4); ctx.beginPath(); ctx.ellipse(0, -4, 18, 28, 0, 0, TAU); ctx.fill(); ctx.restore();
    } else if (e.kind === 'spark') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = e.color || '#ffe6b0';
      starPath(ctx, e.x, e.y, e.r * (1.2 - k * .6), e.r * .25, 4, e.rot || 0); ctx.fill(); ctx.restore();
    }
  }
  ctx.restore();
}
export function drawFloatingTexts(ctx, run) {
  for (const f of run.floats) {
    const a = clamp(f.t / .25, 0, 1) * clamp((f.max - f.t) / .25, 0, 1);
    const p = 1 - Math.pow(1 - clamp(f.t / f.max, 0, 1), 2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(f.x + (f.vx || 0) * p, f.y - p * f.rise);
    const sc = f.big ? 1 + (1 - clamp(f.t / .12, 0, 1)) * .8 : 1;
    ctx.scale(sc, sc); ctx.font = `${f.big ? 900 : 800} ${f.size || 18}px ${UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(12,6,16,.85)'; ctx.strokeText(f.text, 0, 0);
    ctx.fillStyle = f.color || '#fff3e6'; ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }
}
