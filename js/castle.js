// Draw back to front. Only the panes still visible at the end will light up.
const drawCastle = ({
  columns, deckRow, extraSky, castleLeft, paint, block, random, drawFir, drawBush,
  wall, slate, steel, glass, leaves, blossom,
}) => {
  const windows = [];
  const towerLights = [];
  const height = Math.min(292, deckRow - extraSky - 8);
  const level = (fraction) => deckRow - Math.round(height * fraction);
  const tower = castleLeft + 116;
  const gate = castleLeft + 36;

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
  const windowAt = (x, top, h, w = 6) => {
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
    for (let y = top + 12; y < deckRow - 18; y += 30) windowAt(x - 4, y, 10, 4);
  };

  // The gallery continues offscreen on a narrow display.
  const end = tower + 136;
  const gallery = level(0.34);
  turret(end - 12, level(0.54), 12, Math.round(height * 0.22));
  facade(tower, gallery, end - tower);
  roof(tower + 68, gallery, 70, Math.round(height * 0.16), 44);
  cornice(tower, gallery, end - tower);
  for (let x = tower + 34; x < end - 20; x += 16) {
    if (height >= 180 && (x - tower - 34) % 32 === 0) {
      const top = gallery - 18;
      facade(x - 2, top, 10, top + 12);
      roof(x + 3, top, 7, 8, 1);
      windowAt(x + 1, top + 3, 7, 4);
    }
    windowAt(x, gallery + 12, 14);
    if (deckRow - gallery > 66) windowAt(x, gallery + 42, 16);
  }
  turret(end, level(0.29), 16, Math.round(height * 0.16));
  if (height > 164) turret(tower - 36, level(0.54), 10, Math.round(height * 0.21));

  // The keep and its blue pennant.
  const peak = deckRow - height + 16;
  const roofHeight = Math.round(height * 0.21);
  const eaves = peak + roofHeight;
  facade(tower - 24, eaves, 50);
  roof(tower, eaves, 30, roofHeight);
  for (let i = 0; i < 32; i++) {
    const x = tower + 1 + i;
    const y = peak - 14 + Math.round(Math.sin(i * 0.2) * 2);
    const length = 10 - Math.max(0, Math.round((i - 19) / 2));
    block(x, y, 1, length, i > 8 && i < 13 ? steel.b : steel.B);
    block(x, y, 1, i > 18 ? 2 : 1, steel.C);
    paint(x, y + length - 1, steel.b);
    const radius = 2 - Math.abs(i - 5);
    if (radius >= 0) block(x, peak - 8 - radius, 1, radius * 2 + 1, steel.Y);
  }

  // Paired lancets under a diamond. Record the light from sill to apex.
  cornice(tower - 24, eaves, 50);
  const sill = eaves + (height < 156 ? 34 : 46);
  const surround = [wall[0], wall[3], wall[5], wall[2]];
  for (let y = sill - 1; y >= eaves + 10; y--) {
    const row = y - eaves - 10;
    const half = Math.min(row, 12);
    for (let dx = -half - surround.length; dx <= half + surround.length; dx++) {
      const d = Math.abs(dx);
      const rim = d - half;
      const diamond = d + Math.abs(row - 6) <= 3;
      const arch = d > 1 && Math.abs(d - 7) <= row - 8;
      if (rim > 0) {
        paint(tower + dx, y, surround[rim - 1]);
      } else if (diamond || arch) {
        paint(tower + dx, y, glass);
        const light = diamond || d === 3 ? 0xffed94 : rim === 0 || d === 2 ? 0xffad51 : 0xffcc60;
        towerLights.push([tower + dx, y, light]);
      } else {
        paint(tower + dx, y, wall[d === 1 && row >= 12 ? 1 : dx <= 0 ? 3 : 2]);
      }
    }
  }
  cornice(tower - 24, sill, 50);
  for (let y = sill + 12; y < deckRow - 18; y += 32) {
    for (const offset of [-16, -4, 8]) windowAt(tower + offset, y, 14);
    if (y === sill + 12 && y + 26 < deckRow) cornice(tower - 24, y + 20, 50);
  }

  // Gatehouse with two forked standards and a recessed portcullis.
  const parapet = deckRow - Math.max(76, Math.round(height * 0.33));
  const turretHeight = Math.min(30, Math.round(height * 0.12));
  const gateTop = parapet - 10 - turretHeight - 12;
  facade(gate - 30, parapet, 62);
  cornice(gate - 30, parapet, 62);
  for (let x = gate - 30; x <= gate + 30; x += 10) {
    facade(x - 2, parapet - 6, 6, parapet);
    block(x - 3, parapet - 7, 8, 1, wall[5]);
  }
  for (const x of [gate - 28, gate + 28]) {
    const top = parapet - 10;
    facade(x - 8, top, 18);
    cornice(x - 8, top, 18);
    roof(x, top, 12, turretHeight);
    windowAt(x - 2, top + 12, 8, 4);
    block(x - 7, top + 27, 15, 1, wall[0]);
    block(x - 7, top + 26, 15, 1, steel.g);
    for (const end of [x - 7, x + 7]) block(end, top + 25, 1, 3, steel.G);
    for (let i = -5; i <= 5; i++) {
      const d = Math.abs(i);
      block(x + i, top + 28, 1, 23 + d, d === 5 ? steel.b : i === -4 ? steel.C : steel.B);
      paint(x + i, top + 50 + d, steel.G);
      if (d < 5) {
        block(x + i, top + 35 + d, 1, 2, steel.Y);
        block(x + i, top + 44 - d, 1, 2, steel.G);
      }
    }
  }
  const archWidth = (y) => {
    const rise = Math.max(0, deckRow - 40 - y);
    return Math.round(18 * (1 - (rise / 26) ** 1.6));
  };
  for (let y = deckRow - 66; y < deckRow; y++) {
    const half = archWidth(y);
    for (let dx = -half - 4; dx <= half + 4; dx++) {
      const rim = Math.abs(dx) - half;
      if (rim < -1) continue;
      const arch = rim === 4 ? 2 : rim > 1 ? 5 : rim === 1 ? 3 : 0;
      paint(gate + dx, y, rim >= 0 ? wall[arch] : slate[1]);
    }
  }
  block(gate - 2, deckRow - 68, 5, 2, wall[5]);
  block(gate - 1, deckRow - 66, 3, 2, wall[3]);

  // The ironwork slides behind the arch. Repaint the gaps as the rails move past.
  const drawPortcullis = (drop, pixel = paint) => {
    const bottom = deckRow - 1 - Math.round(44 * (1 - drop));
    for (let y = deckRow - 66; y < deckRow; y++) {
      const half = archWidth(y) - 2;
      const h = bottom - y;
      const rail = h % 10;
      for (let dx = -half; dx <= half; dx++) {
        const bar = dx - Math.round(dx / 6) * 6;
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

  for (let x = columns - 10; x > tower + 26; x -= 14 + Math.floor(random(x, 10) * 18)) {
    drawFir(x, deckRow, 26 + Math.floor(random(x, 5) * 36));
  }
  for (let x = gate + 48; x < columns; x += 12 + Math.floor(random(x, 14) * 14)) {
    const flowers = random(x, 11) > 0.7;
    drawBush(x, deckRow + 4, (flowers ? 8 : 12) + random(x, 3) * 10, flowers ? blossom : leaves);
  }
  return { windows, towerLights, gateTop, drawPortcullis };
};
