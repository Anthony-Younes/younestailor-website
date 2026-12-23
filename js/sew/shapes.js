// The three services, drawn as embroidery: every region has its own stitch angle, colour and height.
// Units: a 600 x 600 board, y down. f = filled area, s = satin column along a line, r = running stitch.
const mirror = d => d.replace(/([MLCQ ])\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, (_, c, x, y) => `${c}${600 - x} ${y}`);
const both = (d, o) => [{ ...o, f: d }, { ...o, f: mirror(d), a: 180 - (o.a ?? 0) }];
const circle = (x, y, r) => `M${x - r} ${y} C${x - r} ${y - r * .55} ${x - r * .55} ${y - r} ${x} ${y - r} C${x + r * .55} ${y - r} ${x + r} ${y - r * .55} ${x + r} ${y} C${x + r} ${y + r * .55} ${x + r * .55} ${y + r} ${x} ${y + r} C${x - r * .55} ${y + r} ${x - r} ${y + r * .55} ${x - r} ${y}Z`;
const oval = (x, y, a, b) => `M${x - a} ${y} C${x - a} ${y - b * .55} ${x - a * .55} ${y - b} ${x} ${y - b} C${x + a * .55} ${y - b} ${x + a} ${y - b * .55} ${x + a} ${y} C${x + a} ${y + b * .55} ${x + a * .55} ${y + b} ${x} ${y + b} C${x - a * .55} ${y + b} ${x - a} ${y + b * .55} ${x - a} ${y}Z`;

// folds in the cloth: soft ridges along a line
const ridge = (x, y, x1, y1, x2, y2, w, h) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), t = ((x - x1) * dx + (y - y1) * dy) / L / L, d = ((x - x1) * dy - (y - y1) * dx) / L; return h * Math.exp(-((d / w) ** 2)) * Math.max(0, Math.min(1, Math.sin(Math.PI * Math.max(0, Math.min(1, t))) * 1.6)); };
const drape = (x, y) => ridge(x, y, 176, 262, 262, 420, 13, 9) + ridge(x, y, 424, 262, 338, 420, 13, 9) + ridge(x, y, 176, 330, 236, 520, 15, 8) + ridge(x, y, 424, 330, 372, 520, 15, 8) + ridge(x, y, 214, 170, 200, 320, 12, 5) + ridge(x, y, 386, 170, 400, 320, 12, 5) + ridge(x, y, 290, 300, 280, 530, 16, 7);

/* ── Uniforms: a polo shirt ─────────────────────────────────────────── */
const NAVY = '#24386f', DEEP = '#16244c', LIT = '#33498a', WHITE = '#f4f1ea', RED = '#a3222f', STEEL = '#c3c9cf', IRON = '#7f868e', INK = '#221d1f', GOLD = '#d9a03a', CREAM = '#e9e3d6';
const BODY = 'M250 114 C228 128 196 138 169 150 C167 190 173 220 177 252 C186 320 184 420 172 522 C214 534 258 538 302 538 L302 150 C280 150 262 136 250 114Z';
const SLEEVE = 'M174 147 C140 162 114 206 76 270 C96 294 124 308 153 316 C166 290 174 270 181 252 C176 216 171 184 174 147Z';
export const polo = {
  bend: .55, chalk: '#24386f',
  line: ['M250 112 C228 128 196 138 170 150 C138 166 114 208 76 272 C98 294 126 308 154 316 C164 292 172 272 178 254 C184 330 178 430 170 524 C214 534 258 537 300 537 C342 537 386 534 430 524 C422 430 416 330 422 254 C428 272 436 292 446 316 C474 308 502 294 524 272 C486 208 462 166 430 150 C404 138 372 128 350 112', 'M248 104 C230 128 226 138 222 144 C236 170 252 192 268 208 C282 192 292 176 300 160 C308 176 318 192 332 208 C348 192 364 170 378 144 C374 138 370 128 352 104 C330 92 270 92 248 104', 'M286 172 L286 272 L314 272 L314 172'],
  parts: [
    { f: 'M244 104 C266 90 334 90 356 104 C350 136 324 156 300 164 C276 156 250 136 244 104Z', c: DEEP, a: 0, z: 4, p: 6 },
    ...both(BODY, { c: NAVY, a: 74, z: 6, p: 22, m: 30, fold: drape }),
    ...both(SLEEVE, { c: NAVY, a: 28, z: 8, p: 24, m: 28, fold: (x, y) => ridge(x, y, 150, 190, 118, 296, 11, 4) + ridge(x, y, 450, 190, 482, 296, 11, 4) }),
    // seams: shoulder to sleeve, side, hem
    { s: 'M171 151 C168 190 174 220 178 252', w: 6, c: DEEP, z: 30, h: 4 }, { s: 'M429 151 C432 190 426 220 422 252', w: 6, c: DEEP, z: 30, h: 4 },
    { r: 'M176 508 C220 518 380 518 424 508', c: LIT, z: 31, l: 11 }, { r: 'M176 500 C220 510 380 510 424 500', c: LIT, z: 31, l: 11 },
    // tipped cuffs
    { s: 'M80 268 C100 290 126 304 153 312', w: 17, c: WHITE, z: 27, h: 7 }, { s: 'M520 268 C500 290 474 304 447 312', w: 17, c: WHITE, z: 27, h: 7 },
    { s: 'M85 259 C105 280 130 294 157 302', w: 5, c: RED, z: 34, h: 3 }, { s: 'M515 259 C495 280 470 294 443 302', w: 5, c: RED, z: 34, h: 3 },
    // placket and buttons
    { f: 'M286 158 L314 158 L314 274 L286 274Z', c: LIT, a: 0, z: 27, p: 8, m: 40 },
    { s: 'M286 160 L286 274 L314 274 L314 160', w: 5, c: DEEP, z: 34, h: 3 },
    { s: circle(300, 200, 5), w: 9, c: WHITE, z: 38, h: 5 }, { s: circle(300, 244, 5), w: 9, c: WHITE, z: 38, h: 5 },
    // collar
    ...both('M247 102 C262 124 280 144 299 158 C290 178 280 194 268 208 C250 190 234 168 222 142 C230 128 238 114 247 102Z', { c: NAVY, a: 128, z: 34, p: 14, m: 60 }),
    { s: 'M223 142 C235 168 250 190 268 207 C280 194 290 178 299 159', w: 7, c: WHITE, z: 50, h: 4 }, { s: 'M377 142 C365 168 350 190 332 207 C320 194 310 178 301 159', w: 7, c: WHITE, z: 50, h: 4 },
    { s: 'M247 103 C268 92 332 92 353 103', w: 10, c: NAVY, z: 30, h: 6 },
  ],
  // the chest logo is sewn last, slowly
  mark: { img: [336, 222, 78], c: WHITE, a: -30, z: 34, p: 5, g: 1.9 },
};

/* ── Embroidery: the machine head ───────────────────────────────────── */
const COL = [RED, GOLD, '#2f62b8', WHITE, '#2e6b4a', '#c9662f', NAVY], NX = i => 201 + i * 33;
export const machine = {
  chalk: '#7a1f2a',
  line: ['M176 128 L196 66 L404 66 L424 128 L424 398 L176 398 L176 128 L424 128', oval(300, 512, 166, 52), oval(300, 512, 134, 32), 'M300 398 L300 506', ...[0, 1, 2, 3].map(i => `M${206 + i * 54} 62 L${211 + i * 54} 16 L${227 + i * 54} 16 L${232 + i * 54} 62`), 'M176 290 L424 290', 'M234 160 L234 264', 'M300 160 L300 264', 'M366 160 L366 264'],
  parts: [
    // cones of thread behind the head
    ...[0, 1, 2, 3].flatMap(i => { const x = 219 + i * 54, c = COL[[0, 1, 2, 4][i]]; return [{ f: `M${x - 13} 66 L${x - 8} 16 L${x + 8} 16 L${x + 13} 66Z`, c, a: 0, z: 0, p: 14, m: 40 }]; }),
    { f: 'M176 128 L424 128 L424 398 L176 398Z', c: CREAM, a: 90, z: 8, p: 20, m: 34 },
    { f: 'M176 128 L196 66 L404 66 L424 128Z', c: '#d9dcdd', a: 0, z: 12, p: 14, m: 34 },
    { s: 'M176 128 L196 66 L404 66 L424 128 L424 398 L176 398 L176 128 L424 128', w: 8, c: IRON, z: 28, h: 5 },
    // tension dials: two rows
    ...COL.flatMap((_, i) => [[300 + (NX(i) - 300) * .87, 84, 8], [NX(i), 110, 8]].flatMap(([x, y, r]) => [{ s: circle(x, y, r * .62), w: r * 1.15, c: STEEL, z: 34, h: 6 }, { s: circle(x, y, 1.6), w: 4, c: INK, z: 41, h: 2 }])),
    // slots with the take-up levers
    ...COL.map((_, i) => ({ s: `M${NX(i)} 156 L${NX(i)} 262`, w: 12, c: INK, z: 32, h: 4 })),
    ...COL.map((_, i) => ({ s: `M${NX(i)} ${i === 3 ? 200 : 172 + (i * 37) % 22} l0 16`, w: 15, c: STEEL, z: 36, h: 6, k: i === 3 ? 1 : 0 })),
    { s: 'M190 290 L410 290', w: 12, c: STEEL, z: 30, h: 6 },
    // threads
    ...COL.map((c, i) => ({ s: `M${NX(i)} 122 L${NX(i)} 408`, w: 3.4, c, z: 42, h: 2, g: 3.4 })),
    // needle case
    { s: 'M178 398 L422 398', w: 24, c: IRON, z: 34, h: 9 }, { s: 'M178 393 L422 393', w: 5, c: STEEL, z: 46, h: 2 },
    ...COL.map((_, i) => i === 3 ? null : { s: `M${NX(i)} 408 L${NX(i)} 444`, w: 7, c: STEEL, z: 26, h: 5 }).filter(Boolean),
    ...COL.map((_, i) => i === 3 ? null : { s: `M${NX(i) - 7} 446 L${NX(i) + 7} 446`, w: 6, c: IRON, z: 28, h: 3 }).filter(Boolean),
    // hoop and cloth: this part moves, as on the real machine
    { f: oval(300, 512, 148, 40), c: '#8d2430', a: 0, z: 0, p: 5, m: 34, k: 2 },
    { s: oval(300, 512, 160, 48), w: 17, c: CREAM, z: 8, h: 10, k: 2 }, { s: oval(300, 512, 148, 40), w: 4, c: IRON, z: 16, h: 2, k: 2 },
    { s: 'M136 512 L96 508', w: 22, c: STEEL, z: 6, h: 6, k: 2 }, { s: 'M464 512 L504 508', w: 22, c: STEEL, z: 6, h: 6, k: 2 },
    // the working needle
    { s: 'M300 404 L300 476', w: 8, c: STEEL, z: 52, h: 6, k: 1 }, { s: 'M300 476 L300 506', w: 3.4, c: WHITE, z: 54, h: 3, k: 1, g: 2.4 }, { s: oval(300, 500, 12, 4), w: 5, c: STEEL, z: 50, h: 3, k: 1 },
  ],
  // the piece it sews: a small wave of satin on the red cloth
  mark: { s: 'M236 516 C248 494 260 494 272 512 S298 534 308 512 S334 492 344 512 S362 526 368 510', w: 11, c: WHITE, z: 12, h: 6, g: 2.2, k: 2 },
};

/* ── Tailoring: shears cutting cloth ────────────────────────────────── */
const PIV = [262, 300];
export const shears = {
  pivot: PIV,
  chalk: '#221d1f', fit: .84,
  line: ['M246 286 C300 272 420 268 566 262 C500 292 400 306 330 312 L250 318', 'M246 314 C300 328 420 332 566 338 C500 308 400 294 330 288', oval(98, 392, 86, 63), oval(98, 392, 56, 36), oval(112, 226, 66, 53), oval(112, 226, 38, 27), 'M246 288 C216 304 196 328 176 350', 'M258 312 C230 326 206 350 186 376', 'M246 312 C216 296 196 274 172 256', 'M258 288 C232 274 206 252 178 232', circle(262, 300, 12)],
  parts: [
    // cloth, already cut as far as the blades reach
    { f: 'M356 300 C420 298 500 300 590 299 L590 170 C520 164 440 168 372 176 C364 214 358 258 356 300Z', c: '#8d2430', a: 24, z: 0, p: 8, m: 26, k: 3 },
    { f: 'M356 302 C420 304 500 302 590 303 L590 446 C520 452 440 448 366 438 C358 396 356 346 356 302Z', c: '#8d2430', a: -24, z: 0, p: 8, m: 26, k: 4 },
    { r: 'M368 192 C440 184 520 180 584 184', c: WHITE, z: 9, l: 13, k: 3 }, { r: 'M362 422 C440 432 520 436 584 430', c: WHITE, z: 9, l: 13, k: 4 },
    // blade and small handle
    { f: 'M236 288 C250 276 300 276 352 282 L560 302 C500 312 400 318 330 322 L252 318Z', c: STEEL, a: 96, z: 14, p: 16, m: 60, k: 2 },
    { s: 'M250 283 C300 276 400 288 556 302', w: 7, c: '#eef1f3', z: 32, h: 4, k: 2 },
    { s: 'M252 308 C214 296 190 268 160 250', w: 30, c: INK, z: 16, h: 16, k: 2 }, { s: oval(112, 226, 52, 40), w: 25, c: INK, z: 18, h: 15, k: 2 },
    // upper blade and large handle
    { f: 'M236 312 C250 324 300 324 352 318 L562 298 C500 290 400 284 330 280 L252 284Z', c: '#aeb5bc', a: 84, z: 36, p: 18, m: 60, k: 1 },
    { s: 'M250 317 C300 324 400 312 558 299', w: 8, c: '#f3f5f6', z: 56, h: 4, k: 1 }, { s: 'M330 281 C400 285 500 291 556 298', w: 3.6, c: IRON, z: 55, h: 2, k: 1 },
    { s: 'M254 292 C222 306 198 334 164 360', w: 32, c: INK, z: 38, h: 17, k: 1 }, { s: oval(98, 392, 72, 50), w: 27, c: INK, z: 38, h: 16, k: 1 },
    { s: circle(262, 300, 8), w: 14, c: GOLD, z: 60, h: 8 }, { s: 'M255 293 L269 307', w: 4, c: INK, z: 70, h: 2 },
  ],
};
