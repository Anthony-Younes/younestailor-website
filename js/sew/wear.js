// The pieces in the shop window, drawn as cut and sewn cloth in front of the shop's own wall:
// white panels with grooves, the red wall above. Units: 640 high, centred on 0,0.
import { cloth } from './stitch.js';

const P = d => new Path2D(d), flip = d => d.replace(/([MLCQ ])\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, c, x, y) => `${c}${-x} ${y}`);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tone = (h, t, k) => '#' + hex(h).map(v => Math.round(v + (t - v) * k).toString(16).padStart(2, '0')).join('');
const tiles = new Map();
const weave = (c, s) => { const k = c + s; if (!tiles.has(k)) { const t = document.createElement('canvas'); t.width = t.height = 384; cloth(t.getContext('2d'), 384, 384, c, s); tiles.set(k, t); } return tiles.get(k); };
const terry = c => { const k = 't' + c; if (!tiles.has(k)) { const t = document.createElement('canvas'), n = 256; t.width = t.height = n; const x = t.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, n, n); let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 2600; i++) { const px = r() * n, py = r() * n, a = r() * 6; for (const [ox, oy] of [[0, 0], [n, 0], [0, n], [-n, 0], [0, -n]]) { x.strokeStyle = tone(c, 0, .16 + r() * .16); x.lineWidth = 3.4; x.beginPath(); x.arc(px + ox + .8, py + oy + 1.4, 3, a, a + 4.4); x.stroke(); x.strokeStyle = tone(c, 255, .05 + r() * .22); x.lineWidth = 2; x.beginPath(); x.arc(px + ox, py + oy, 3, a, a + 4.2); x.stroke(); } } tiles.set(k, t); } return tiles.get(k); };

function kit(x, z) { // z: pixels per unit, so texture and stitches keep their true size
  const K = {
    fill(d, c, tex) { x.save(); x.shadowColor = 'rgba(20,10,8,.34)'; x.shadowBlur = 16 * z; x.shadowOffsetX = 5 * z; x.shadowOffsetY = 9 * z; x.fillStyle = c; x.fill(P(d)); x.restore(); K.skin(d, c, tex); },
    skin(d, c, tex = 'w') { const p = x.createPattern(tex === 't' ? terry(c) : weave(c, 4), 'repeat'), k = tex === 't' ? .42 : tex === 'f' ? .1 : .16; p.setTransform(new DOMMatrix([k, 0, 0, k, 0, 0])); x.fillStyle = p; x.fill(P(d)); },
    soft(clip, d, w, col, a) { x.save(); x.clip(P(clip)); x.strokeStyle = col; x.lineCap = x.lineJoin = 'round'; x.globalAlpha = a / 9; const p = P(d); for (let i = 9; i > 0; i--) { x.lineWidth = w * i / 9; x.stroke(p); } x.restore(); },
    shade(d, w = 40, a = .5) { K.soft(d, d, w, '#000', a); },
    seam(d, c, l = 5, w = 1.5) { const p = P(d); x.save(); x.lineCap = 'round'; x.setLineDash([l, l * .62]); x.lineWidth = w; x.translate(.5, .9); x.strokeStyle = 'rgba(0,0,0,.4)'; x.stroke(p); x.translate(-.5, -.9); x.strokeStyle = c; x.stroke(p); x.restore(); },
    line(d, c, w) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(P(d)); },
    rib(d, c, n, w, along) { x.save(); x.clip(P(d)); for (let i = 0; i < n; i++) { const [a, b, e, f] = along(i / (n - 1)); x.strokeStyle = i % 2 ? tone(c, 0, .34) : tone(c, 255, .1); x.lineWidth = w; x.beginPath(); x.moveTo(a, b); x.lineTo(e, f); x.stroke(); } x.restore(); },
    button(cx, cy, r, c = '#efe9dd') { x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 3 * z; x.shadowOffsetY = 1.5 * z; x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore(); x.strokeStyle = 'rgba(0,0,0,.22)'; x.lineWidth = r * .16; x.beginPath(); x.arc(cx, cy, r * .72, 0, 7); x.stroke(); x.fillStyle = 'rgba(30,20,20,.75)'; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.arc(cx + a * r * .24, cy + b * r * .24, r * .11, 0, 7); x.fill(); } },
    hanger(y, w) { K.line(`M0 ${y - 8} C0 ${y - 34} 22 ${y - 34} 20 ${y - 56} C18 ${y - 76} -12 ${y - 76} -14 ${y - 58}`, '#8d9298', 4); K.line(`M0 ${y - 8} C0 ${y - 34} 22 ${y - 34} 20 ${y - 56} C18 ${y - 76} -12 ${y - 76} -14 ${y - 58}`, '#e3e6e8', 1.4); const d = `M${-w * .5} ${y + 40} C${-w * .34} ${y + 22} -40 ${y - 2} 0 ${y - 9} C40 ${y - 2} ${w * .34} ${y + 22} ${w * .5} ${y + 40} L${w * .5} ${y + 60} C${w * .34} ${y + 44} 40 ${y + 22} 0 ${y + 16} C-40 ${y + 22} ${-w * .34} ${y + 44} ${-w * .5} ${y + 60}Z`; x.fillStyle = '#c08a4a'; x.fill(P(d)); K.soft(d, d, 10, '#5a3411', .7); },
  };
  return K;
}
export function wall(x, W, H, z) { // seen from the shop floor
  const l = -W / 2 / z, w = W / z, t = -H / 2 / z, h = H / z; x.fillStyle = '#eceae6'; x.fillRect(l, t, w, h);
  for (let y = -238 + 96 * Math.ceil((t + 238) / 96); y < t + h + 96; y += 96) { const g = x.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(90,84,78,.13)'); x.fillStyle = g; x.fillRect(l, y - 90, w, 90); x.fillStyle = '#8f8a85'; x.fillRect(l, y, w, 3.4); x.fillStyle = '#cfccc7'; x.fillRect(l, y + 3.4, w, 2.4); }
}

/* Each piece: draw(kit, colour) and where the name goes: [x, y, width, height, bend, zoom] */
const cap = {
  at: [0, 6, 268, 104, 7, 1.72],
  draw(K, c) {
    K.shelf(208);
    const crown = 'M-226 96 C-246 4 -204 -108 -104 -142 C-44 -158 44 -158 104 -142 C204 -108 246 4 226 96 C150 122 -150 122 -226 96Z', dark = tone(c, 0, .3), lit = tone(c, 255, .36);
    const brim = 'M-228 90 C-252 112 -270 158 -262 196 C-258 210 -244 212 -230 206 C-140 176 140 176 230 206 C244 212 258 210 262 196 C270 158 252 112 228 90 C150 120 -150 120 -228 90Z';
    K.fill('M-214 60 C-250 80 -262 120 -250 160 L-180 150 L-180 60Z', dark); K.fill('M214 60 C250 80 262 120 250 160 L180 150 L180 60Z', dark);
    K.fill(crown, c); K.soft(crown, 'M250 -70 C214 -20 206 60 222 110', 130, '#000', .5); K.soft(crown, 'M-250 -70 C-226 0 -226 60 -232 110', 60, '#000', .42); K.soft(crown, 'M-104 -120 C-156 -90 -176 -30 -176 60', 80, '#fff', .13); K.soft(crown, crown, 12, '#000', .42);
    for (const d of ['M0 -150 C-84 -136 -146 -50 -152 110', 'M0 -150 C84 -136 146 -50 152 110']) { const m = d.includes('-84') ? -1 : 1; K.line(d, dark, 2.4); K.seam(`M${m * 7} -148 C${m * 91} -130 ${m * 153} -48 ${m * 160} 108`, lit, 4.6, 1.3); K.seam(`M${m * 3} -142 C${m * 78} -128 ${m * 139} -48 ${m * 145} 111`, lit, 4.6, 1.3); }
    K.line('M0 -150 L0 114', dark, 1.8); K.dot(-74, -92, 5.4, c); K.dot(74, -92, 5.4, c); K.dot(-188, -42, 5, c); K.dot(188, -42, 5, c); K.fill('M-17 -152 C-17 -164 17 -164 17 -152 C17 -145 -17 -145 -17 -152Z', c);
    K.fill(brim, c); K.soft(brim, 'M-236 92 C-150 122 150 122 236 92', 50, '#000', .62); K.soft(brim, 'M-170 168 C-70 152 30 152 120 160', 40, '#fff', .12); K.soft(brim, 'M270 120 C262 160 262 190 250 214', 60, '#000', .4); K.soft(brim, brim, 9, '#000', .45);
    for (let i = 0; i < 6; i++) K.seam(`M${-250 + i * 2} ${194 - i * 14.5} C${-150} ${167 - i * 9.6} ${150} ${167 - i * 9.6} ${250 - i * 2} ${194 - i * 14.5}`, lit, 4.6, 1.25);
  }
};
const shirtBody = 'M-66 -206 C-92 -196 -134 -186 -178 -170 C-172 -120 -170 -80 -172 -40 C-168 60 -170 160 -178 262 C-120 274 120 274 178 262 C170 160 168 60 172 -40 C170 -80 172 -120 178 -170 C134 -186 92 -196 66 -206 C40 -186 -40 -186 -66 -206Z';
const sleeveL = 'M-172 -172 C-212 -158 -236 -112 -276 -36 C-252 -14 -224 0 -194 8 C-182 -18 -174 -40 -168 -62 C-172 -100 -174 -136 -172 -172Z';
const folds = (K, b) => { K.soft(b, 'M-176 -50 C-126 20 -96 130 -92 300', 50, '#000', .24); K.soft(b, 'M176 -50 C124 30 104 140 102 300', 60, '#000', .3); K.soft(b, 'M-20 90 C-28 170 -26 240 -20 300', 60, '#000', .14); K.soft(b, 'M-140 -150 C-132 -20 -138 140 -148 300', 34, '#fff', .13); K.soft(b, 'M44 40 C36 130 40 220 46 300', 44, '#fff', .1); K.soft(b, b, 22, '#000', .4); };
const polo = {
  at: [94, -76, 104, 54, 0, 3.1],
  draw(K, c) {
    const lit = tone(c, 255, .34), dark = tone(c, 0, .42);
    K.fill('M-70 -214 C-44 -236 44 -236 70 -214 C52 -170 -52 -170 -70 -214Z', dark); K.hanger(-216, 172);
    for (const s of [sleeveL, flip(sleeveL)]) { K.fill(s, c); K.soft(s, s, 24, '#000', .4); } K.soft(sleeveL, 'M-222 -130 C-236 -90 -238 -50 -232 -10', 30, '#fff', .13); K.soft(flip(sleeveL), 'M200 -140 C212 -90 214 -50 206 0', 36, '#000', .3);
    for (const f of [d => d, flip]) { const cuff = f('M-281 -46 C-256 -22 -226 -8 -192 0 L-198 14 C-230 6 -262 -10 -286 -34Z'); K.fill(cuff, c); K.rib(cuff, c, 60, 1.7, t => { const a = -288 + t * 100, b = -40 + t * 48; return f === flip ? [-a, b - 10, -a - 7, b + 14] : [a, b - 10, a - 7 + 14, b + 14]; }); }
    K.fill(shirtBody, c); folds(K, shirtBody);
    K.line('M-174 -170 C-170 -120 -168 -80 -170 -42', dark, 2); K.line('M174 -170 C170 -120 168 -80 170 -42', dark, 2); K.seam('M-165 -168 C-161 -120 -160 -80 -162 -44', lit, 4.4, 1.2); K.seam('M165 -168 C161 -120 160 -80 162 -44', lit, 4.4, 1.2); K.seam('M-177 250 C-120 262 120 262 177 250', lit, 4.4, 1.3); K.seam('M-177 244 C-120 256 120 256 177 244', lit, 4.4, 1.3);
    const pl = 'M-17 -176 L17 -176 L17 -52 L-17 -52Z'; K.skin(pl, c); K.soft(pl, pl, 9, '#000', .5); K.seam('M-13 -172 L-13 -56 L13 -56 L13 -172', lit, 4.4, 1.2); K.button(0, -132, 6.6); K.button(0, -84, 6.6);
    const leaf = 'M-72 -218 C-56 -196 -30 -178 -2 -170 C-10 -150 -20 -132 -34 -116 C-58 -132 -80 -156 -94 -182 C-88 -198 -80 -210 -72 -218Z'; for (const s of [leaf, flip(leaf)]) { K.fill(s, c); K.soft(s, s, 12, '#000', .4); } K.seam('M-88 -181 C-75 -158 -55 -137 -35 -123 C-23 -137 -15 -151 -8 -165', lit, 4.4, 1.2); K.seam('M88 -181 C75 -158 55 -137 35 -123 C23 -137 15 -151 8 -165', lit, 4.4, 1.2);
  }
};
const hoodie = {
  at: [0, 26, 214, 84, 0, 1.95],
  draw(K, c) {
    const lit = tone(c, 255, .3), dark = tone(c, 0, .45), b = 'M-84 -196 C-120 -188 -158 -176 -196 -158 C-194 -100 -192 -40 -194 20 C-196 100 -194 170 -190 232 C-100 244 100 244 190 232 C194 170 196 100 194 20 C192 -40 194 -100 196 -158 C158 -176 120 -188 84 -196 C40 -150 -40 -150 -84 -196Z';
        const hood = 'M-92 -190 C-112 -236 -70 -262 0 -264 C70 -262 112 -236 92 -190 C70 -160 -70 -160 -92 -190Z'; K.fill(hood, c, 'f'); K.soft(hood, 'M-60 -214 C-30 -188 30 -188 60 -214', 60, '#000', .8); K.line('M0 -262 L0 -276 C0 -292 18 -292 17 -306 C15 -320 -10 -320 -12 -307', '#8d9298', 4); K.line('M0 -262 L0 -276 C0 -292 18 -292 17 -306 C15 -320 -10 -320 -12 -307', '#e3e6e8', 1.4);
    const arm = 'M-190 -160 C-232 -140 -252 -80 -266 0 C-276 80 -282 150 -286 214 L-226 224 C-214 150 -202 70 -188 10 C-190 -50 -190 -110 -190 -160Z'; for (const s of [arm, flip(arm)]) { K.fill(s, c, 'f'); K.soft(s, s, 30, '#000', .42); } K.soft(arm, 'M-232 -80 C-244 0 -254 80 -258 180', 30, '#fff', .12); K.soft(arm, 'M-250 60 C-230 74 -214 70 -204 56', 16, '#000', .3); K.soft(flip(arm), 'M250 40 C230 60 214 56 204 40', 16, '#000', .3);
    for (const f of [d => d, flip]) { const cuff = f('M-287 210 L-225 220 L-228 262 L-283 254Z'); K.fill(cuff, c, 'f'); K.rib(cuff, c, 26, 2.2, t => { const a = -286 + t * 60; return f === flip ? [-a, 206, -a - 2, 264] : [a, 206, a + 2, 264]; }); }
    K.fill(b, c, 'f'); folds(K, b); K.line('M-192 -156 C-190 -100 -188 -40 -190 14', dark, 2.2); K.line('M192 -156 C190 -100 188 -40 190 14', dark, 2.2);
    const hem = 'M-191 226 C-100 238 100 238 191 226 L188 266 C100 278 -100 278 -188 266Z'; K.fill(hem, c, 'f'); K.rib(hem, c, 120, 2.2, t => { const a = -192 + t * 384; return [a, 222, a * .985, 280]; });
    const pocket = 'M-96 112 C-60 108 60 108 96 112 L136 214 C80 222 -80 222 -136 214Z'; K.skin(pocket, c, 'f'); K.soft(pocket, pocket, 12, '#000', .42); K.seam('M-90 117 C-56 113 56 113 90 117', lit, 5, 1.4); K.seam('M-91 119 L-128 208', lit, 5, 1.4); K.seam('M91 119 L128 208', lit, 5, 1.4);
    const l1 = 'M-90 -198 C-74 -160 -40 -128 8 -108 L26 -122 C-14 -142 -46 -172 -62 -206Z', l2 = flip(l1); K.fill(l2, c, 'f'); K.soft(l2, l2, 12, '#000', .45); K.fill(l1, c, 'f'); K.soft(l1, l1, 12, '#000', .4); K.seam('M-83 -194 C-66 -160 -36 -132 8 -114', lit, 5, 1.3); K.seam('M83 -194 C66 -160 44 -142 28 -132', lit, 5, 1.3);
    for (const [px, q] of [[-34, 1], [38, -1]]) { K.dot(px, -128, 5.5, '#b9bdc1', 1); const s = `M${px} -126 C${px - 3 * q} -104 ${px + 4 * q} -86 ${px} -62`; K.line(s, 'rgba(0,0,0,.35)', 7.5); K.line(s, '#efece5', 5.4); K.line(`M${px} -62 L${px} -52`, '#aeb3b8', 6); }
  }
};
const towel = {
  at: [0, 44, 206, 84, 0, 2],
  draw(K, c) {
    const b = 'M-158 -196 C-100 -204 100 -204 158 -196 C162 -60 160 120 156 250 C100 258 -100 258 -156 250 C-160 120 -162 -60 -158 -196Z', lit = tone(c, 255, .3); K.rail(-204);
    K.fill('M-150 -196 C-100 -200 100 -200 172 -194 C176 -60 174 110 170 226 L150 230 L-150 230Z', tone(c, 0, .16), 't'); K.fill(b, c, 't'); K.soft(b, 'M-158 -196 C-60 -206 60 -206 158 -196', 46, '#fff', .3); K.soft(b, 'M-90 -180 C-84 -40 -96 100 -88 250', 40, '#000', .26); K.soft(b, 'M104 -180 C96 -40 112 100 104 250', 52, '#000', .28); K.soft(b, 'M-30 -180 C-26 -40 -34 100 -28 250', 34, '#fff', .14); K.soft(b, b, 16, '#000', .4);
    const band = 'M-159 146 C-100 152 100 152 158 146 L157 192 C100 198 -100 198 -158 192Z'; K.skin(band, tone(c, 255, .1)); K.soft(band, band, 5, '#000', .5); for (const y of [156, 168, 180]) K.seam(`M-154 ${y} C-100 ${y + 6} 100 ${y + 6} 154 ${y}`, lit, 7, 1.7); K.seam('M-155 238 C-100 246 100 246 155 238', lit, 5, 1.4);
  }
};
const apron = {
  at: [0, -92, 152, 66, 0, 2.6],
  draw(K, c) {
    const lit = tone(c, 255, .36), b = 'M-100 -186 C-60 -180 60 -180 100 -186 C104 -120 134 -66 198 -40 C204 70 204 170 198 262 C120 274 -120 274 -198 262 C-204 170 -204 70 -198 -40 C-134 -66 -104 -120 -100 -186Z';
    K.hook(-262); K.line('M-92 -180 C-84 -232 -40 -258 0 -258 C40 -258 84 -232 92 -180', 'rgba(0,0,0,.25)', 17); K.line('M-92 -182 C-84 -234 -40 -260 0 -260 C40 -260 84 -234 92 -182', tone(c, 0, .12), 14); K.seam('M-97 -182 C-89 -238 -42 -265 0 -265 C42 -265 89 -238 97 -182', lit, 5, 1.2);
    for (const s of ['M-192 -34 C-236 -20 -250 40 -240 120', 'M192 -34 C236 -20 250 40 240 120']) { K.line(s, 'rgba(0,0,0,.25)', 14); K.line(s, tone(c, 0, .12), 11); }
    K.fill(b, c); folds(K, b); K.seam('M-92 -178 C-56 -173 56 -173 92 -178 C97 -114 128 -60 190 -33', lit, 5, 1.4); K.seam('M-92 -178 C-97 -114 -128 -60 -190 -33', lit, 5, 1.4); K.seam('M-190 -30 C-196 70 -196 170 -190 254 C-116 264 116 264 190 254 C196 170 196 70 190 -30', lit, 5, 1.4);
    const p = 'M-112 58 C-70 62 70 62 112 58 L110 172 C70 180 -70 180 -110 172Z'; K.skin(p, c); K.soft(p, p, 10, '#000', .46); K.seam('M-107 66 C-70 70 70 70 107 66', lit, 5, 1.4); K.seam('M-106 72 L-104 168 C-66 175 66 175 104 168 L106 72', lit, 5, 1.4); K.seam('M0 72 L0 174', lit, 5, 1.4);
    K.button(-90, -172, 6); K.button(90, -172, 6);
  }
};
export const WEAR = { cap, polo, hoodie, towel, apron };

/** Draws wall and piece. cam: [centre x, centre y, zoom] in units. */
export function dress(ctx, W, H, item, colour, cam) {
  const z = H / 640 * cam[2]; ctx.save(); ctx.translate(W / 2 - cam[0] * z, H / 2 - cam[1] * z); ctx.scale(z, z);
  ctx.save(); ctx.translate(cam[0], cam[1]); ctx.translate(-cam[0], -cam[1]); wall(ctx, W + Math.abs(cam[0]) * z * 2 + 4, H * (1 + Math.abs(cam[1]) * 2 / 640 * cam[2]) + 4, z); ctx.restore();
  const K = kit(ctx, z), L = W / 2 / z + Math.abs(cam[0]) + 20;
  K.dot = (x, y, r, c, metal) => { ctx.fillStyle = metal ? '#6e7378' : 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(x, y, r * .55, 0, 7); ctx.fill(); ctx.strokeStyle = metal ? c : tone(c, 255, .32); ctx.lineWidth = r * .5; ctx.beginPath(); ctx.arc(x, y, r * .8, 0, 7); ctx.stroke(); };
  K.shelf = y => { ctx.fillStyle = 'rgba(30,60,54,.16)'; ctx.fillRect(-L, y + 8, L * 2, 26); ctx.fillStyle = '#7fa79b'; ctx.fillRect(-L, y, L * 2, 6); ctx.fillStyle = '#d9ebe5'; ctx.fillRect(-L, y, L * 2, 1.8); };
  K.rail = y => { const g = ctx.createLinearGradient(0, y - 8, 0, y + 8); g.addColorStop(0, '#84898e'); g.addColorStop(.35, '#f1f3f4'); g.addColorStop(1, '#676c71'); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-250, y + 6, 500, 9); ctx.fillStyle = g; ctx.fillRect(-250, y - 7, 500, 14); };
  K.hook = y => { K.line(`M0 ${y + 8} L0 ${y - 14}`, '#8d9298', 9); K.line(`M-1.5 ${y + 8} L-1.5 ${y - 14}`, '#e3e6e8', 2.4); };
  item.draw(K, colour); ctx.restore(); return z;
}
