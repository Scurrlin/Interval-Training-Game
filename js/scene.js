// The pixel-art landscape: a knight, a lake and a castle, all drawn in code.
// Each answered interval builds the next arch. Its height follows the change in pitch.
const scene = (() => {
  // ---------- Knight ----------

  // A winged helm and a cobalt mantle. The visor faces the light on the right.
  const knightTop = [
    ".....KKKKKKKK...............",
    "...KKCCCCCCBBKK.............",
    "..KCCCHHCCBBBBBK............",
    ".KBBCKKKKBbbBBBgK...........",
    "KBbKK.....KKKggYGKKK........",
    "KKK......KKMLHYYYYLLKK......",
    "........KDMMLHHHHLgLHLK.....",
    ".......KKDDMLLHHLLgLHHK.....",
    "......KYGKDDMLLLLLgLLLLK....",
    ".......KYYGKDMMLLLGggggGK...",
    "........KYYYGKKggYYGGGKKKK..",
    "........KMGYgGKVVVVVVVCCK...",
    "........KDMgGDKVVVVVVVKK....",
    ".........KDDMMDKKKMLHLHK....",
    ".........KDDMMLLHLKMLKLK....",
    "..........KDDMMLLLKMLKMK....",
    "..........KbKKDDMMLLMMK.....",
    "........KKBCCCBBBBKKKK......",
    ".......KBCCHCCBBBBBBbgK.....",
    ".......KbKKKKKBbbbbbGYGK....",
    ".......KKMLHHHKLHHLLLgKDK...",
    "......KDMMLLLLgKLLLMMKLMK...",
    "......KggGYYYgKKMMLLDKDDK...",
    ".......KDDMMKDMKDDDMK.MLK...",
    ".......KMLLLKgggGYYgK.KMMK..",
    ".......KDDMMKBBbgGgbKKKDDK..",
    "........KKKKbBCBbKBBbK.KK...",
    "..........KggggggKgggK......",
  ];
  // M/L and m/l swap the light on the legs as they trade places.
  const standing = [
    "..........KDMLLK.KmmK.......",
    "..........KDMMLK.KmlmK......",
    ".........KKLHLMK.KmllK......",
    ".........KDMMLK..KDDmK......",
    ".........KDMLK...KDmlK......",
    ".........KDMLK...KDmlK......",
    ".........KDMLLK..KDmmlKK....",
    ".........KMMMMLK.KDmmmmlK...",
    ".........KKKKKKK.KKKKKKKK...",
  ];
  const striding = [
    "..........KDmmK..KMLK.......",
    ".........KDmmK...KLLMK......",
    "........KmllK....KMLHLK.....",
    ".......KDmmK......KDMK......",
    "......KDmlK.......KDMLK.....",
    "......KmmK.........KMLK.....",
    ".....KDmlK.........KMLLKK...",
    ".....KmmmlK........KMMMLLK..",
    ".....KKKKKK........KKKKKKK..",
  ];
  const passing = [
    "...........KMLK.KmlmK.......",
    "...........KMLK.KmllK.......",
    "...........KLHLKKDmmK.......",
    "...........KMMK.KmmK........",
    "...........KMLKKmmK.........",
    "...........KMLKKmmlK........",
    "...........KMLLKKKKK........",
    "...........KMMMLK...........",
    "...........KKKKKK...........",
  ];
  const swapLegs = (rows) => rows.map((row) => row.replace(/[MLml]/g, (c) => (c < "a" ? c.toLowerCase() : c.toUpperCase())));
  const walkCycle = [striding, passing, swapLegs(striding), swapLegs(passing)];
  const steel = {
    K: 0x251939, D: 0x4e457c, M: 0x908bc2, L: 0xd6d8fb, H: 0xfff6e9, V: 0x150f32,
    m: 0x655c96, l: 0xaaa5d4, b: 0x233590, B: 0x235ded, C: 0x62c9ff,
    g: 0xa75954, G: 0xffb954, Y: 0xffed9a,
  };
  const knightWidth = knightTop[0].length;
  const knightHeight = knightTop.length + standing.length;
  const capeRoom = 6;

  const flagMap = ["wGGGG..", "wGGGGGG", "wGGGGGg", "wGGGgg.", "wgg....", "w......", "w......", "w......", "w......", "w......", "w......"];
  const brokenMap = ["w..", "ww.", ".w.", "w..", "wrr", "wr.", "w.."];
  const markColors = { w: 0x492a4c, G: 0xffd861, g: 0xe48049, r: 0xd6425a };

  // ---------- Palettes, dark to light ----------

  const sky = [0x524a98, 0x8c75c3, 0xd897cd, 0xffb6b9, 0xffd599, 0xffe1b2];
  const cloud = [0x67488c, 0x805ba2, 0x9b73bc, 0xd68bc4, 0xffb6bf];
  const forest = [0x302858, 0x434181, 0x4e7394, 0x65aaa6];
  const leaves = [0x302653, 0x3d4278, 0x447a91, 0x62b5ad, 0xb2e2ae];
  const blossom = [0x552f6d, 0x904578, 0xc96093, 0xfa8fa9, 0xffcfbb];
  const cliff = [0x2c234a, 0x48376a, 0x705982, 0x9e799b, 0xe6adad];
  const stone = [0x593e67, 0x8c6286, 0xb98396, 0xe9b2a6, 0xffe1be];
  const wall = [0x754372, 0xab668a, 0xd38499, 0xf4afa6, 0xffd2b4, 0xffebca];
  const slate = [0x2e204f, 0x472d6f, 0x624288, 0x9262a2, 0xdd8dab];
  const deepWater = [0x734f9a, 0x211d50];
  const foam = 0xffc9db;
  const glass = 0x402253;
  const candle = 0xffeb84;

  // ---------- State ----------

  const steps = 10;
  const noteTimes = [0, 1.5, 6, 7.5]; // Seconds into every recording: two notes, played twice.
  const rippleSeconds = 2;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const holder = document.getElementById("scene");
  const shore = document.getElementById("shore");
  const layers = Object.fromEntries([...holder.children].map((canvas) => [canvas.id, canvas.getContext("2d")]));

  let cell; // One art pixel, in CSS pixels. Always a whole number of device pixels.
  let columns, rows;
  let waterRow, startRow, gateRow, castleLeft, stops, spacing;
  let windows = [];
  let glints = [];

  let road = []; // Semitones up or down for each step
  let marks = []; // Whether each answered step was right
  let built = 0; // Arches finished
  let building; // The arch, or the castle lights, being drawn now
  let place = 0; // Where the knight stands: 0 to 10 are the stops, 11 is the castle gate
  let walk;
  let arrived = false;
  let bannerLines;
  let playStart = 0;
  let frameId = 0;
  let idleId = 0;

  // ---------- Pixels ----------

  // The same spot always gets the same random number, so redrawing never changes the picture.
  const random = (x, y) => {
    let n = Math.imul(x + 101, 374761393) + Math.imul(y + 57, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const smooth = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  const noise = (x, y) => {
    const left = Math.floor(x);
    const top = Math.floor(y);
    const u = smooth(x - left);
    const v = smooth(y - top);
    return lerp(lerp(random(left, top), random(left + 1, top), u), lerp(random(left, top + 1), random(left + 1, top + 1), u), v);
  };
  const clouds = (x, y) => noise(x, y) * 0.5 + noise(x * 2 + 9, y * 2) * 0.28 + noise(x * 4, y * 4 + 5) * 0.15 + noise(x * 8, y * 8) * 0.07;

  // Picks a color from a palette, dithering between neighbors the way hand-made pixel art does.
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (palette, value, x, y, spread = 0.7) => {
    const threshold = (bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * spread;
    return palette[clamp(Math.floor(value * palette.length + threshold), 0, palette.length - 1)];
  };

  const mix = (a, b, t) => {
    const channel = (shift) => Math.round(lerp((a >> shift) & 255, (b >> shift) & 255, t)) << shift;
    return channel(16) | channel(8) | channel(0);
  };
  const css = (color) => `#${color.toString(16).padStart(6, "0")}`;

  // Water shows whatever is above it, upside down, shifted by ripples and darker with depth.
  const underwater = (color, depth) => {
    const deep = mix(deepWater[0], deepWater[1], clamp(depth / 96, 0, 1));
    return mix(color, deep, Math.min(1, 0.32 + depth * 0.006));
  };
  const ripple = (depth) => Math.round(Math.sin(depth * 1.3) * (0.6 + depth * 0.02) + Math.sin(depth * 0.37) * 0.8);

  // ---------- Background ----------

  let art; // The finished background, one number per pixel
  const paint = (x, y, color) => {
    if (x >= 0 && x < columns && y >= 0 && y < rows) art[y * columns + x] = color;
  };
  const block = (left, top, width, height, color) => {
    for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) paint(x, y, color);
  };

  const masonry = (x, y, palette = stone) => {
    const row = Math.floor(y / 4);
    const shifted = x + (row % 2) * 4;
    if (y % 4 === 3 || shifted % 8 === 7) return palette[1];
    const tone = random(Math.floor(shifted / 8), row);
    return palette[y % 4 === 0 && tone > 0.4 ? 4 : tone > 0.3 ? 3 : 2];
  };

  let sunX, sunY, sunRadius;

  const drawSky = () => {
    sunX = Math.round(castleLeft * 0.61);
    sunY = Math.round(waterRow * 0.64);
    sunRadius = Math.round(Math.min(waterRow * 0.125, columns * 0.078, 30));
    for (let y = 0; y < waterRow; y++) {
      const band = Math.floor(y * 32 / waterRow) / 6.5;
      const tone = mix(sky[Math.floor(band)], sky[Math.ceil(band)], band % 1);
      for (let x = 0; x < columns; x++) {
        const dx = (x - sunX) / sunRadius;
        const dy = (y - sunY) / sunRadius;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= 1) {
          paint(x, y, mix(0xfff9d5, 0xffebaf, Math.max(0, dy)));
          continue;
        }
        const glow = Math.max(0, 1 - distance / 3.5);
        let color = mix(tone, 0xffdbad, Math.round(glow ** 2 * 10) / 10);
        // Long, tapering bands of high cloud around the sun.
        const arc = y + Math.abs(x - sunX) ** 1.3 * 0.024;
        const ribbon = noise(x * 0.017 + 8, arc * 0.14) + noise(x * 0.037, arc * 0.5) * 0.16;
        if (ribbon > 0.82) {
          color = mix(color, y < sunY * 0.65 ? 0xef99cb : 0xffadac, ribbon > 0.93 ? 0.72 : 0.42);
        }
        paint(x, y, color);
      }
    }
  };

  // Each row of clouds has a different skyline. Span the gaps between domes
  // with smaller puffs and turn the pink edges toward the sun.
  const drawCloudBank = (side, span, start, seed) => {
    const edge = side === 1 ? 0 : columns - 1;
    const billows = [[0, 0.1, 0.19], [0.2, 0, 0.18], [0.42, 0.15, 0.13],
      [0.56, 0.28, 0.1], [0.68, 0.31, 0.13], [0.82, 0.48, 0.09], [0.91, 0.53, 0.07]];
    for (let row = 0; row < 3; row++) {
      const puffs = [];
      for (const [u, drop, size] of billows) {
        const radius = Math.min(span * size, waterRow * size * 0.91);
        const x = edge + side * span * (u - row * 0.045);
        const y = waterRow * (start + drop * 0.62 + row * 0.136 + random(x, seed + row) * 0.048);
        puffs.push([x, y + radius, radius]);
        for (let i = 0; i < 5; i++) {
          const dx = (i - 2) * 0.55;
          const small = radius * (0.34 + random(i + x, row) * 0.38);
          puffs.push([x + dx * radius, y + radius * (0.61 + dx * dx * 0.55), small]);
        }
      }
      // The bright lip is only a few pixels wide. The interior has a broad, cool shadow.
      for (const [inset, shade] of [[0, 4], [0.13, 3], [0.48, 2]]) {
        for (const [x, y, radius] of puffs) {
          const cx = x - side * radius * inset * 0.8;
          const cy = y + radius * inset * 0.7;
          for (let px = Math.ceil(cx - radius); px <= cx + radius; px++) {
            const dy = Math.sqrt(Math.max(0, radius ** 2 - (px - cx) ** 2));
            const top = Math.round(cy - dy);
            const bottom = Math.round(cy + dy);
            for (let py = top; py < bottom; py++) paint(px, py, cloud[shade - row]);
          }
        }
      }
    }
  };

  const drawFir = (x, base, height, tone) => {
    for (let i = 0; i < height; i++) {
      const half = Math.floor((i / height) * height * 0.24 + (i % 4) * 0.45);
      for (let dx = -half; dx <= half; dx++) {
        const light = tone + (dx < 0 ? 0.22 : -0.1) + (i % 4 === 3 ? -0.2 : 0) + random(x + dx, base - i) * 0.14;
        paint(x + dx, base - height + i, pick(forest, light, x + dx, i, 0.3));
      }
    }
  };

  const drawBush = (x, base, size, palette = leaves) => {
    const puffs = Array.from({ length: 6 }, (_, i) => ({
      x: x + (random(x, i) - 0.5) * size * 1.3,
      y: base - size * 0.35 - random(i, x) * size * 0.8,
      radius: size * (0.3 + random(x + i, base) * 0.22),
    })).sort((a, b) => a.y - b.y);
    for (const puff of puffs) {
      for (let py = Math.floor(puff.y - puff.radius); py <= Math.min(base, puff.y + puff.radius); py++) {
        for (let px = Math.floor(puff.x - puff.radius); px <= puff.x + puff.radius; px++) {
          const dx = (px - puff.x) / puff.radius;
          const dy = (py - puff.y) / puff.radius;
          const edge = dx * dx + dy * dy + random(px, py) * 0.35;
          if (edge < 1.1) paint(px, py, pick(palette, 0.52 - dx * 0.22 - dy * 0.36 + (random(py, px) - 0.5) * 0.3, px, py, 0.4));
        }
      }
    }
  };

  const drawLand = () => {
    // Three receding ridgelines meet in a gap under the setting sun.
    const ridges = [
      [0xbe77a9, 0xe69ab4, 0.37],
      [0x885b9d, 0xad79b1, 0.24],
      [0x4b3d80, 0x755392, 0.13],
    ];
    const treeline = [];
    ridges.forEach(([dark, light, height], i) => {
      for (let x = 0; x < columns; x++) {
        const side = Math.min(1, Math.abs(x - sunX) / (castleLeft * 0.5));
        const ridge = 0.36 + side * 0.62 + (clouds(x * 0.022, i + 6) - 0.5) * 0.92;
        const top = Math.round(waterRow - 2 - height * waterRow * ridge);
        if (i === ridges.length - 1) treeline[x] = top;
        for (let y = top; y < waterRow; y++) {
          const face = noise((x + Math.sign(sunX - x) * (y - top) * 0.54) * 0.09, i + 12);
          const haze = (y - top) / (waterRow - top);
          paint(x, y, mix(dark, light, face > 0.65 ? 0.77 : Math.round(haze * 4) / 6));
        }
      }
    });
    for (let x = 0; x < columns; x += 3) {
      const top = treeline[x];
      const height = Math.floor(4 + random(x, 4) * 9);
      for (let j = 0; j < height; j++) {
        const half = Math.floor(j * 0.32 + (j % 3) * 0.24);
        block(x - half, top - height + j + 1, 2 * half + 1, 1, ridges[2][0]);
      }
    }

    // Lanterns along the distant shore and swallows over the valley.
    for (let x = 0; x < columns; x += 3) {
      const y = waterRow - 1 - Math.floor(random(x, 7) * 3);
      if (noise(x / 16, 5) > 0.62) block(x, y, random(x, 3) > 0.8 ? 2 : 1, 1, 0xffc38d);
    }
    for (const [dx, dy] of [[-1.65, -0.4], [-1.25, -0.17], [-1.05, -0.62], [1.6, 0.28], [1.9, 0.07]]) {
      const x = sunX + Math.round(sunRadius * dx);
      const y = sunY + Math.round(sunRadius * dy);
      block(x - 2, y - 1, 2, 1, slate[1]);
      block(x + 1, y - 1, 2, 1, slate[1]);
      paint(x, y, slate[1]);
    }
  };

  const drawCrag = () => {
    for (let x = castleLeft - 7; x < columns; x++) {
      const top = x < castleLeft ? gateRow + (castleLeft - x) * 3 : gateRow;
      for (let y = Math.round(top); y < waterRow; y++) {
        const ledge = clouds(x * 0.09 + y * 0.05, y * 0.24) * 1.25 - 0.12;
        const crack = noise(x * 0.35 + y * 0.12, y * 0.09) < 0.2 ? -0.25 : 0;
        paint(x, y, pick(cliff, ledge + crack - ((y - gateRow) / (waterRow - gateRow)) * 0.12, x, y, 0.5));
      }
    }
    for (let x = castleLeft + 4; x < columns; x += 9) {
      if (random(x, 5) < 0.75) drawBush(x + Math.floor(random(x, 6) * 6), waterRow - Math.floor(random(x, 8) * 5), 6 + random(x, 7) * 6);
    }
  };

  const drawCastle = () => {
    windows = [];
    const width = columns - castleLeft;
    const height = Math.min(146, gateRow - 4);
    const level = (fraction) => gateRow - Math.round(height * fraction);
    const clock = castleLeft + Math.min(58, width - 19);
    const gate = castleLeft + 18;

    // Sunlit limestone, lavender mortar and a shadow on the return of each wall.
    const facade = (x, top, w, base = gateRow) => {
      for (let y = top; y < base; y++) {
        for (let i = 0; i < w; i++) {
          const brick = random(Math.floor((x + i + (y % 2) * 2) / 4), y);
          const face = i < w * 0.65 ? 4 : i < w * 0.78 ? 3 : 1;
          const texture = brick < 0.12 ? -1 : brick > 0.8 || i === 0 ? 1 : 0;
          paint(x + i, y, wall[face + texture]);
        }
      }
    };
    const cornice = (x, y, w) => {
      block(x - 1, y, w + 2, 1, wall[5]);
      block(x - 1, y + 1, w + 2, 1, wall[1]);
      for (let i = 0; i < w; i += 3) block(x + i, y + 2, 1, 2, wall[2]);
    };
    const windowAt = (x, top, h = 5, w = 3) => {
      block(x - 1, top, w + 2, h + 1, wall[2]);
      block(x, top - 1, w, h + 1, wall[0]);
      block(x, top, w, h, glass);
      block(x - 1, top + h, w + 2, 1, wall[5]);
      windows.push([x, top, w, h]);
    };
    const roof = (x, bottom, half, h, ridge = 0) => {
      for (let i = 0; i < h; i++) {
        const edge = ridge + Math.round((half - ridge) * ((i + 1) / h) ** 1.45);
        for (let dx = -edge; dx <= edge; dx++) {
          const side = dx < -edge * 0.6 ? 3 : dx < edge * 0.25 ? 2 : 1;
          const tile = i % 3 === 2 ? -1 : random(x + dx, i) > 0.91 ? 1 : 0;
          paint(x + dx, bottom - h + i, dx === -edge ? slate[4] : slate[side + tile]);
        }
      }
      block(x - half, bottom - 1, half * 2 + 1, 1, slate[0]);
      if (!ridge) {
        block(x, bottom - h - 6, 1, 7, slate[0]);
        block(x - 1, bottom - h - 3, 3, 2, steel.G);
        paint(x, bottom - h - 3, steel.Y);
      }
    };
    const turret = (x, top, half, h) => {
      facade(x - half, top, 2 * half + 1);
      cornice(x - half, top, 2 * half + 1);
      roof(x, top, half + 2, h);
      for (let y = top + 6; y < gateRow - 9; y += 15) windowAt(x - 2, y, 5, 2);
    };

    // The long gallery and its two stair towers give way to the belfry on phones.
    if (width >= 97) {
      const end = columns - 16;
      const eaves = level(0.34);
      turret(end - 6, level(0.54), 6, Math.round(height * 0.22));
      facade(clock, eaves, end - clock);
      roof(Math.floor((clock + end) / 2), eaves, Math.floor((end - clock) / 2) + 1, Math.round(height * 0.16), Math.floor((end - clock) / 3));
      cornice(clock, eaves, end - clock);
      for (let x = clock + 17; x < end - 7; x += 8) {
        windowAt(x, eaves + 6, 7);
        if (gateRow - eaves > 33) windowAt(x, eaves + 21, 8);
      }
      turret(end, level(0.29), 8, Math.round(height * 0.16));
    }
    if (height > 82) turret(clock - 18, level(0.54), 5, Math.round(height * 0.21));

    // Clock tower. The bell hangs free between the piers above the clock face.
    const peak = gateRow - height + 8;
    const roofHeight = Math.round(height * 0.21);
    const eaves = peak + roofHeight;
    const hasBell = height >= 78;
    const balcony = eaves + (hasBell ? 16 : 2);
    const dialY = balcony + 12;
    facade(clock - 12, eaves, 25);
    roof(clock, eaves, 15, roofHeight);
    for (let i = 0; i < 16; i++) {
      const y = peak - 7 + Math.round(Math.sin(i * 0.4));
      const length = i < 10 ? 5 : 5 - Math.round((i - 10) / 2);
      block(clock + i + 1, y, 1, length, steel.B);
      paint(clock + i + 1, y, steel.C);
      paint(clock + i + 1, y + length - 1, steel.b);
    }
    if (hasBell) {
      cornice(clock - 12, eaves, 25);
      block(clock - 7, eaves + 5, 15, 11, slate[0]);
      block(clock - 5, eaves + 3, 11, 2, slate[0]);
      block(clock, eaves + 3, 1, 4, steel.G);
      for (let i = 0; i < 7; i++) {
        const half = [1, 2, 3, 3, 3, 4, 5][i];
        block(clock - half, eaves + 6 + i, half * 2 + 1, 1, steel.g);
        block(clock - half, eaves + 6 + i, half + 1, 1, steel.G);
        paint(clock - half + 1, eaves + 6 + i, steel.Y);
      }
      block(clock - 1, eaves + 13, 3, 2, steel.G);
    }
    cornice(clock - 12, balcony, 25);
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const r = Math.hypot(dx, dy);
        if (r > 9) continue;
        const tick = r >= 5.5 && Math.abs(Math.sin(Math.atan2(dy, dx) * 6)) < 0.42;
        const hand = (dx === 0 && dy >= -5 && dy <= 0) || (dx === -dy && dx >= 0 && dx <= 3);
        const color = r > 8 ? wall[0] : r > 7 ? steel.G : hand || tick || r <= 1 ? steel.Y : slate[1];
        paint(clock + dx, dialY + dy, color);
      }
    }
    cornice(clock - 12, dialY + 10, 25);
    for (let y = dialY + 16; y < gateRow - 11; y += 16) {
      for (const offset of [-8, -2, 4]) windowAt(clock + offset, y, 7);
    }

    // Gatehouse with a pointed arch and a pair of blue, forked standards.
    const parapet = gateRow - Math.max(38, Math.round(height * 0.33));
    facade(gate - 15, parapet, 31);
    cornice(gate - 15, parapet, 31);
    for (let x = gate - 15; x <= gate + 15; x += 5) facade(x - 1, parapet - 3, 3, parapet);
    for (const x of [gate - 14, gate + 14]) {
      const top = parapet - 5;
      facade(x - 4, top, 9);
      cornice(x - 4, top, 9);
      roof(x, top, 6, Math.min(15, Math.round(height * 0.12)));
      windowAt(x - 1, top + 6, 4, 2);
      block(x - 3, top + 13, 7, 1, wall[0]);
      for (let i = -2; i <= 2; i++) {
        block(x + i, top + 14, 1, 12 + Math.abs(i), Math.abs(i) === 2 ? steel.b : steel.B);
        paint(x + i, top + 18 + Math.abs(i), steel.Y);
        paint(x + i, top + 22 - Math.abs(i), steel.G);
      }
    }
    for (let y = gateRow - 33; y < gateRow; y++) {
      const rise = Math.max(0, gateRow - 20 - y);
      const half = Math.round(9 * (1 - (rise / 13) ** 1.6));
      for (let dx = -half - 2; dx <= half + 2; dx++) {
        const rim = Math.abs(dx) - half;
        const grille = y < gateRow - 22 && (dx % 3 === 0 || y % 4 === 0);
        const color = rim === 2 ? wall[2] : rim === 1 ? wall[5] : rim === 0 ? wall[0] : grille ? 0x5b385f : 0x281838;
        paint(gate + dx, y, color);
      }
    }
    for (let x = columns - 3; x > gate + 20; x -= 10) {
      if (x > clock + 13) drawFir(x, gateRow, 12 + Math.floor(random(x, 5) * 19), 0.35);
      drawBush(x, gateRow + 2, 6 + random(x, 3) * 6, x % 3 === 0 ? blossom : leaves);
    }
  };

  const drawBank = () => {
    const edge = Math.round(stops[0]) + 2;
    // Overhanging cherry boughs frame the knight without obscuring his silhouette.
    const crown = startRow - Math.min(58, Math.floor(startRow * 0.64));
    const branch = (x, y, endX, endY, thick) => {
      const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = Math.round(lerp(x, endX, t));
        const py = Math.round(lerp(y, endY, t));
        const w = Math.ceil(thick * (1 - t * 0.55));
        block(px, py, w, w, 0x301d45);
        paint(px + w - 1, py, 0x763962);
      }
    };
    if (edge > 30 && startRow > 84) {
      branch(-4, startRow, 6, crown + 25, 10);
      branch(6, crown + 25, 0, crown + 2, 6);
      branch(5, crown + 22, 19, crown + 13, 5);
      branch(18, crown + 14, 40, crown + 7, 3);
      branch(13, crown + 15, 19, crown - 1, 3);
      for (const [x, y, r] of [[2, 5, 20], [19, 6, 15], [28, 10, 12], [40, 10, 8], [11, 14, 12]]) {
        drawBush(x, crown + y, r, blossom);
      }
    }
    for (let x = 0; x < edge - 16; x += 5) drawBush(x, startRow + 2, 6 + random(x, 1) * 6);
    for (let y = startRow; y < waterRow; y++) {
      for (let x = 0; x < edge; x++) {
        const color = y < startRow + 2 ? stone[y === startRow ? 4 : 3] : masonry(x, y);
        paint(x, y, color);
      }
    }
    for (let x = 0; x < edge - 4; x += 6) {
      drawBush(x, waterRow, 5 + random(x, 12) * 5);
      if (x < edge - 14) drawBush(x, startRow + 4, 5 + random(x, 8) * 6, x % 12 ? blossom : leaves);
    }
  };

  const drawWater = () => {
    const lake = rows - waterRow;
    for (let depth = 0; depth < lake; depth++) {
      const y = waterRow + depth;
      const above = Math.max(0, waterRow - 1 - depth);
      const offset = ripple(depth);
      const fade = Math.max(0, 1 - depth / 85);
      for (let x = 0; x < columns; x++) {
        const wave = noise(x * 0.09 + 3, y * 0.78);
        const across = clamp(x + offset + Math.round((wave - 0.5) * 5), 0, columns - 1);
        let color = underwater(art[above * columns + across], depth);
        // Broken streaks of reflected sunlight, narrowing toward the far shore.
        const distance = Math.abs(x - sunX + offset * 2) / (sunRadius * 0.75 + depth * 0.32);
        if (distance < 1 && fade > 0) {
          const strength = (1 - distance) * fade;
          color = mix(color, wave > 0.57 ? 0xffeca9 : 0xff8a99, strength * (wave > 0.57 ? 1 : 0.54));
        }
        if (wave > 0.78) color = mix(color, foam, wave > 0.9 ? 0.32 : 0.13);
        if (wave < 0.19) color = mix(color, 0x100f36, 0.33);
        if (!depth && random(x >> 2, 9) < 0.7) color = mix(foam, deepWater[0], 0.35);
        const shade = 1 - Math.min(1, Math.abs(x / columns - 0.5) * 3);
        const panel = clamp((depth - 12) / 35, 0, 1);
        paint(x, y, mix(color, deepWater[1], 0.54 * panel * shade));
      }
    }
    glints = Array.from({ length: Math.round(columns / 5) }, (_, i) => ({
      x: Math.floor(random(i, 21) * columns),
      y: waterRow + 3 + Math.floor(random(i, 22) ** 1.5 * (lake - 4)),
      width: 1 + Math.floor(random(i, 23) * 7),
      phase: random(i, 24) * 20,
    }));
  };

  // Water lilies in the foreground, leaving the middle of the lake clear for play.
  const drawLilies = () => {
    const flower = [
      ".....p.....",
      "..r.pwp.r..",
      "..prwYwrp..",
      "rpwpYYwpwpr",
      ".rrpYYYprr.",
      "...rrrrr...",
    ];
    const colors = { p: 0xff96b6, w: 0xffdad0, r: 0xba5289, Y: 0xffdd86 };
    for (const side of [1, -1]) {
      const spread = Math.min(Math.floor(columns * 0.27), 112);
      for (let i = 0; i < spread / 5; i++) {
        const dx = Math.floor(random(i, side) * spread);
        const x = side === 1 ? dx : columns - 1 - dx;
        const y = rows - 2 - Math.floor((1 - dx / spread) * (0.18 + 0.82 * random(side, i)) * Math.min(48, spread * 0.6));
        const size = 4 + Math.floor(random(i, 93) * 10);
        for (let j = -2; j <= 3; j++) {
          const half = Math.round(size * Math.sqrt(1 - (j / 3.2) ** 2));
          const color = j === -2 ? 0x62949e : j < 0 ? 0x3c6381 : j < 2 ? 0x304771 : 0x17153b;
          block(x - half, y + j, half * 2, 1, color);
          if (j === 0) block(x, y + j, half, 1, 0x201737);
        }
        if (i % 4 === 1) {
          flower.forEach((line, dy) => [...line].forEach((c, j) => {
            if (c !== ".") paint(x + j - 5, y + dy - 6, colors[c]);
          }));
        }
      }
    }
  };

  const drawBackdrop = () => {
    art = new Uint32Array(columns * rows);
    drawSky();
    for (let i = 0; i < columns * sunY / 570; i++) {
      const x = Math.floor(random(i, 81) * columns);
      const y = 3 + Math.floor(random(i, 82) * sunY * 0.63);
      if (i % 8 === 1) {
        block(x - 1, y, 3, 1, 0xffe1df);
        block(x, y - 2, 1, 5, 0xffe1df);
      }
      paint(x, y, i % 3 ? 0xfff8db : 0xdba5dc);
    }
    drawCloudBank(1, sunX * 0.78, 0.34, 31);
    drawCloudBank(-1, (columns - sunX) * 0.79, 0.24, 47);
    drawLand();
    drawCrag();
    drawCastle();
    drawBank();
    drawWater();
    drawLilies();
    const ctx = layers.backdrop;
    const image = ctx.createImageData(columns, rows);
    const pixels = new Uint32Array(image.data.buffer);
    art.forEach((color, i) => {
      pixels[i] = 0xff000000 | ((color & 255) << 16) | (color & 0xff00) | (color >> 16);
    });
    ctx.putImageData(image, 0, 0);
  };

  // ---------- Bridge ----------

  // Shorter spans on phones need a gentler slope. Keep the same scale for every interval.
  let heights = [];
  const maxRise = () => Math.min(2, spacing / 10);
  const measureRoad = () => {
    const totals = [0];
    for (const semitones of road) totals.push(totals.at(-1) + semitones);
    const up = Math.max(1, ...totals);
    const down = Math.max(1, ...totals.map((total) => -total));
    const rise = Math.min(maxRise(), (startRow - knightHeight - 6) / up, (waterRow - startRow - 7) / down);
    heights = totals.map((total) => startRow - total * rise);
  };

  // Flat, then a flight of stairs, then flat again.
  const flight = (from, to, start, width, count, x) => {
    const tread = Math.min(2, (width - Math.min(4, width * 0.3)) / 12);
    const margin = (width - tread * count) / 2;
    const stair = clamp(Math.ceil((x - start - margin) / tread), 0, count);
    return Math.round(lerp(from, to, count ? stair / count : 0));
  };
  const surface = (x) => {
    if (x >= castleLeft) return gateRow;
    if (!road.length || x <= stops[0]) return startRow;
    if (x >= stops[steps]) return flight(heights[steps], gateRow, stops[steps], castleLeft - stops[steps], 6, x);
    const index = Math.min(steps - 1, Math.floor((x - stops[0]) / spacing));
    return flight(heights[index], heights[index + 1], stops[index], spacing, Math.abs(road[index]), x);
  };
  const footing = (x) => {
    let total = 0;
    for (let i = -3; i <= 3; i++) total += surface(x + i);
    return total / 7;
  };

  const drawBuilt = ([x, y, color]) => {
    const ctx = layers.bridge;
    ctx.fillStyle = css(color);
    ctx.fillRect(x, y, 1, 1);
    const depth = waterRow - 1 - y;
    ctx.fillStyle = css(underwater(color, depth));
    ctx.fillRect(x - ripple(depth), waterRow + depth, 1, 1);
  };

  // Every pixel of one step, in the order it's built: course by course, up out of the water.
  const archPixels = (index) => {
    const pier = spacing > 16 ? 6 : spacing < 12 ? 2 : 3;
    const from = index ? Math.round(stops[index]) + pier / 2 : Math.round(stops[0]) + 2;
    const to = Math.round(stops[index + 1]) + pier / 2;
    const middle = (from + to - pier - 1) / 2;
    const half = (to - pier - from) / 2;
    const pixels = [];

    const column = (x, crown) => {
      const top = surface(x);
      for (let y = top; y < waterRow; y++) {
        const depth = y - top;
        if (y > crown) continue;
        let color = masonry(x, y);
        if (depth === 0) color = stone[4];
        else if (depth === 1) color = stone[3];
        else if (depth === 2) color = stone[0];
        else if (crown - y < 2) color = stone[(x + y) % 3 ? 3 : 1]; // Arch stones
        else if (x === to - 1) color = stone[1];
        if (depth > 2 && y > waterRow - 6 && random(x >> 1, y) < 0.4) color = leaves[1];
        pixels.push([x, y, color, (waterRow - (y - (y % 4))) * 1.2 + ((x - from) / spacing) * 26 + random(x >> 3, y >> 2) * 8]);
      }
    };
    for (let x = Math.ceil(from); x < to; x++) {
      const across = (x - middle) / half;
      if (Math.abs(across) >= 1) {
        column(x, Infinity);
        continue;
      }
      const slope = (surface(x - 5) + surface(x) + surface(x + 5)) / 3;
      column(x, Math.max(surface(x) + 5, Math.round(slope + 7 + (1 - Math.sqrt(1 - across * across)) * half)));
    }
    if (index === steps - 1) for (let x = Math.ceil(to); x < castleLeft + 1; x++) column(x, Infinity);
    pixels.sort((a, b) => a[3] - b[3]);

    const map = marks[index] ? flagMap : brokenMap;
    const left = Math.round(middle);
    // The tip of the flag should clear even an ascending octave.
    const tip = spacing < 12 ? 3 : 6;
    const top = Math.min(surface(left) - map.length, surface(left + tip) - 5);
    map.forEach((row, y) => [...row].forEach((color, x) => {
      if (color !== "." && x <= tip) pixels.push([left + x, top + y, markColors[color]]);
    }));
    for (let y = top + map.length; y < surface(left); y++) pixels.push([left, y, markColors.w]);
    return pixels;
  };

  // Candles are lit window by window once the knight arrives.
  const windowPixels = () => {
    const ordered = [...windows].sort((a, b) => random(...a) - random(...b));
    return ordered.flatMap(([left, top, width, height]) => (
      Array.from({ length: width * height }, (_, i) => [left + (i % width), top + Math.floor(i / width), candle])
    )).filter(([x, y]) => x < columns && art[y * columns + x] === glass);
  };

  const buildUpTo = (count) => {
    for (; building.done < count; building.done++) drawBuilt(building.pixels[building.done]);
  };
  const finishBuilding = () => {
    if (!building) return;
    buildUpTo(building.pixels.length);
    if (building.arch) built++;
    building = undefined;
  };
  const drawBridge = () => {
    layers.bridge.clearRect(0, 0, columns, rows);
    for (let i = 0; i < built; i++) archPixels(i).forEach(drawBuilt);
    if (arrived) windowPixels().forEach(drawBuilt);
  };

  // ---------- Knight and water ----------

  const columnAt = (position) => {
    const gate = castleLeft + 18;
    if (position < 1) return lerp(stops[0] - 7, stops[1], position);
    if (position >= steps) return lerp(stops[steps], gate, position - steps);
    return stops[0] + spacing * position;
  };

  const sprite = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  sprite.canvas.width = knightWidth + capeRoom;
  sprite.canvas.height = knightHeight;

  const drawKnight = (time, moving) => {
    const dot = (x, y, color) => {
      sprite.fillStyle = css(color);
      sprite.fillRect(x + capeRoom, y, 1, 1);
    };
    sprite.clearRect(0, 0, sprite.canvas.width, knightHeight);

    const legs = moving ? walkCycle[Math.floor(time * 9) % 4] : standing;
    const bob = moving && (legs === walkCycle[0] || legs === walkCycle[2]) ? 1 : 0;
    const sway = calm.matches ? 0 : time * (moving ? 9 : 1.9);

    // Each fold widens toward the windblown, gold-edged hem.
    for (let i = 0; i <= 15; i++) {
      const t = i / 15;
      const wave = Math.sin(sway - t * 3) * t * (moving ? 2 : 1.2);
      const left = Math.round(8 - t ** 1.4 * (moving ? 12 : 9) + wave);
      const right = Math.round(15 - t * (moving ? 5 : 1));
      for (let x = left; x <= right; x++) {
        const fold = (x - left) / (right - left);
        const hem = 13 + Math.round(2 * Math.sin(fold * 4.2)) - (moving ? 1 : 0);
        if (i > hem) continue;
        const trim = i === hem || x === left || x === right;
        const cloth = fold < 0.12 ? steel.C : fold < 0.35 || (fold > 0.5 && fold < 0.65) ? steel.B : steel.b;
        dot(x, 18 + i + bob, trim ? steel.K : i === hem - 1 ? steel.G : cloth);
      }
    }
    legs.forEach((row, y) => [...row].forEach((c, x) => c !== "." && dot(x, knightTop.length + y, steel[c])));
    knightTop.forEach((row, y) => [...row].forEach((c, x) => c !== "." && dot(x, y + bob, steel[c])));

    const x = columnAt(place);
    const left = Math.round(x - 16) - capeRoom;
    const feet = Math.round(footing(x)) + 1;
    const ctx = layers.actors;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < knightHeight; i++) {
      const depth = waterRow - feet + i;
      ctx.drawImage(sprite.canvas, 0, knightHeight - 1 - i, sprite.canvas.width, 1, left - ripple(depth), waterRow + depth, sprite.canvas.width, 1);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(sprite.canvas, left, feet - knightHeight);
  };

  // One ripple spreads across the lake below the knight as each note is struck.
  const drawRipples = (now) => {
    if (!playStart) return;
    const elapsed = (now - playStart) / 1000;
    const centerX = columnAt(place);
    const centerY = waterRow + 9;
    layers.actors.fillStyle = css(0xf5f4ec);
    for (const time of noteTimes) {
      for (const [delay, strength] of [[0, 1], [0.22, 0.6]]) {
        const t = (elapsed - time - delay) / rippleSeconds;
        if (t < 0 || t > 1) continue;
        const radius = 6 + 84 * (1 - (1 - t) ** 2);
        const count = Math.ceil(radius * 6);
        layers.actors.globalAlpha = (1 - t) * strength;
        let last;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const x = Math.round(centerX + Math.cos(angle) * radius);
          const y = Math.round(centerY + Math.sin(angle) * radius * 0.2);
          const key = `${x},${y}`;
          if (y > waterRow && key !== last) layers.actors.fillRect(x, y, 1, 1);
          last = key;
        }
      }
    }
    layers.actors.globalAlpha = 1;
    if (elapsed > noteTimes.at(-1) + rippleSeconds + 0.3) playStart = 0;
  };

  const drawActors = (now) => {
    const ctx = layers.actors;
    ctx.clearRect(0, 0, columns, rows);
    ctx.fillStyle = css(foam);
    for (const { x, y, width, phase } of glints) {
      const shine = Math.sin(now / 1100 + phase);
      if (shine < 0.35) continue;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(x + Math.round(shine * 2), y, width, 1);
    }
    ctx.globalAlpha = 1;
    drawRipples(now);
    drawKnight(now / 1000, Boolean(walk?.start) && !calm.matches);
  };

  // ---------- Banner ----------

  // Both fonts are drawn on a pixel grid. At these sizes one font pixel is one art pixel.
  const large = { font: '43px "Jacquard 24"', leading: 30, ascent: 26, descent: 6 };
  const medium = { font: '34px "Jacquard 24"', leading: 24, ascent: 21, descent: 5 };
  const small = { font: '21px "Jacquard 12"', leading: 15, ascent: 13, descent: 4 };

  const drawBanner = () => {
    if (!bannerLines) return;
    const plan = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const highest = Math.min(...heights.map((height) => height - 14), startRow - knightHeight - 4);
    const options = [
      [large, 2, true], [large, 1, true], [large, 1, false],
      [medium, 1, false], [small, 1, true], [small, 1, false],
    ].map(([type, zoom, joined]) => {
      const lines = joined ? [bannerLines.join(" ")] : bannerLines;
      plan.font = type.font;
      const width = Math.ceil(Math.max(...lines.map((line) => plan.measureText(line).width))) + 2;
      const height = type.ascent + type.descent + type.leading * (lines.length - 1);
      const room = castleLeft - 5;
      return { type, zoom, lines, width, height, room };
    });
    const { type, zoom, lines, width, height, room } = options.find((o) => o.width * o.zoom <= o.room && o.height * o.zoom <= highest) ?? options.at(-1);

    plan.canvas.width = width;
    plan.canvas.height = height;
    plan.font = type.font;
    lines.forEach((line, i) => {
      plan.fillText(line, Math.round((width - plan.measureText(line).width) / 2), type.ascent + i * type.leading);
    });
    const { data } = plan.getImageData(0, 0, width, height);
    const filled = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 127;

    const ctx = layers.banner;
    ctx.clearRect(0, 0, columns, rows);
    const left = Math.max(1, Math.round((room - width * zoom) / 2));
    const top = Math.round(clamp((highest - height * zoom) * 0.42, 2, 60));
    // Drawn twice: a dark edge and shadow first, then the letters.
    for (const letters of [false, true]) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (!filled(x, y)) continue;
          ctx.fillStyle = css(letters ? (y % type.leading < type.ascent * 0.62 ? 0xfff8dc : 0xffd7aa) : 0x311d50);
          const grow = letters ? 0 : 1;
          ctx.fillRect(left + x * zoom - grow, top + y * zoom - grow, zoom + grow * 2, zoom + grow * 2 + (letters ? 0 : zoom));
        }
      }
    }
  };

  // ---------- Animation ----------

  const animate = (now) => {
    frameId = 0;
    clearTimeout(idleId);

    if (building) {
      building.start ??= now;
      const t = calm.matches ? 1 : (now - building.start) / building.duration;
      if (t < 1) buildUpTo(Math.floor(building.pixels.length * t));
      else finishBuilding();
    }

    // The knight waits if the arch he needs isn't finished.
    if (walk && (walk.to <= built || !building)) {
      walk.start ??= now;
      const t = calm.matches ? 1 : Math.min(1, (now - walk.start) / walk.duration);
      place = lerp(walk.from, walk.to, smooth(t));
      if (t === 1) {
        walk = undefined;
        if (place > steps) {
          arrived = true;
          building = { pixels: windowPixels(), done: 0, duration: 1100 };
        }
      }
    }
    drawActors(now);

    if (building || walk || playStart) wake();
    // Standing still, the water and the cape only need a few frames a second.
    else if (!calm.matches) idleId = setTimeout(wake, 140);
  };

  const wake = () => {
    frameId ||= requestAnimationFrame(animate);
  };

  // ---------- Layout ----------

  let size = "";
  const layout = () => {
    const width = holder.clientWidth;
    const height = holder.clientHeight;
    const stage = shore.offsetTop + shore.offsetHeight; // The sky, bridge and shoreline end where the panel begins.
    if (size === `${width},${height},${stage}`) return;
    size = `${width},${height},${stage}`;

    const ratio = devicePixelRatio || 1;
    const ideal = clamp(Math.sqrt((width / 440) * (stage / 175)), 2, 8);
    cell = Math.max(1, Math.round(Math.round(ideal) * ratio)) / ratio;
    columns = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);
    const stageRows = Math.floor(stage / cell);
    waterRow = stageRows - clamp(Math.round(stageRows * 0.17), 12, 34);
    startRow = waterRow - clamp(Math.round(stageRows * 0.14), 18, 28);
    castleLeft = Math.round(columns - clamp(columns * 0.35, 66, 142));
    const first = Math.round(clamp(columns * 0.08, 20, 38)) + 7;
    const last = castleLeft - 9;
    spacing = (last - first) / steps;
    gateRow = startRow - Math.round(6 * maxRise());
    stops = Array.from({ length: steps + 1 }, (_, i) => first + spacing * i);

    for (const { canvas } of Object.values(layers)) {
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = `${columns * cell}px`;
    }
    finishBuilding();
    measureRoad();
    drawBackdrop();
    drawBridge();
    drawBanner();
    drawActors(performance.now());
    wake();
  };

  const fade = (name, opacity) => {
    const { canvas } = layers[name];
    return canvas.animate({ opacity }, { duration: calm.matches ? 0 : 450, easing: "ease", fill: "forwards" }).finished;
  };

  return {
    // Resolves when the last bridge is gone and the knight is back at the start.
    async begin(semitones) {
      playStart = 0;
      fade("banner", 0);
      if (built) await Promise.all([fade("bridge", 0), fade("actors", 0)]);
      road = semitones;
      marks = [];
      built = 0;
      building = walk = undefined;
      place = 0;
      arrived = false;
      measureRoad();
      drawBridge();
      fade("bridge", 1);
      fade("actors", 1);
      wake();
    },
    buildStep(correct) {
      finishBuilding();
      marks.push(correct);
      building = { pixels: archPixels(built), done: 0, duration: 900, arch: true };
      wake();
    },
    walkTo(position) {
      if (position === place) return;
      walk = { from: place, to: position, duration: position > steps ? 1500 : 1200 };
      wake();
    },
    soundStarted() {
      if (calm.matches) return;
      playStart = performance.now();
      wake();
    },
    soundStopped() {
      playStart = 0;
    },
    showBanner(...lines) {
      bannerLines = lines;
      drawBanner();
      fade("banner", 1);
    },
    async open() {
      layout();
      const resize = new ResizeObserver(layout);
      resize.observe(holder);
      resize.observe(shore);
      await Promise.allSettled([large, small].map(({ font }) => document.fonts.load(font)));
      if (!road.length) this.showBanner("Hearo's", "Journey");
    },
  };
})();
