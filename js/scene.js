// The pixel-art landscape: a knight, a lake and a castle, all drawn in code.
// Each answer builds half of a stone arch and raises one flag.
const scene = (() => {
  // ---------- Knight ----------

  // A winged helm and a cobalt mantle. The visor faces the light on the right.
  const knightTop = [
    ".....KKKKKKKK...............",
    "...KKCCCCCCBBKK.............",
    "..KCCCHHCCBBBBbK............",
    ".KBBCKKKKKbbBBbgK...........",
    "KBbKK.....KKKggYGKKK........",
    "KKK......KKMLHYYYYLLKK......",
    "........KDMMLHHHHLGLHLK.....",
    ".......KKDMMLLHHLLGLHHK.....",
    "......KYGKDMMLLLLLGLLLMK....",
    ".......KYYGKDMMLLLYYYYGGK...",
    "........KYYYGKKgGGGggggKKK..",
    "........KMGGYGKVVVVVVCCKK...",
    "........KDMggDKVVVVVVVKK....",
    ".........KDDMMMDKKMLHLHK....",
    ".........KDDMMLLHLKMLKLK....",
    "..........KDDMMMLLKMLKMK....",
    "..........KKKKDDMMLLMMK.....",
    "........KKBCCCBBBBKKKK......",
    ".......KBCCHCCBBBBBBbgK.....",
    ".......KbKKKKKbbbbbbGYGK....",
    ".......KKMLHHLKLHHLLMgKDK...",
    "......KDMMLLLMgKLLLMMKLMK...",
    "......KggGYYGgKKMMLLDKDDK...",
    ".......KDDMMKDMKDDDMK.KLK...",
    ".......KMLLLKgggGYYgK.KMLK..",
    ".......KDDMMKBBbgGgbKKKDDK..",
    "........KKKKbBCBbKBBbK.KK...",
    "..........KggggggKgggK......",
  ];
  // M/L and m/l swap the light on the legs as they trade places.
  const standing = [
    "..........KDMLLK.KmmK.......",
    "..........KDMMLK.KmlmK......",
    ".........KKLHLMK.KmllK......",
    ".........KDDMMK..KDDmK......",
    ".........KDMLK...KDmlK......",
    ".........KDMLK...KDmlK......",
    ".........KDMMLK..KDmmlKK....",
    ".........KDMMLLK.KDDmmmlK...",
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

  const blueFlag = [0x203b96, 0x235ded, 0x76cfff];
  const redFlag = [0x8c244a, 0xd63155, 0xff8590];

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
  const intro = document.getElementById("intro");
  const layers = Object.fromEntries([...holder.children].map((canvas) => [canvas.id, canvas.getContext("2d")]));

  let cell; // One art pixel, in CSS pixels. Always a whole number of device pixels.
  let columns, rows;
  let waterRow, deckRow, castleLeft, bridgeStart, spacing;
  let skyHeight, extraSky, gateTop;
  let windows = [];
  let towerLights = [];
  let glints = [];

  let marks = []; // Whether each answered step was right
  let built = 0; // Completed half-arches
  let building; // The bridge section or castle lights being drawn
  let place = 0; // 0 to 10 along the bridge, then 11 at the gate
  let walk;
  let arrived = false;
  let banner; // Set to "title" once fonts load, null during play, then the round's results
  let sparkles = [];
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
  const waveAt = (x, depth) => noise(x * 0.085 + 3, depth * 0.85);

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

  // The same coping stones and shadow run across both landings and all five arches.
  const coping = [stone[4], stone[3], stone[0]];
  const halfPier = () => clamp(Math.round(spacing * 0.2), 2, 6);
  const bridgeStone = (x, y, bottom = waterRow) => {
    if (y === bottom - 1) return stone[0];
    if (y === bottom - 2) return stone[4];
    if (y >= waterRow - 4) return stone[1];
    return coping[y - deckRow] ?? masonry(x, y);
  };

  let sunX, sunY, sunRadius;

  const drawSky = () => {
    sunX = Math.round(castleLeft * 0.61);
    sunY = extraSky + Math.round(skyHeight * 0.64);
    sunRadius = Math.round(Math.min(skyHeight * 0.125, columns * 0.078, 30));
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

  // The billows share a base, so even a tall, narrow sky has no holes between them.
  const drawCloudBank = (side, span, base) => {
    const height = Math.min(skyHeight * 0.23, span * 0.42);
    const billows = [
      [0, 0.18, 0.78], [0.2, 0.19, 1], [0.37, 0.08, 0.74], [0.46, 0.1, 0.55],
      [0.61, 0.14, 0.66], [0.72, 0.065, 0.46], [0.8, 0.09, 0.32], [0.91, 0.08, 0.14],
    ];
    // A thin peach rim faces the sun, with a second row of violet shadows below.
    for (const [inset, shade] of [[0, 4], [0.07, 3], [0.22, 2], [0.52, 1], [0.73, 0]]) {
      for (const [center, radius, rise] of billows) {
        const cx = span * (center - radius * inset);
        const r = span * radius;
        const lift = height * (rise + (random(center * 100, side) - 0.5) * 0.2 - inset);
        const depth = Math.max(lift, Math.min(r, radius * height * 4.6));
        for (let dx = Math.max(0, Math.ceil(cx - r)); dx <= cx + r; dx++) {
          const x = side === 1 ? dx : columns - 1 - dx;
          const curve = 1 - Math.sqrt(Math.max(0, 1 - ((dx - cx) / r) ** 2));
          const top = Math.round(base - lift + curve * depth);
          const bottom = Math.round(base + height * (0.13 * (1 - dx / span) + 0.08 * noise(dx * 0.1, side)));
          for (let y = top; y < bottom; y++) paint(x, y, cloud[shade]);
        }
      }
    }
  };

  const drawFir = (x, base, height) => {
    // The lit edge of each tier faces the setting sun.
    block(x - 1, base - 5, 3, 6, forest[0]);
    for (let i = 0; i < height - 2; i++) {
      const tier = (i % 5) / 4;
      const half = Math.floor(i * (0.14 + tier * 0.16));
      for (let dx = -half; dx <= half; dx++) {
        const light = 0.38 - dx / (half + 1) * 0.36 - tier * 0.19 + random(x + dx, i) * 0.2;
        paint(x + dx, base - height + i, pick(forest, light, x + dx, i, 0.2));
      }
    }
  };

  const drawBush = (x, base, size, palette = leaves, shade = 0) => {
    const root = Math.round(size * 0.6);
    for (let i = 0; i < root; i++) {
      const half = Math.round(root * Math.sqrt(1 - (i / root) ** 2));
      block(x - half, base - i, 2 * half + 1, 1, palette[i > 1 ? 1 : 0]);
    }
    const puffs = Array.from({ length: 6 }, (_, i) => ({
      x: x + (random(x, i) - 0.5) * size * 1.3,
      y: base - size * (0.28 + random(i, x) * 0.58),
      radius: size * (0.3 + random(x + i, base) * 0.22),
    })).sort((a, b) => a.y - b.y);
    for (const puff of puffs) {
      for (let py = Math.floor(puff.y - puff.radius); py <= Math.min(base, puff.y + puff.radius); py++) {
        for (let px = Math.floor(puff.x - puff.radius); px <= puff.x + puff.radius; px++) {
          const dx = (px - puff.x) / puff.radius;
          const dy = (py - puff.y) / puff.radius;
          const edge = dx * dx + dy * dy + random(px, py) * 0.35;
          const light = 0.53 - dx * 0.22 - dy * 0.36 + (random(py, px) - 0.5) * 0.26;
          if (edge < 1.1) paint(px, py, pick(palette, light - shade, px, py, 0.32));
        }
      }
    }
  };

  // On both shores the sun catches the inner slopes and the tips of the peaks.
  const drawMountains = (side, span, peaks) => {
    const foot = waterRow - Math.round(skyHeight * 0.11);
    const height = Math.min(skyHeight * 0.3, span * 0.7);
    for (const [position, rise, width] of peaks) {
      const peak = Math.round(sunX + side * span * position);
      const h = Math.round(height * rise);
      const slope = span * width / h;
      for (let y = 0; y < waterRow - foot + h; y++) {
        const t = y / h;
        const half = y * slope;
        const edge = Math.round(half + (noise(y * 0.22, peak) - 0.5) * Math.min(half, 4));
        const ridge = half * (0.3 + (noise(y * 0.15, peak + 4) - 0.5) * 0.4);
        for (let dx = -edge; dx <= edge; dx++) {
          const x = peak - side * dx;
          const lit = dx > ridge;
          const fold = noise((dx - (lit ? 0.7 : -0.5) * half) * 0.19, peak);
          const snow = t < 0.12 + fold * 0.2;
          const color = snow ? (lit ? 0xffe1b2 : 0xe7acc8) : (lit ? 0xec96aa : 0x9568a6);
          const haze = clamp(t * 0.6 + fold * 0.28, 0, 1);
          paint(x, foot - h + y, mix(color, 0xe59bb3, Math.floor(haze * 6) / 6));
        }
      }
    }
  };

  const drawLand = () => {
    // A distant ridge continues behind both slopes, through the haze under the sun.
    for (let x = 0; x < columns; x++) {
      const top = extraSky + Math.round(skyHeight * (0.77 + clouds(x * 0.035, 6) * 0.11));
      for (let y = top; y < waterRow; y++) paint(x, y, 0xf5abb0);
    }
    drawMountains(-1, sunX, [[0.9, 0.73, 0.42], [0.5, 1, 0.45], [0.28, 0.48, 0.39]]);
    drawMountains(1, castleLeft - sunX, [[0.96, 0.88, 0.49], [0.59, 0.83, 0.61]]);

    // Lower foothills and the forest on the water's edge.
    const ridges = [
      [0x885b9d, 0xad79b1, 0.24, 0.43],
      [0x4b3d80, 0x755392, 0.13, 0.73],
    ];
    const treeline = [];
    ridges.forEach(([dark, light, height, valley], i) => {
      for (let x = 0; x < columns; x++) {
        const side = Math.min(1, Math.abs(x / castleLeft - valley) / 0.58);
        const ridge = 0.5 + smooth(side) * 0.48 + (clouds(x * 0.022, i + 7) - 0.5) * 0.75;
        const top = Math.round(waterRow - 2 - height * skyHeight * ridge);
        if (i === ridges.length - 1) treeline[x] = top;
        for (let y = top; y < waterRow; y++) {
          const face = noise((x + (i ? -1 : 1) * (y - top) * 0.54) * 0.09, i + 13);
          const haze = (y - top) / (waterRow - top);
          paint(x, y, mix(dark, light, Math.round((haze * 0.6 + face * 0.4) * 5) / 5));
        }
      }
    });
    for (let x = 0; x < columns; x += 2 + Math.floor(random(x, 11) * 3)) {
      const top = treeline[x];
      const height = Math.round(2 + noise(x * 0.06, 15) * 7 + random(x, 4) * 4);
      for (let j = 0; j < height; j++) {
        const half = Math.floor(j * 0.26 + (j % 4) * 0.18);
        block(x - half, top - height + j + 1, 2 * half + 1, 1, ridges[1][0]);
      }
    }
  };

  const drawSwallows = () => {
    for (const [dx, dy] of [[-1.65, -0.4], [-1.25, -0.17], [-1.05, -0.62], [1.6, 0.28], [1.9, 0.07]]) {
      const x = sunX + Math.round(sunRadius * dx);
      const y = sunY + Math.round(sunRadius * dy);
      block(x - 2, y - 1, 2, 1, slate[1]);
      block(x + 1, y - 1, 2, 1, slate[1]);
      paint(x, y, slate[1]);
    }
  };

  const drawCrag = () => {
    for (let x = castleLeft; x < columns; x++) {
      for (let y = deckRow; y < waterRow; y++) {
        const ledge = clouds(x * 0.09 + y * 0.05, y * 0.24) * 1.25 - 0.12;
        const crack = noise(x * 0.35 + y * 0.12, y * 0.09) < 0.2 ? -0.25 : 0;
        paint(x, y, pick(cliff, ledge + crack - ((y - deckRow) / (waterRow - deckRow)) * 0.12, x, y, 0.5));
      }
    }
    // Low clusters rooted in the rock, with gaps of bare stone between them.
    for (let x = castleLeft + 14; x < columns; x += 17 + Math.floor(random(x, 3) * 14)) {
      const base = waterRow - 1 - Math.floor(random(x, 8) * 5);
      drawBush(x, base, 6 + random(x, 7) * 5, leaves, 0.12);
      drawBush(x + 7, base + 1, 4 + random(x, 6) * 4, leaves, 0.2);
    }

    // The gatehouse rests on a stone abutment, flush with the final arch.
    for (let y = deckRow; y < waterRow; y++) {
      const depth = y - deckRow;
      const width = halfPier() + Math.max(0, 4 - Math.floor(depth / 4)) * 2;
      for (let x = castleLeft; x < castleLeft + width; x++) {
        paint(x, y, bridgeStone(x, y));
      }
    }
    coping.forEach((color, i) => block(castleLeft, deckRow + i, 37, 1, color));
  };

  const drawCastle = () => {
    windows = [];
    const height = Math.min(146, deckRow - extraSky - 4);
    const level = (fraction) => deckRow - Math.round(height * fraction);
    const tower = castleLeft + 58;
    const gate = castleLeft + 18;

    // Sunlit limestone, lavender mortar and a shadow on the return of each wall.
    const facade = (x, top, w, base = deckRow) => {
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
      for (let y = top + 6; y < deckRow - 9; y += 15) windowAt(x - 2, y, 5, 2);
    };

    // Keep the full gallery behind the tower and let the edge of the screen crop it.
    const end = tower + 68;
    const gallery = level(0.34);
    turret(end - 6, level(0.54), 6, Math.round(height * 0.22));
    facade(tower, gallery, end - tower);
    roof(tower + 34, gallery, 35, Math.round(height * 0.16), 22);
    cornice(tower, gallery, end - tower);
    for (let x = tower + 17; x < end - 7; x += 8) {
      windowAt(x, gallery + 6, 7);
      if (deckRow - gallery > 33) windowAt(x, gallery + 21, 8);
    }
    turret(end, level(0.29), 8, Math.round(height * 0.16));
    if (height > 82) turret(tower - 18, level(0.54), 5, Math.round(height * 0.21));

    // The window above the gallery lights up last, from its sill to its pointed arch.
    const peak = deckRow - height + 8;
    const roofHeight = Math.round(height * 0.21);
    const eaves = peak + roofHeight;
    facade(tower - 12, eaves, 25);
    roof(tower, eaves, 15, roofHeight);
    for (let i = 0; i < 16; i++) {
      const y = peak - 7 + Math.round(Math.sin(i * 0.4));
      const length = i < 10 ? 5 : 5 - Math.round((i - 10) / 2);
      block(tower + i + 1, y, 1, length, steel.B);
      paint(tower + i + 1, y, steel.C);
      paint(tower + i + 1, y + length - 1, steel.b);
    }

    cornice(tower - 12, eaves, 25);
    const sill = eaves + (height < 78 ? 17 : 23);
    towerLights = [];
    for (let y = sill - 1; y >= eaves + 5; y--) {
      const row = y - eaves - 5;
      const half = [0, 2, 3, 4, 5, 5][row] ?? 6;
      for (let dx = -half - 2; dx <= half + 2; dx++) {
        const edge = Math.abs(dx) - half;
        const divider = dx === 0 && row >= 4;
        const color = edge === 2 ? wall[3] : edge === 1 ? wall[0] : divider ? wall[1] : glass;
        paint(tower + dx, y, color);
        if (color === glass) {
          const light = edge === 0 || row < 3 ? 0xffad51 : Math.abs(dx) === 2 ? 0xffed94 : 0xffcc60;
          towerLights.push([tower + dx, y, light]);
        }
      }
    }
    cornice(tower - 12, sill, 25);
    for (let y = sill + 6; y < deckRow - 9; y += 16) {
      for (const offset of [-8, -2, 4]) windowAt(tower + offset, y, 7);
      if (y === sill + 6 && y + 12 < deckRow) cornice(tower - 12, y + 10, 25);
    }

    // Gatehouse with a pointed arch and a pair of blue, forked standards.
    const parapet = deckRow - Math.max(38, Math.round(height * 0.33));
    const turretHeight = Math.min(15, Math.round(height * 0.12));
    gateTop = parapet - 5 - turretHeight - 6;
    facade(gate - 15, parapet, 31);
    cornice(gate - 15, parapet, 31);
    for (let x = gate - 15; x <= gate + 15; x += 5) facade(x - 1, parapet - 3, 3, parapet);
    for (const x of [gate - 14, gate + 14]) {
      const top = parapet - 5;
      facade(x - 4, top, 9);
      cornice(x - 4, top, 9);
      roof(x, top, 6, turretHeight);
      windowAt(x - 1, top + 6, 4, 2);
      block(x - 3, top + 13, 7, 1, wall[0]);
      for (let i = -2; i <= 2; i++) {
        block(x + i, top + 14, 1, 12 + Math.abs(i), Math.abs(i) === 2 ? steel.b : steel.B);
        paint(x + i, top + 18 + Math.abs(i), steel.Y);
        paint(x + i, top + 22 - Math.abs(i), steel.G);
      }
    }
    for (let y = deckRow - 33; y < deckRow; y++) {
      const rise = Math.max(0, deckRow - 20 - y);
      const half = Math.round(9 * (1 - (rise / 13) ** 1.6));
      for (let dx = -half - 2; dx <= half + 2; dx++) {
        const rim = Math.abs(dx) - half;
        const grille = y < deckRow - 22 && (dx % 3 === 0 || y % 4 === 0);
        const color = rim === 2 ? wall[2] : rim === 1 ? wall[5] : rim === 0 ? wall[0] : grille ? 0x5b385f : 0x281838;
        paint(gate + dx, y, color);
      }
    }
    for (let x = columns - 5; x > tower + 13; x -= 7 + Math.floor(random(x, 10) * 9)) {
      drawFir(x, deckRow, 13 + Math.floor(random(x, 5) * 18));
    }
    for (let x = gate + 24; x < columns; x += 6 + Math.floor(random(x, 14) * 7)) {
      const flowers = random(x, 11) > 0.7;
      drawBush(x, deckRow + 2, (flowers ? 4 : 6) + random(x, 3) * 5, flowers ? blossom : leaves);
    }
  };

  const drawBank = () => {
    const edge = bridgeStart;
    // Overhanging cherry boughs frame the knight without obscuring his silhouette.
    const crown = deckRow - Math.min(58, Math.floor(deckRow * 0.64));
    const branch = (x, y, endX, endY, thick, bend) => {
      const length = Math.max(Math.abs(endX - x), Math.abs(endY - y));
      for (let i = 0; i <= length; i++) {
        const t = i / length;
        const bow = Math.sin(t * Math.PI) * bend;
        const px = Math.round(lerp(x, endX, t) + bow);
        const py = Math.round(lerp(y, endY, t) - bow);
        const w = Math.max(1, Math.round(thick * (1 - t * 0.65)));
        block(px, py, w, w, 0x301d45);
        block(px + w - 1, py, 1, Math.ceil(w / 2), 0x763962);
      }
    };
    if (edge > 30 && deckRow - extraSky > 84) {
      branch(-5, deckRow, 5, crown + 21, 11, 3);
      branch(6, crown + 23, 1, crown + 1, 6, -3);
      branch(5, crown + 22, 25, crown + 10, 6, 3);
      branch(20, crown + 11, 43, crown + 7, 3, 2);
      branch(13, crown + 15, 17, crown - 3, 4, -2);
      branch(28, crown + 8, 34, crown - 1, 3, -2);
      for (const [x, y, r] of [[1, 4, 19], [16, 3, 14], [28, 5, 12], [36, 7, 8], [42, 11, 6], [22, 11, 10], [6, 15, 13]]) {
        drawBush(x, crown + y, r, blossom);
      }
    }
    for (let x = 0; x < edge - 16; x += 5) drawBush(x, deckRow + 2, 6 + random(x, 1) * 6);
    for (let y = deckRow; y < waterRow; y++) {
      for (let x = 0; x < edge; x++) {
        paint(x, y, bridgeStone(x, y));
      }
    }
    for (let x = 0; x < edge - 4; x += 6) {
      drawBush(x, waterRow, 5 + random(x, 12) * 5);
      if (x < edge - 14) drawBush(x, deckRow + 4, 5 + random(x, 8) * 6, x % 12 ? blossom : leaves);
    }
  };

  const drawWater = () => {
    const lake = rows - waterRow;
    for (let depth = 0; depth < lake; depth++) {
      const y = waterRow + depth;
      const offset = ripple(depth);
      const fade = 1 - smooth(Math.min(1, depth / 86));
      const spread = sunRadius * 0.8 + depth * 0.36;
      const panel = clamp((depth - 12) / 35, 0, 1);
      for (let x = 0; x < columns; x++) {
        const wave = waveAt(x, depth);
        const bend = Math.round((wave - 0.5) * Math.min(depth * 0.36, 14));
        const above = Math.max(0, waterRow - 1 - depth + bend);
        const across = clamp(x + offset + Math.round((wave - 0.5) * 5), 0, columns - 1);
        let color = underwater(art[above * columns + across], depth);
        // Distant hills merge into the water more quickly than the nearby banks.
        const distanceToBank = Math.min(x - bridgeStart, castleLeft - x);
        const haze = clamp(distanceToBank / 20, 0, 1) * Math.min(depth / 24, 1);
        color = mix(color, deepWater[0], 0.38 * haze * fade);
        // Small wave crests break the reflected sun into a path of warm light.
        const distance = Math.abs(x - sunX + offset * 2) / spread;
        if (distance < 1 && fade) {
          const glow = (1 - smooth(distance)) * fade;
          color = mix(color, 0xff9eaa, glow * 0.42);
          if (wave > 0.5 + distance * 0.27) color = mix(color, 0xffdf99, glow * 0.82);
        }
        if (wave > 0.78) color = mix(color, foam, (wave - 0.78) * 1.2);
        if (wave < 0.24) color = mix(color, 0x100f36, 0.24 - wave);
        const shade = 1 - Math.min(1, Math.abs(x / columns - 0.5) * 3);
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
    const ctx = layers.lilies;
    ctx.canvas.height = 48;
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
      const spread = Math.min(Math.floor(columns * (side === 1 ? 0.24 : 0.21)), side === 1 ? 108 : 95);
      // Place the pads in staggered groups so their blossoms never cover one another.
      const pads = spread < 70
        ? [[0.29, 20, 8, true], [0.68, 15, 6], [0.2, 9, 7], [0.8, 5, 8, true]]
        : [[0.13, 33, 8], [0.32, 26, 12, true], [0.14, 21, 9], [0.57, 19, 9],
          [0.39, 13, 7], [0.71, 11, 12, true], [0.16, 6, 11, side === 1], [0.88, 5, 8]];
      for (const [position, depth, size, bloom] of pads) {
        const dx = Math.round(spread * position);
        const x = side === 1 ? dx : columns - 1 - dx;
        const y = ctx.canvas.height - depth - (side === 1 ? 0 : Math.round((1 - position) * 9));
        for (let j = -2; j <= 3; j++) {
          const half = Math.round(size * Math.sqrt(1 - (j / 3.2) ** 2));
          const color = j === -2 ? 0x62949e : j < 0 ? 0x3c6381 : j < 2 ? 0x304771 : 0x17153b;
          ctx.fillStyle = css(color);
          ctx.fillRect(x - half, y + j, half * 2, 1);
          if (j === 0) {
            ctx.fillStyle = "#201737";
            ctx.fillRect(x, y, half, 1);
          }
        }
        if (bloom) {
          flower.forEach((line, dy) => [...line].forEach((c, j) => {
            if (c === ".") return;
            ctx.fillStyle = css(colors[c]);
            ctx.fillRect(x + j - 5, y + dy - 6, 1, 1);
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
    drawCloudBank(1, sunX * 0.76, extraSky + skyHeight * 0.51);
    drawCloudBank(-1, (columns - sunX) * 0.81, extraSky + skyHeight * 0.45);
    drawLand();
    drawCrag();
    drawCastle();
    drawBank();
    drawWater();
    drawSwallows();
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

  const drawBuilt = ([x, y, color]) => {
    const ctx = layers.bridge;
    ctx.fillStyle = css(color);
    ctx.fillRect(x, y, 1, 1);
    const depth = waterRow - 1 - y;
    const rx = x - ripple(depth);
    const wave = waveAt(rx, depth);
    const ry = waterRow + depth + Math.round((wave - 0.5) * Math.min(depth * 0.12, 5));
    if (rx < 0 || rx >= columns || ry >= rows) return;
    ctx.fillStyle = css(mix(underwater(color, depth), art[ry * columns + rx], 0.48 * wave));
    ctx.fillRect(rx, ry, 1, 1);
  };

  // All flags share a silhouette. A light check or cross distinguishes the two colors.
  const flagPixels = (index) => {
    const correct = marks[index];
    const [shade, cloth, highlight] = correct ? blueFlag : redFlag;
    const width = spacing < 12 ? 6 : 9;
    const left = Math.round(bridgeStart + (index + 0.5) * spacing - width / 2);
    const top = deckRow - (spacing < 12 ? 10 : 13);
    const pixels = [];
    for (let y = deckRow - 1; y >= top; y--) pixels.push([left, y, 0x492a4c]);
    pixels.push([left, top - 1, steel.G]);
    const mark = correct ? ["...#", "#.#.", ".#.."] : ["#.#", ".#.", "#.#"];
    for (let x = 1; x <= width; x++) {
      for (let y = 0; y < 6; y++) {
        if (x === width && (y === 2 || y === 3)) continue;
        const symbol = mark[y - 1]?.[x - Math.floor(width / 3)] === "#";
        const color = symbol ? 0xfff7d9 : y === 0 ? highlight : y >= 4 || x === 1 ? shade : cloth;
        pixels.push([left + x, top + y, color]);
      }
    }
    return pixels;
  };

  // Two answers share one arch. Round the boundaries once so adjacent sections meet.
  const sectionPixels = (index) => {
    const from = Math.round(bridgeStart + index * spacing);
    const to = Math.round(bridgeStart + (index + 1) * spacing);
    const center = index % 2 ? from : to;
    const radius = to - from - halfPier();
    const archHeight = Math.min(radius, waterRow - deckRow - 10);
    const pixels = [];
    for (let x = from; x < to; x++) {
      const t = Math.abs(x + 0.5 - center) / radius;
      const bottom = t >= 1 ? waterRow : deckRow + 6 + Math.round(archHeight * (1 - Math.sqrt(1 - t * t)));
      for (let y = deckRow; y < bottom; y++) {
        const color = bridgeStone(x, y, bottom);
        const order = (waterRow - (y - (y % 4))) * 1.2 + ((x - from) / spacing) * 26 + random(x >> 3, y >> 2) * 8;
        pixels.push([x, y, color, order]);
      }
    }
    pixels.sort((a, b) => a[3] - b[3]);
    return pixels.concat(flagPixels(index));
  };

  // Candles are lit window by window once the knight arrives.
  const windowPixels = () => {
    const ordered = [...windows].sort((a, b) => random(...a) - random(...b));
    return ordered.flatMap(([left, top, width, height]) => (
      Array.from({ length: width * height }, (_, i) => [left + (i % width), top + Math.floor(i / width), candle])
    )).concat(towerLights).filter(([x, y]) => x < columns && art[y * columns + x] === glass);
  };

  const buildUpTo = (count) => {
    for (; building.done < count; building.done++) drawBuilt(building.pixels[building.done]);
  };
  const finishBuilding = () => {
    if (!building) return;
    buildUpTo(building.pixels.length);
    if (building.section) built++;
    building = undefined;
  };
  const drawBridge = () => {
    layers.bridge.clearRect(0, 0, columns, rows);
    for (let i = 0; i < built; i++) sectionPixels(i).forEach(drawBuilt);
    if (arrived) windowPixels().forEach(drawBuilt);
  };

  // ---------- Knight and water ----------

  const columnAt = (position) => {
    // Leave enough room on the built section for both of the knight's feet.
    const start = bridgeStart - 9;
    if (position >= steps) return lerp(castleLeft - 9, castleLeft + 18, position - steps);
    return start + spacing * position;
  };

  const sprite = document.getElementById("knight").getContext("2d");
  sprite.canvas.width = knightWidth + capeRoom;
  sprite.canvas.height = knightHeight;

  const drawSprite = (time, moving) => {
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
  };

  const drawKnight = (time, moving) => {
    drawSprite(time, moving);
    const x = columnAt(place);
    const left = Math.round(x - 16) - capeRoom;
    const feet = deckRow + 1;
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
      ctx.globalAlpha = (shine - 0.35) * 0.42;
      ctx.fillRect(x + Math.round(shine * 2), y, width, 1);
    }
    ctx.globalAlpha = 1;
    drawRipples(now);
    drawKnight(now / 1000, Boolean(walk?.start) && !calm.matches);
    for (const [x, y, phase] of sparkles) {
      const shine = calm.matches ? 1 : Math.sin(now / 370 + phase);
      ctx.fillStyle = css(shine > 0 ? steel.Y : steel.G);
      const arm = shine > 0.45 ? 1 : 0;
      ctx.fillRect(x - arm, y, 1 + 2 * arm, 1);
      ctx.fillRect(x, y - 2 * arm, 1, 1 + 4 * arm);
    }
  };

  // ---------- Banner ----------

  // The title and score use the same pixel lettering.
  const grand = { font: '57px "Jacquard 24"', leading: 40, ascent: 35, descent: 8 };
  const large = { font: '43px "Jacquard 24"', leading: 30, ascent: 26, descent: 6 };
  const medium = { font: '34px "Jacquard 24"', leading: 24, ascent: 21, descent: 5 };
  const compactScore = { font: '28px "Jacquard 24"', leading: 20, ascent: 17, descent: 5 };
  const small = { font: '21px "Jacquard 12"', leading: 15, ascent: 13, descent: 4 };

  const drawResultFrame = (ctx, center, top, height, compact, maxWidth) => {
    const perfect = banner.score === steps;
    const size = compact ? 10 : 13;
    const bottom = top + height;
    const half = Math.min(Math.floor(maxWidth / 2) - 3, compact ? 59 : 94);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `700 ${size}px Grenze, Georgia, serif`;
    ctx.lineJoin = "round";
    ctx.lineWidth = compact ? 1.5 : 1.75;
    ctx.strokeStyle = "#311d50";
    const label = (text, y, color, width) => {
      ctx.fillStyle = color;
      ctx.strokeText(text, center, y, width);
      ctx.fillText(text, center, y, width);
    };
    label("Journey Complete", top - (compact ? 4 : 6), "#fff1cf", half * 2 - 12);
    label(`${banner.accuracy}% Accuracy · ${banner.time}`, bottom + size + 2, "#fff8dc", half * 2);

    // A gold rule on each side of the heading, tipped with a faceted diamond.
    const axis = Math.floor(center);
    const inset = Math.min(half - 3, Math.ceil(ctx.measureText("Journey Complete").width / 2) + 5);
    const mid = top - Math.round(size / 2) - (compact ? 3 : 5);
    for (const side of [-1, 1]) {
      const x = axis + side * half;
      ctx.fillStyle = "#633860";
      ctx.fillRect(x, mid, -side * (half - inset), 2);
      ctx.fillStyle = "#fac16e";
      ctx.fillRect(x, mid, -side * (half - inset), 1);
      for (let i = -2; i <= 2; i++) {
        const r = 2 - Math.abs(i);
        ctx.fillStyle = i <= 0 ? "#ffeb9c" : "#e78a50";
        ctx.fillRect(x - r, mid + i, r * 2 + 1, 1);
      }
      if (perfect) sparkles.push([x - side * 4, top + 6, side], [x, bottom - 4, side * 3]);
    }
    if (perfect) {
      const crown = ["......Y......", "Y....YGY....Y", "GY..YGGGY..YG", "GGYYGGGGGYYGG", ".GGGGGbGGGGG.", ".gGGGGGGGGGg.", ".YYYYYYYYYYY."];
      const x = axis - 6;
      const y = top - size - (compact ? 12 : 15);
      crown.forEach((row, dy) => [...row].forEach((c, dx) => {
        if (c === ".") return;
        ctx.fillStyle = css(steel[c]);
        ctx.fillRect(x + dx, y + dy, 1, 1);
      }));
    }
    ctx.restore();
  };

  const drawBanner = () => {
    sparkles = [];
    if (!banner || !size) return;
    const result = banner !== "title";
    const bannerLines = result ? [`${banner.score} of ${steps}`] : ["Hearo's", "Journey"];
    const plan = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    // Center on the screen. The sky is wider above the gatehouse, up to the stair tower.
    const center = holder.clientWidth / (2 * cell);
    const clearWidth = 2 * (castleLeft - center - 5);
    const maxWidth = Math.min(castleLeft - 5, clearWidth + 66);
    const compact = maxWidth < 180 || sunY - sunRadius < 76;
    let skyRoom = sunY - sunRadius - 3;
    let introRoom = 0;
    if (!result) {
      intro.hidden = false;
      intro.style.maxWidth = `${Math.floor(maxWidth * cell)}px`;
      introRoom = Math.ceil(intro.offsetHeight / cell) + 5;
      if (clearWidth * cell < intro.scrollWidth) skyRoom = Math.min(skyRoom, gateTop - 2);
    } else if (clearWidth < (compact ? 85 : 110)) {
      skyRoom = Math.min(skyRoom, gateTop - 2);
    }
    const crownRoom = banner.score === steps ? 10 : 0;
    const padding = compact ? 14 : 19;
    const highest = result ? Math.max(17, skyRoom - padding * 2 - crownRoom) : skyRoom - introRoom - 3;
    const styles = result ? [[grand, 1], [large, 1], [medium, 1], [compactScore, 1], [small, 1]] : [
      [large, 2, true], [large, 1, true], [medium, 1, true], [compactScore, 1, true],
      [large, 1, false], [medium, 1, false], [small, 1, true], [small, 1, false],
    ];
    const options = styles.map(([type, zoom, joined]) => {
      const lines = joined ? [bannerLines.join(" ")] : bannerLines;
      plan.font = type.font;
      const width = Math.ceil(Math.max(...lines.map((line) => plan.measureText(line).width))) + 2;
      const height = type.ascent + type.descent + type.leading * (lines.length - 1);
      return { type, zoom, lines, width, height };
    });
    const { type, zoom, lines, width, height } = options.find((o) => o.width * o.zoom <= maxWidth && o.height * o.zoom <= highest) ?? options.at(-1);

    plan.canvas.width = width;
    plan.canvas.height = height;
    plan.font = type.font;
    lines.forEach((line, i) => {
      plan.fillText(line, Math.round((width - plan.measureText(line).width) / 2), type.ascent + i * type.leading);
    });
    const { data } = plan.getImageData(0, 0, width, height);
    const filled = (x, y) => x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 127;

    const ctx = layers.banner;
    const left = Math.round(center - width * zoom / 2);
    const top = result ? padding + crownRoom + Math.max(0, Math.round((highest - height) / 2)) :
      Math.round(clamp((skyRoom - height * zoom - introRoom) / 2, 2, 60));
    if (!result) intro.style.top = `${(top + height * zoom + 5) * cell}px`;
    // Use a sharper backing canvas for the small labels. Keep the score on the art grid.
    const scale = result ? Math.min(4, Math.round(cell * devicePixelRatio)) : 1;
    ctx.canvas.width = columns * scale;
    ctx.canvas.height = (top + height * zoom + padding + 3) * scale;
    ctx.scale(scale, scale);
    if (result) drawResultFrame(ctx, center, top, height, compact, maxWidth);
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
    if (!size) return;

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
    if (!width) {
      size = "";
      drawSprite(0, false);
      return;
    }
    const stage = shore.offsetTop + shore.offsetHeight;
    if (size === `${width},${height},${stage}`) return;
    size = `${width},${height},${stage}`;

    const ratio = devicePixelRatio || 1;
    const ideal = clamp(Math.sqrt((width / 440) * (stage / 175)), 2, 8);
    // Keep room for all ten flags and the tower even on narrow or shallow screens.
    const maxCell = Math.floor(Math.min(width / 160, stage / 108) * ratio);
    cell = clamp(Math.round(Math.round(ideal) * ratio), 1, Math.max(1, maxCell)) / ratio;
    columns = Math.ceil(width / cell);
    rows = Math.ceil(height / cell);
    const stageRows = Math.floor(stage / cell);
    skyHeight = stageRows - clamp(Math.round(stageRows * 0.17), 12, 34);
    deckRow = skyHeight - clamp(Math.round(stageRows * 0.19), 23, 40);
    castleLeft = Math.round(columns - clamp(columns * 0.35, 66, 142));
    bridgeStart = Math.round(clamp(columns * 0.08, 20, 38)) + 9;
    spacing = (castleLeft - bridgeStart) / steps;

    // Reserve sky for the opening and results on short screens. Slide it out of
    // view during play so the knight and castle keep their size and alignment.
    extraSky = Math.max(0, Math.min(145, Math.ceil(342 / cell)) - deckRow);
    holder.style.setProperty("--sky-offset", `${-extraSky * cell}px`);
    rows += extraSky;
    waterRow = skyHeight + extraSky;
    deckRow += extraSky;

    for (const { canvas } of Object.values(layers)) {
      canvas.width = columns;
      canvas.height = rows;
      canvas.style.width = `${columns * cell}px`;
    }
    finishBuilding();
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

  // Pan only when changing screens. A resize should redraw directly at the new position.
  const pan = (playing) => {
    if (!extraSky || calm.matches) return;
    const from = playing ? "none" : "translateY(var(--sky-offset))";
    for (const { canvas } of [layers.backdrop, layers.bridge, layers.actors]) {
      canvas.animate([{ transform: from }, {}], { duration: 450, easing: "ease" });
    }
  };

  return {
    // Resolves when the last bridge is gone and the knight is back at the start.
    async begin() {
      playStart = 0;
      intro.hidden = true;
      pan(true);
      fade("banner", 0);
      banner = null;
      sparkles = [];
      if (built) await Promise.all([fade("bridge", 0), fade("actors", 0)]);
      marks = [];
      built = 0;
      building = walk = undefined;
      place = 0;
      arrived = false;
      drawBridge();
      fade("bridge", 1);
      fade("actors", 1);
      wake();
    },
    buildStep(correct) {
      finishBuilding();
      marks.push(correct);
      building = { pixels: sectionPixels(built), done: 0, duration: 900, section: true };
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
    showResult(score, accuracy, time) {
      banner = { score, accuracy, time };
      drawBanner();
      pan(false);
      fade("banner", 1);
    },
    async open() {
      layout();
      const resize = new ResizeObserver(layout);
      resize.observe(holder);
      resize.observe(shore);
      await Promise.allSettled([large.font, small.font, "500 19px Grenze"].map((font) => document.fonts.load(font)));
      if (banner === undefined) {
        banner = "title";
        drawBanner();
        fade("banner", 1);
      }
    },
  };
})();
