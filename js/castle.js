// Draw back to front. Only the panes still visible at the end will light up.
const drawCastle = ({
  columns, deckRow, castleLeft, paint, block, random, drawFir, drawBush,
  wall, slate, steel, glass, leaves, blossom,
}) => {
  const windows = [];
  const towerLights = [];
  const height = Math.min(438, deckRow - 8);
  const level = (fraction) => deckRow - Math.round(height * fraction);
  // Stagger the keep behind the right gate tower to keep its spire in view on phones.
  const tower = Math.min(castleLeft + 174, columns - 22);
  const gate = castleLeft + 54;

  // Staggered courses of cream limestone, turning rose in the shadow on the right.
  const facade = (x, top, width, base = deckRow) => {
    for (let y = top; y < base; y++) {
      const course = Math.floor((base - y) / 4);
      const joint = (base - y) % 4 === 1;
      for (let i = 0; i < width; i++) {
        const offset = i + (course % 2) * 4;
        const stone = random(x + Math.floor(offset / 8), course);
        const face = i < width * 0.64 ? 4 : i < width * 0.78 ? 3 : 1;
        const mortar = (joint && stone < 0.38) || (offset % 8 === 0 && stone < 0.22);
        const shade = mortar ? -1 : stone > 0.84 ? 1 : 0;
        paint(x + i, y, wall[i === 0 ? 5 : i === width - 1 ? 0 : face + shade]);
      }
    }
  };

  const cornice = (x, y, width) => {
    block(x - 2, y, width + 4, 1, wall[5]);
    block(x - 2, y + 1, width + 4, 1, wall[3]);
    block(x - 2, y + 2, width + 4, 2, wall[1]);
    for (let i = 1; i < width - 1; i += 6) {
      block(x + i, y + 3, 3, 4, wall[2]);
      block(x + i, y + 3, 2, 3, wall[4]);
      paint(x + i, y + 3, wall[5]);
    }
  };

  // The light animation skips the stone corners of each arched opening.
  const windowAt = (x, top, h, w = 10) => {
    for (let i = -2; i < h; i++) {
      const inset = Math.max(0, Math.floor(w / 2) - 1 - i);
      block(x + inset - 2, top + i, w + 4 - 2 * inset, 1, wall[2]);
      if (i >= -1) block(x + inset - 1, top + i, w + 2 - 2 * inset, 1, wall[0]);
      if (i >= 0) block(x + inset, top + i, w - 2 * inset, 1, glass);
    }
    block(x - 2, top + h, w + 4, 1, wall[5]);
    block(x - 1, top + h + 1, w + 3, 1, wall[2]);
    windows.push([x, top, w, h]);
  };

  // Slate shingles follow the planes of the spire. The left edge catches the sunset.
  const roof = (x, bottom, half, h, ridge = 0) => {
    const peak = bottom - h;
    for (let i = 0; i < h; i++) {
      const edge = ridge + Math.round((half - ridge) * ((i + 1) / h) ** 1.45);
      const row = Math.floor(i / 5);
      for (let dx = -edge; dx <= edge; dx++) {
        const face = dx < -edge * 0.6 ? 3 : dx < edge * 0.25 ? 2 : 1;
        const tile = random(x + Math.floor((dx + (row % 2) * 3) / 6), row);
        const tone = i % 5 === 4 ? -1 : i % 5 === 0 && tile > 0.52 ? 1 : 0;
        paint(x + dx, peak + i, dx === edge ? slate[0] : dx === -edge ? slate[4] : slate[face + tone]);
      }
    }
    block(x - half, bottom - 2, half * 2 + 1, 2, slate[0]);
    if (ridge) {
      block(x - ridge, peak, ridge * 2, 1, slate[4]);
      return;
    }
    block(x, peak - 12, 1, 14, slate[0]);
    block(x - 1, peak - 7, 3, 5, steel.g);
    block(x - 2, peak - 6, 5, 3, steel.G);
    block(x - 1, peak - 6, 2, 2, steel.Y);
  };
  const turret = (x, top, half, h) => {
    facade(x - half, top, 2 * half + 2);
    cornice(x - half, top, 2 * half + 2);
    roof(x, top, half + 4, h);
    for (let y = top + 16; y < deckRow - 24; y += 42) windowAt(x - 4, y, 16, 6);
  };

  // The gallery continues offscreen on a narrow display.
  const span = Math.min(204, Math.max(144, columns - tower - 32));
  const end = tower + span;
  const gallery = level(0.34);
  turret(end - 18, level(0.54), 18, Math.round(height * 0.22));
  facade(tower, gallery, end - tower);
  roof(tower + span / 2, gallery, span / 2 + 2, Math.round(height * 0.16), span / 2 - 30);
  cornice(tower, gallery, end - tower);
  for (let x = tower + 50; x < end - 24; x += 24) {
    if (height >= 260 && (x - tower - 50) % 48 === 0) {
      const top = gallery - 26;
      facade(x - 2, top, 14, top + 18);
      roof(x + 5, top, 10, 12, 1);
      windowAt(x + 2, top + 4, 11, 6);
    }
    windowAt(x, gallery + 16, 22);
    if (deckRow - gallery > 88) windowAt(x, gallery + 58, 24);
  }
  turret(end, level(0.29), 24, Math.round(height * 0.16));
  if (tower - gate >= 92) turret(tower - 54, level(0.54), 15, Math.round(height * 0.21));

  // The keep.
  const peak = deckRow - height + 16;
  const roofHeight = Math.round(height * 0.21);
  const eaves = peak + roofHeight;
  facade(tower - 36, eaves, 74);
  roof(tower, eaves, 44, roofHeight);

  // Paired lancets under a diamond. Record the light from sill to apex.
  cornice(tower - 36, eaves, 74);
  const sill = eaves + 66;
  const surround = [wall[0], wall[3], wall[5], wall[2]];
  for (let y = sill - 1; y >= eaves + 14; y--) {
    const row = y - eaves - 14;
    const half = Math.min(row, 18);
    for (let dx = -half - surround.length; dx <= half + surround.length; dx++) {
      const d = Math.abs(dx);
      const rim = d - half;
      const diamond = d + Math.abs(row - 9) <= 5;
      const arch = d > 2 && Math.abs(d - 10) <= row - 12;
      if (rim > 0) {
        paint(tower + dx, y, surround[rim - 1]);
      } else if (diamond || arch) {
        paint(tower + dx, y, glass);
        const light = diamond || d === 4 ? 0xffed94 : rim === 0 || d === 3 ? 0xffad51 : 0xffcc60;
        towerLights.push([tower + dx, y, light]);
      } else {
        paint(tower + dx, y, wall[d === 2 && row >= 18 ? 1 : dx <= 0 ? 3 : 2]);
      }
    }
  }
  cornice(tower - 36, sill, 74);
  for (let y = sill + 16; y < deckRow - 28; y += 46) {
    for (const offset of [-24, -6, 12]) windowAt(tower + offset, y, 22);
    if (y === sill + 16 && y + 38 < deckRow) cornice(tower - 36, y + 30, 74);
  }

  // Gatehouse with two forked standards and a recessed portcullis.
  const parapet = deckRow - Math.max(116, Math.round(height * 0.33));
  const turretHeight = Math.min(45, Math.round(height * 0.12));
  const gateTop = parapet - 14 - turretHeight - 12;
  facade(gate - 44, parapet, 90);
  cornice(gate - 44, parapet, 90);
  for (let x = gate - 42; x <= gate + 42; x += 14) {
    facade(x - 3, parapet - 9, 8, parapet);
    block(x - 4, parapet - 10, 10, 1, wall[5]);
  }
  const eighthNote = [
    ".....YY.....",
    ".....YYY....",
    ".....YYYY...",
    ".....YYYYY..",
    ".....YYGYYY.",
    ".....YY.GYYY",
    ".....YY..GYY",
    ".....YY...YY",
    ".....YY...YY",
    ".....YY..YG.",
    ".....YY..G..",
    ".....YY.....",
    ".....YY.....",
    ".....YY.....",
    "...YYYY.....",
    ".YYYYYY.....",
    "YYYYYYY.....",
    "YYYYYYG.....",
    "YYYYGG......",
    ".GGG........",
  ];
  for (const x of [gate - 42, gate + 42]) {
    const top = parapet - 14;
    facade(x - 12, top, 26);
    cornice(x - 12, top, 26);
    roof(x, top, 18, turretHeight);
    windowAt(x - 4, top + 14, 14, 8);
    block(x - 11, top + 38, 23, 1, wall[0]);
    block(x - 11, top + 37, 23, 1, steel.g);
    for (const end of [x - 11, x + 11]) block(end, top + 36, 1, 3, steel.G);
    for (let i = -8; i <= 8; i++) {
      const d = Math.abs(i);
      block(x + i, top + 39, 1, 36 + d, d === 8 ? steel.b : i === -7 ? steel.C : steel.B);
      paint(x + i, top + 74 + d, steel.G);
    }
    eighthNote.forEach((row, dy) => [...row].forEach((pixel, dx) => {
      if (pixel !== ".") paint(x - 5 + dx, top + 46 + dy, steel[pixel]);
    }));
  }
  const archWidth = (y) => {
    const rise = Math.max(0, deckRow - 66 - y);
    return Math.round(28 * (1 - (rise / 38) ** 1.6));
  };
  for (let y = deckRow - 104; y < deckRow; y++) {
    const half = archWidth(y);
    for (let dx = -half - 4; dx <= half + 4; dx++) {
      const rim = Math.abs(dx) - half;
      if (rim < -1) continue;
      const arch = rim === 4 ? 2 : rim > 1 ? 5 : rim === 1 ? 3 : 0;
      paint(gate + dx, y, rim >= 0 ? wall[arch] : slate[1]);
    }
  }
  block(gate - 3, deckRow - 106, 7, 2, wall[5]);
  block(gate - 2, deckRow - 104, 5, 3, wall[3]);

  // The ironwork slides behind the arch. Repaint the gaps as the rails move past.
  const drawPortcullis = (drop, pixel = paint) => {
    const bottom = deckRow - 1 - Math.round(88 * (1 - drop));
    for (let y = deckRow - 104; y < deckRow; y++) {
      const half = archWidth(y) - 2;
      const h = bottom - y;
      const rail = h % 10;
      for (let dx = -half; dx <= half; dx++) {
        const bar = dx - Math.round(dx / 8) * 8;
        let color = 0x281838;
        if (rail === 5 || rail === 6) color = bar === 0 ? steel.G : rail === 6 ? wall[1] : slate[2];
        else if (h >= 0 && (bar === 0 || (h > 2 && Math.abs(bar) === 1))) {
          color = bar === -1 ? wall[1] : bar === 0 ? slate[2] : slate[1];
        }
        pixel(gate + dx, y, color);
      }
    }
  };
  drawPortcullis(0);

  for (let x = columns - 10; x > tower + 38; x -= 14 + Math.floor(random(x, 10) * 18)) {
    drawFir(x, deckRow, 26 + Math.floor(random(x, 5) * 36));
  }
  for (let x = gate + 65; x < columns; x += 12 + Math.floor(random(x, 14) * 14)) {
    const flowers = random(x, 11) > 0.7;
    drawBush(x, deckRow + 4, (flowers ? 8 : 12) + random(x, 3) * 10, flowers ? blossom : leaves);
  }
  return { windows, towerLights, gateTop, gateCenter: gate, drawPortcullis };
};
