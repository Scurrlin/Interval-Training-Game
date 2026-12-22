// The pixel-art landscape: a knight, a lake and a castle, all drawn in code.
// Each answer builds half of a stone arch and raises one flag.
const scene = (() => {
  // The standards, flags and crown share the knight's blue and gold.
  const steel = { b: 0x233590, B: 0x235ded, C: 0x62c9ff, g: 0xa75954, G: 0xffb954, Y: 0xffed9a };
  const blueFlag = [0x203b96, 0x235ded, 0x76cfff];
  const redFlag = [0x8c244a, 0xd63155, 0xff8590];

  // ---------- Palettes, dark to light ----------

  const sky = [0x524a98, 0x8c75c3, 0xd897cd, 0xffb6b9, 0xffd599, 0xffe1b2];
  const cloud = [0x67488c, 0x805ba2, 0x9b73bc, 0xbd7ebd, 0xe992bc, 0xffb6bf, 0xffd5b5];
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

  let cell; // Size of one art pixel in CSS pixels.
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
  const dither = (x, y) => bayer[(y & 3) * 4 + (x & 3)] / 16 - 0.47;
  const pick = (palette, value, x, y, spread = 0.7) => {
    const threshold = dither(x, y) * spread;
    return palette[clamp(Math.floor(value * palette.length + threshold), 0, palette.length - 1)];
  };

  const mix = (a, b, t) => {
    const red = Math.round(lerp(a >> 16, b >> 16, t));
    const green = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
    const blue = Math.round(lerp(a & 255, b & 255, t));
    return (red << 16) | (green << 8) | blue;
  };
  const css = (color) => `#${color.toString(16).padStart(6, "0")}`;

  // Water shows whatever is above it, upside down, shifted by ripples and darker with depth.
  const lakeColor = (depth) => mix(deepWater[0], deepWater[1], Math.min(depth / 192, 1));
  const underwater = (color, depth, deep = lakeColor(depth)) =>
    mix(color, deep, Math.min(1, 0.32 + depth * 0.003));
  const ripple = (depth) => Math.round(Math.sin(depth * 0.65) * (1.2 + depth * 0.02) + Math.sin(depth * 0.185) * 1.6);
  const waveWidth = 20;
  const waveAt = (x, depth) => noise(x / waveWidth + 3, depth * 0.55);

  // ---------- Background ----------

  let art; // The finished background, one number per pixel
  const paint = (x, y, color) => {
    if (x >= 0 && x < columns && y >= 0 && y < rows) art[y * columns + x] = color;
  };
  const block = (left, top, width, height, color) => {
    for (let y = top; y < top + height; y++) for (let x = left; x < left + width; x++) paint(x, y, color);
  };

  const masonry = (x, y) => {
    const row = Math.floor(y / 8);
    const shifted = x + (row % 2) * 8;
    const joint = shifted % 16;
    if (y % 8 === 7 || joint === 15) return stone[1];
    const tone = random(Math.floor(shifted / 16), row);
    if (y % 8 === 0 || joint === 0) return tone > 0.35 ? stone[4] : stone[3];
    if (y % 8 === 6 || joint === 14) return tone > 0.35 ? stone[2] : stone[1];
    return tone > 0.3 ? stone[3] : stone[2];
  };

  // The same coping stones and shadow run across both landings and all five arches.
  const coping = [stone[4], stone[3], stone[3], stone[2], stone[1], stone[0]];
  const halfPier = () => clamp(Math.round(spacing * 0.2), 4, 12);
  const bridgeStone = (x, y) => {
    if (y === waterRow - 1) return stone[0];
    if (y === waterRow - 2) return stone[4];
    if (y >= waterRow - 8) return stone[1];
    return coping[y - deckRow] ?? masonry(x, y - deckRow - coping.length);
  };

  let sunX, sunY, sunRadius;

  const drawSky = () => {
    sunX = Math.round(castleLeft * 0.61);
    sunY = extraSky + Math.round(skyHeight * 0.64);
    sunRadius = Math.round(Math.min(skyHeight * 0.125, columns * 0.078, 60));

    // Cache the palette for each band of the sky and halo before painting the pixels.
    const bands = Array.from({ length: 49 }, (_, i) => {
      const band = i / 9.75;
      const tone = mix(sky[Math.floor(band)], sky[Math.ceil(band)], band % 1);
      return Array.from({ length: 17 }, (_, j) => mix(tone, 0xffdbad, j / 16));
    });
    const curve = Array.from({ length: columns }, (_, x) => (Math.abs(x - sunX) / 2) ** 1.3 * 0.024);
    for (let y = 0; y < waterRow; y++) {
      const dy = (y - sunY) / sunRadius;
      const sun = mix(0xfff9d5, 0xffebaf, clamp(dy, 0, 1));
      const band = y * (bands.length - 1) / waterRow;
      for (let x = 0; x < columns; x++) {
        const dx = (x - sunX) / sunRadius;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance <= 1) {
          paint(x, y, sun);
          continue;
        }
        const grain = dither(x, y);
        const glow = Math.max(0, 1 - distance / 3.5);
        const tones = bands[Math.max(0, Math.floor(band + grain * 0.65))];
        let color = tones[Math.round(glow * glow * 16 + grain * 0.8)];
        // Long, tapering bands of high cloud around the sun.
        const arc = y * 0.5 + curve[x];
        const ribbon = noise(x * 0.0085 + 8, arc * 0.14) + noise(x * 0.0185, arc * 0.5) * 0.16;
        if (ribbon > 0.8) {
          const light = Math.ceil((ribbon - 0.8) * 15);
          color = mix(color, y < sunY * 0.65 ? 0xef99cb : 0xffadac, light * 0.135);
        }
        paint(x, y, color);
      }
    }
  };

  // Each row of billows overlaps the one behind it. Distances run from the shore toward the sun.
  const drawCloudBank = (side, span, base) => {
    const height = Math.min(skyHeight * 0.23, span * 0.42);
    const row = (shade, billows) => {
      // Center, half-width, rise and drop. Stagger the lower lobes as well as the tops.
      for (const [center, radius, rise, drop] of billows) {
        const r = span * radius;
        const cx = span * center;
        const lift = height * rise * (0.9 + random(center * 100, side) * 0.2);
        const crown = Math.min(r, height * radius * 3.6, lift);
        const belly = Math.min(r, height * radius * 5);
        for (let dx = Math.max(0, Math.ceil(cx - r)); dx <= cx + r; dx++) {
          const x = side === 1 ? dx : columns - 1 - dx;
          const t = (dx - cx) / r;
          const arc = Math.sqrt(Math.max(0, 1 - t * t));
          const top = Math.round(base - lift + crown * (1 - arc));
          const bottom = Math.round(base + height * drop - belly * (1 - arc));
          // The warm rim wraps around the sunward side and fades under each lobe.
          const facing = smooth(clamp(t + 1, 0.05, 1));
          const light = (0.1 + (t + 1) ** 2 * 0.24) * facing;
          const above = crown * light * (0.65 + noise(dx * 0.065, shade));
          const below = height * drop * (0.12 * facing + light * 0.45);
          for (let y = top; y < bottom; y++) {
            const edge = Math.min((y - top + 0.35) / above, (bottom - y - 0.5) / below) + dither(x, y) * 0.038;
            const lit = edge < 0.16 ? 3 : edge < 0.48 ? 2 : edge < 1 ? 1 : 0;
            paint(x, y, cloud[shade + lit]);
          }
        }
      }
    };
    row(3, [
      [0, 0.14, 0.74, 0.14], [0.17, 0.17, 1, 0.16], [0.305, 0.07, 0.8, 0.1], [0.38, 0.08, 0.62, 0.08],
      [0.45, 0.045, 0.47, 0.06], [0.57, 0.12, 0.62, 0.11], [0.65, 0.085, 0.47, 0.07], [0.74, 0.05, 0.32, 0.09],
      [0.82, 0.095, 0.25, 0.07], [0.88, 0.05, 0.17, 0.15], [0.935, 0.055, 0.12, 0.095],
    ]);
    row(1, [
      [0.02, 0.16, 0.81, 0.21], [0.15, 0.075, 0.65, 0.19], [0.23, 0.11, 0.55, 0.25], [0.34, 0.065, 0.34, 0.2],
      [0.43, 0.09, 0.38, 0.31], [0.52, 0.045, 0.26, 0.15], [0.58, 0.085, 0.24, 0.27], [0.67, 0.054, 0.17, 0.11],
      [0.735, 0.076, 0.16, 0.24], [0.82, 0.052, 0.09, 0.14],
    ]);
    row(0, [
      [0, 0.1, 0.4, 0.29], [0.14, 0.12, 0.27, 0.45], [0.25, 0.053, 0.16, 0.28],
      [0.32, 0.08, 0.19, 0.38], [0.4, 0.05, 0.12, 0.18],
    ]);
  };

  const drawFir = (x, base, height) => {
    // The lit edge of each tier faces the setting sun.
    block(x - 2, base - 11, 5, 12, forest[0]);
    for (let i = 0; i < height - 4; i++) {
      const tier = (i % 9) / 8;
      const half = Math.floor(i * (0.14 + tier * 0.16));
      for (let dx = -half; dx <= half; dx++) {
        const light = 0.41 - dx / (half + 1) * 0.39 - tier * 0.22 + random(x + dx, i >> 1) * 0.16;
        const tip = tier === 1 && Math.abs(dx) > 1 && random(x + dx, i) > 0.54;
        block(x + dx, base - height + i, 1, tip ? 2 : 1, pick(forest, light, x + dx, i, 0.15));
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
          // Offset short leaf clusters so the light breaks over the crown.
          const leaf = random((px + (py >> 1)) >> 1, py >> 1);
          const edge = dx * dx + dy * dy + leaf * 0.32;
          if (edge >= 1.1) continue;
          const light = 0.54 - dx * 0.23 - dy * 0.38 + (leaf - 0.5) * 0.32;
          paint(px, py, pick(palette, light - shade, px, py, 0.22));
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
        const edge = Math.round(half + (noise(y * 0.14, peak) - 0.5) * Math.min(half, 6));
        const ridge = half * (0.3 + (noise(y * 0.095, peak + 4) - 0.5) * 0.4);
        for (let dx = -edge; dx <= edge; dx++) {
          const x = peak - side * dx;
          const lit = dx > ridge;
          const run = dx - (lit ? 0.7 : -0.5) * half;
          const fold = noise(run * 0.11, peak + y * 0.025);
          const seam = noise(run * 0.34, peak + y * 0.085);
          const snow = t < 0.1 + fold ** 2 * 0.25 + seam * 0.075;
          const sunlit = snow ? 0xffe1b2 : fold + seam * 0.2 > 0.68 ? 0xffb29f : 0xec96aa;
          const shaded = snow ? 0xe7acc8 : fold + seam * 0.2 > 0.76 ? 0xb57bab : 0x9568a6;
          const color = lit ? sunlit : shaded;
          const haze = clamp(t * 0.72 + fold * 0.14 + dither(x, y) * 0.06, 0, 1);
          paint(x, foot - h + y, mix(color, 0xe59bb3, Math.floor(haze * 8) / 8));
        }
      }
    }
  };

  const drawLand = () => {
    // A distant ridge continues behind both slopes, through the haze under the sun.
    for (let x = 0; x < columns; x++) {
      const top = extraSky + Math.round(skyHeight * (0.77 + clouds(x * 0.0175, 6) * 0.11));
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
        const ridge = 0.5 + smooth(side) * 0.48 + (clouds(x * 0.011, i + 7) - 0.5) * 0.75;
        const top = Math.round(waterRow - 4 - height * skyHeight * ridge);
        if (i === ridges.length - 1) treeline[x] = top;
        for (let y = top; y < waterRow; y++) {
          const face = noise((x + (i ? -1 : 1) * (y - top) * 0.54) * 0.045, i + 13);
          const haze = (y - top) / (waterRow - top);
          paint(x, y, mix(dark, light, Math.round((haze * 0.6 + face * 0.4) * 5) / 5));
        }
      }
    });
    // A few tiered branches are enough to read as firs at this distance.
    for (let x = 0; x < columns; x += 4 + Math.floor(random(x, 11) * 5)) {
      const top = treeline[x];
      const height = Math.round(4 + noise(x * 0.03, 15) * 14 + random(x, 4) * 8);
      for (let j = 0; j < height; j++) {
        const half = Math.floor(j * (0.17 + (j % 5) * 0.04));
        block(x - half, top - height + j + 1, 2 * half + 1, 1, ridges[1][0]);
      }
    }
  };

  const drawSwallows = () => {
    for (const [dx, dy] of [[-1.65, -0.4], [-1.25, -0.17], [-1.05, -0.62], [1.6, 0.28], [1.9, 0.07]]) {
      const x = sunX + Math.round(sunRadius * dx);
      const y = sunY + Math.round(sunRadius * dy);
      // A forked silhouette with lifted wingtips.
      for (const side of [-1, 1]) {
        const wing = side * dx > 0 ? 3 : 4;
        for (let i = 1; i <= wing; i++) {
          const lift = i === 1 ? 1 : i === wing ? 3 : 2;
          block(x + side * i, y - lift, 1, i === wing ? 1 : 2, slate[1]);
        }
      }
      block(x, y, 1, 2, slate[0]);
    }
  };

  const drawCrag = () => {
    for (let x = castleLeft; x < columns; x++) {
      for (let y = deckRow; y < waterRow; y++) {
        const ledge = clouds(x * 0.055 + y * 0.025, y * 0.14) * 1.25 - 0.12;
        const crack = noise(x * 0.21 + y * 0.07, y * 0.055) < 0.2 ? -0.25 : 0;
        paint(x, y, pick(cliff, ledge + crack - ((y - deckRow) / (waterRow - deckRow)) * 0.12, x, y, 0.5));
      }
    }
    // Low clusters rooted in the rock, with gaps of bare stone between them.
    for (let x = castleLeft + 28; x < columns; x += 34 + Math.floor(random(x, 3) * 28)) {
      const base = waterRow - 2 - Math.floor(random(x, 8) * 10);
      drawBush(x, base, 12 + random(x, 7) * 10, leaves, 0.12);
      drawBush(x + 14, base + 2, 8 + random(x, 6) * 8, leaves, 0.2);
    }

    // The gatehouse rests on a stone abutment, flush with the final arch.
    for (let y = deckRow; y < waterRow; y++) {
      const depth = y - deckRow;
      const width = halfPier() + Math.max(0, 4 - Math.floor(depth / 8)) * 4;
      for (let x = castleLeft; x < castleLeft + width; x++) {
        paint(x, y, bridgeStone(x, y));
      }
    }
    coping.forEach((color, i) => block(castleLeft, deckRow + i, 74, 1, color));
  };

  // Blossom clusters follow the forks of the branches. The lightest petals catch the sun.
  const drawBlossoms = (top) => {
    const colors = [...blossom, 0xfff1cf];
    const canopy = [
      "343..3..........................................",
      "3433.333..33....................................",
      "3322335433443.33................................",
      "23323445433433443..3............................",
      "333222443332223333343...........................",
      "2333332333323233543333..........................",
      "232333333322234534332233........................",
      "2223223232223334433332432......3................",
      "2112221112223233332344332....3443...............",
      "11211223212222323323443223..335333..............",
      "21112333332122322232222322234333433343..........",
      "10123443543321212122322344333423332333..........",
      "101234524433321112212443533322333344322.........",
      "1233334433223332101223333333223322243211........",
      "2333333323222443111334433322234222322121........",
      "334533223233343212354343322233334312110...3.....",
      "34433322223222112233453323543221310110..3343....",
      "3333232221231101123333323443221210..33345333....",
      "32232221210101021223223233322110..23443343323...",
      "2221222110.0..3234332222333210..3334343323332...",
      "212211210..3332335432222122110.23345332222320...",
      "1213210..33344323333231112210.23333322212110....",
      "101011.335434322122232110110..23322210110.......",
      "0..1023434533322112110..00....2122110...........",
      "333.333333322210.010..........11010.............",
      "354333422222310...............0.................",
      "33334432221210..................................",
      "233323211010....................................",
      "22122210........................................",
      "110210..........................................",
      "0100............................................",
    ];
    // Round the corners of the painted clusters on the fine grid. Keep the gaps
    // between branches open and let highlights follow the outer petals.
    canopy.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === ".") return;
      for (const v of [0, 1]) {
        const neighbor = canopy[y + v * 2 - 1]?.[x];
        for (const u of [0, 1]) {
          const side = row[x + u * 2 - 1];
          const corner = side === neighbor && side !== "." && side !== undefined;
          const petal = corner ? side : c;
          const highlight = !v && c === "4" && neighbor === "3" && u;
          paint(2 * x + u, top + 2 * y + v, colors[highlight ? 5 : petal]);
        }
      }
    }));
  };

  const drawBank = () => {
    const edge = bridgeStart;
    // Overhanging cherry boughs frame the knight without obscuring his silhouette.
    const crown = deckRow - Math.min(116, Math.floor(deckRow * 0.64));
    const branch = (x, y, endX, endY, thick, bend) => {
      const length = Math.max(Math.abs(endX - x), Math.abs(endY - y));
      for (let i = 0; i <= length; i++) {
        const t = i / length;
        const bow = Math.sin(t * Math.PI) * bend;
        const px = Math.round(lerp(x, endX, t) + bow);
        const py = Math.round(lerp(y, endY, t) - bow);
        const w = Math.max(1, Math.round(thick * (1 - t * 0.65)));
        block(px, py, w, w, 0x301d45);
        block(px + w - 2, py, 2, Math.ceil(w / 2), 0x763962);
      }
    };
    if (edge > 60 && deckRow - extraSky > 168) {
      branch(-10, deckRow, 10, crown + 42, 22, 6);
      branch(12, crown + 46, 2, crown + 2, 12, -6);
      branch(10, crown + 44, 50, crown + 20, 12, 6);
      branch(40, crown + 22, 76, crown + 10, 6, 2);
      branch(26, crown + 30, 34, crown - 6, 8, -4);
      branch(52, crown + 16, 68, crown - 2, 6, -4);
      drawBlossoms(crown - 34);
    }
    for (let x = 0; x < edge - 32; x += 10) drawBush(x, deckRow + 4, 12 + random(x, 1) * 12);
    for (let y = deckRow; y < waterRow; y++) {
      for (let x = 0; x < edge; x++) {
        paint(x, y, bridgeStone(x, y));
      }
    }
    for (let x = 0; x < edge - 8; x += 12) {
      drawBush(x, waterRow, 10 + random(x, 12) * 10);
      if (x < edge - 28) drawBush(x, deckRow + 8, 10 + random(x, 8) * 12, x % 24 ? blossom : leaves);
    }
  };

  const drawWater = () => {
    const lake = rows - waterRow;
    // Reuse the two ends of each wave while shading its crest.
    const blend = Array.from({ length: waveWidth }, (_, i) => smooth(i / waveWidth));
    for (let depth = 0; depth < lake; depth++) {
      const y = waterRow + depth;
      const offset = ripple(depth);
      const fade = 1 - smooth(Math.min(1, depth / 172));
      const spread = sunRadius * 0.8 + depth * 0.36;
      const panel = clamp((depth - 24) / 70, 0, 1);
      const deep = lakeColor(depth);
      const bend = Math.min(depth * 0.36, 28);
      let leftWave;
      let rightWave = waveAt(0, depth);
      for (let x = 0; x < columns; x++) {
        if (x % waveWidth === 0) {
          leftWave = rightWave;
          rightWave = waveAt(x + waveWidth, depth);
        }
        const wave = lerp(leftWave, rightWave, blend[x % waveWidth]);
        const above = Math.max(0, waterRow - 1 - depth + Math.round((wave - 0.5) * bend));
        const across = clamp(x + offset + Math.round((wave - 0.5) * 10), 0, columns - 1);
        let color = underwater(art[above * columns + across], depth, deep);
        // Distant hills merge into the water more quickly than the nearby banks.
        const distanceToBank = Math.min(x - bridgeStart, castleLeft - x);
        const haze = clamp(distanceToBank / 40, 0, 1) * Math.min(depth / 48, 1);
        if (fade && haze) color = mix(color, deepWater[0], 0.38 * haze * fade);
        // Small wave crests break the reflected sun into a path of warm light.
        const distance = Math.abs(x - sunX + offset * 2) / spread;
        if (distance < 1 && fade) {
          const glow = (1 - smooth(distance)) * fade;
          color = mix(color, 0xff9eaa, glow * 0.42);
          if (wave > 0.5 + distance * 0.27) color = mix(color, 0xffdf99, glow * 0.82);
          if (wave > 0.79) color = mix(color, 0xfff3bf, glow);
        }
        if (wave > 0.78) color = mix(color, foam, (wave - 0.78) * 1.2);
        if (wave < 0.24) color = mix(color, 0x100f36, 0.24 - wave);
        const shade = 1 - Math.min(1, Math.abs(x / columns - 0.5) * 3);
        paint(x, y, mix(color, deepWater[1], 0.54 * panel * shade));
      }
    }
    glints = Array.from({ length: Math.round(columns / 8) }, (_, i) => ({
      x: Math.floor(random(i, 21) * columns),
      y: waterRow + 6 + Math.floor(random(i, 22) ** 1.5 * (lake - 8)),
      width: 2 + Math.floor(random(i, 23) * 12),
      phase: random(i, 24) * 20,
    }));
  };

  // Water lilies in the foreground, leaving the middle of the lake clear for play.
  const drawLilies = () => {
    const ctx = layers.lilies;
    ctx.canvas.height = 96;
    const flower = [
      "..........w..........",
      ".....p...pwp...p.....",
      ".....wp..www..pw.....",
      "..p..pwwpwwwpwwp..p..",
      "..wpppwwpwwwpwwpppw..",
      "..pwwrpwYwYwYwprwwp..",
      "pp.pwwrpYYYYYprwwp.pp",
      ".wwpprwwYGGGYwwrppww.",
      "..pwwpprrpYprrppwwp..",
      "...rppwwpppppwwppr...",
      ".....rrppwwwpprr.....",
      ".......rrrrrrr.......",
    ];
    const colors = { p: 0xff96b6, w: 0xffdad0, r: 0xba5289, Y: 0xffed95, G: 0xf39955 };
    for (const side of [1, -1]) {
      const spread = Math.min(Math.floor(columns * (side === 1 ? 0.24 : 0.21)), side === 1 ? 216 : 190);
      // Place the pads in staggered groups so their blossoms never cover one another.
      const pads = spread < 140
        ? [[0.29, 20, 8, true], [0.68, 15, 6], [0.2, 9, 7], [0.8, 5, 8, true]]
        : [[0.13, 33, 8], [0.32, 26, 12, true], [0.14, 21, 9], [0.57, 19, 9],
          [0.39, 13, 7], [0.71, 11, 12, true], [0.16, 6, 11, side === 1], [0.88, 5, 8]];
      for (const [position, depth, size, bloom] of pads) {
        const dx = Math.round(spread * position);
        const x = side === 1 ? dx : columns - 1 - dx;
        const y = ctx.canvas.height - depth * 2 - (side === 1 ? 0 : Math.round((1 - position) * 18));
        for (let j = -5; j <= 5; j++) {
          const half = Math.round(size * 2 * Math.sqrt(1 - (j / 5.6) ** 2));
          ctx.fillStyle = j === -5 ? "#82c7b8" : j < -2 ? "#558fa0" : j < 0 ? "#3c6381" : j < 4 ? "#304771" : "#17153b";
          ctx.fillRect(x - half, y + j, half * 2, 1);
          if (j === 0 || j === 1) {
            ctx.fillStyle = "#201737";
            ctx.fillRect(x + j * size, y + j, half - j * size, 1);
          }
        }
        if (bloom) {
          flower.forEach((line, dy) => [...line].forEach((c, j) => {
            if (c === ".") return;
            ctx.fillStyle = css(colors[c]);
            ctx.fillRect(x + j - 10, y + dy - 12, 1, 1);
          }));
        }
      }
    }
  };

  const drawBackdrop = () => {
    art = new Uint32Array(columns * rows);
    drawSky();
    for (let i = 0; i < columns * sunY / 2100; i++) {
      const x = Math.floor(random(i, 81) * columns);
      const y = 6 + Math.floor(random(i, 82) * sunY * 0.63);
      if (i % 8 === 1) {
        block(x - 3, y, 7, 1, 0xffd2dc);
        block(x, y - 5, 1, 11, 0xffd2dc);
        block(x - 1, y - 1, 3, 3, 0xfff8db);
      } else {
        const width = i % 3 ? 2 : 1;
        block(x, y, width, width, i % 3 ? 0xffefd9 : 0xe9b3de);
      }
    }
    drawCloudBank(1, sunX * 0.76, extraSky + skyHeight * 0.51);
    drawCloudBank(-1, (columns - sunX) * 0.81, extraSky + skyHeight * 0.45);
    drawLand();
    drawCrag();
    ({ windows, towerLights, gateTop } = drawCastle({
      columns, deckRow, extraSky, castleLeft, paint, block, random, drawFir, drawBush,
      wall, slate, steel, glass, leaves, blossom,
    }));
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
    const ry = waterRow + depth + Math.round((wave - 0.5) * Math.min(depth * 0.12, 10));
    if (rx < 0 || rx >= columns || ry >= rows) return;
    ctx.fillStyle = css(mix(underwater(color, depth), art[ry * columns + rx], 0.48 * wave));
    ctx.fillRect(rx, ry, 1, 1);
  };

  // A light check or cross sits in the center of each rectangular flag.
  const flagPixels = (index) => {
    const correct = marks[index];
    const [shade, cloth, highlight] = correct ? blueFlag : redFlag;
    // Leave room for the next pole even on the narrowest bridge.
    const width = spacing < 14 ? 10 : spacing < 24 ? 12 : 18;
    const left = Math.round(bridgeStart + (index + 0.5) * spacing - width / 2);
    const top = deckRow - (spacing < 24 ? 20 : 26);
    const pixels = [];
    for (let y = deckRow - 1; y >= top; y--) {
      pixels.push([left, y, 0x492a4c], [left + 1, y, 0x80506d]);
    }
    pixels.push([left, top - 1, steel.G], [left + 1, top - 1, steel.Y],
      [left, top - 2, steel.Y], [left + 1, top - 2, steel.G]);
    const mark = correct ? [
      ".......##", "......###", ".....###.", "##..###..", "######...", ".####....", "..##.....",
    ] : [
      "##...##", "###.###", ".#####.", "..###..", ".#####.", "###.###", "##...##",
    ];
    const markLeft = Math.floor((width - mark[0].length) / 2);
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < 12; y++) {
        const symbol = mark[y - 2]?.[x - markLeft] === "#";
        const color = symbol ? 0xfff7d9 : y === 0 ? highlight : y >= 10 || x === 0 ? shade : cloth;
        pixels.push([left + x + 2, top + y, color]);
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
    const archHeight = Math.min(radius, waterRow - deckRow - 20);
    const springLine = deckRow + 12 + archHeight;
    const pixels = [];
    for (let x = from; x < to; x++) {
      const t = Math.abs(x + 0.5 - center) / radius;
      const bottom = t >= 1 ? waterRow : deckRow + 12 + Math.round(archHeight * (1 - Math.sqrt(1 - t * t)));
      // Wedge-shaped facing stones follow the curve all the way to the pier.
      for (let y = deckRow; y < bottom; y++) {
        let color = bridgeStone(x, y);
        if (y >= deckRow + coping.length && y < springLine) {
          const v = (springLine - y) / archHeight;
          const rim = (Math.sqrt(t * t + v * v) - 1) * archHeight;
          if (rim < 6) {
            const angle = Math.atan2(t, v);
            const joint = Math.abs(Math.cos(angle * 6)) < 0.11;
            color = rim < 0.8 ? stone[0] : joint ? stone[1] : rim < 2 || rim > 5 ? stone[4] : stone[3];
          }
        }
        const order = (waterRow - (y - (y % 8))) * 0.6 + ((x - from) / spacing) * 26 + random(x >> 4, y >> 3) * 8;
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
    const start = bridgeStart - 18;
    if (position >= steps) return lerp(castleLeft - 18, castleLeft + 36, position - steps);
    return start + spacing * position;
  };

  const drawKnight = (time, moving) => {
    knight.draw(time, moving, calm.matches);
    const sprite = knight.canvas;
    const left = Math.round(columnAt(place)) - knight.anchor;
    const feet = deckRow + 2;
    const ctx = layers.actors;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < sprite.height; i++) {
      const depth = waterRow - feet + i;
      ctx.drawImage(sprite, 0, sprite.height - 1 - i, sprite.width, 1,
        left - ripple(depth), waterRow + depth, sprite.width, 1);
    }
    ctx.globalAlpha = 1;
    ctx.drawImage(sprite, left, feet - sprite.height);
  };

  // One ripple spreads across the lake below the knight as each note is struck.
  const drawRipples = (now) => {
    if (!playStart) return;
    const elapsed = (now - playStart) / 1000;
    const centerX = columnAt(place);
    const centerY = waterRow + 18;
    layers.actors.fillStyle = css(0xf5f4ec);
    for (const time of noteTimes) {
      for (const [delay, strength] of [[0, 1], [0.22, 0.6]]) {
        const t = (elapsed - time - delay) / rippleSeconds;
        if (t < 0 || t > 1) continue;
        const radius = 12 + 168 * (1 - (1 - t) ** 2);
        const count = Math.ceil(radius * 6);
        layers.actors.globalAlpha = (1 - t) * strength;
        let lastX, lastY;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2;
          const x = Math.round(centerX + Math.cos(angle) * radius);
          const y = Math.round(centerY + Math.sin(angle) * radius * 0.2);
          if (y > waterRow && (x !== lastX || y !== lastY)) layers.actors.fillRect(x, y, 2, 1);
          lastX = x;
          lastY = y;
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
      ctx.fillRect(x + Math.round(shine * 4), y, width, 1);
    }
    ctx.globalAlpha = 1;
    drawRipples(now);
    drawKnight(now / 1000, Boolean(walk?.start));
    for (const [x, y, phase] of sparkles) {
      const shine = calm.matches ? 1 : Math.sin(now / 370 + phase);
      ctx.fillStyle = css(shine > 0 ? steel.Y : steel.G);
      const arm = shine > 0.45 ? 2 : 0;
      ctx.fillRect(x - arm, y, 1 + 2 * arm, 1);
      ctx.fillRect(x, y - 2 * arm, 1, 1 + 4 * arm);
    }
  };

  // ---------- Banner ----------

  // The title and score use the same pixel lettering.
  const grand = { font: '114px "Jacquard 24"', leading: 80, ascent: 70, descent: 16 };
  const large = { font: '86px "Jacquard 24"', leading: 60, ascent: 52, descent: 12 };
  const medium = { font: '68px "Jacquard 24"', leading: 48, ascent: 42, descent: 10 };
  const compactScore = { font: '56px "Jacquard 24"', leading: 40, ascent: 34, descent: 10 };
  const small = { font: '42px "Jacquard 12"', leading: 30, ascent: 26, descent: 8 };

  const drawResultFrame = (ctx, center, top, height, compact, maxWidth) => {
    const perfect = banner.score === steps;
    const size = compact ? 20 : 26;
    const bottom = top + height;
    const half = Math.min(Math.floor(maxWidth / 2) - 6, compact ? 118 : 188);
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = `700 ${size}px Grenze, Georgia, serif`;
    ctx.lineJoin = "round";
    ctx.lineWidth = compact ? 3 : 3.5;
    ctx.strokeStyle = "#311d50";
    const label = (text, y, color, width) => {
      ctx.fillStyle = color;
      ctx.strokeText(text, center, y, width);
      ctx.fillText(text, center, y, width);
    };
    label("Journey Complete", top - (compact ? 8 : 12), "#fff1cf", half * 2 - 24);
    label(`${banner.accuracy}% Accuracy · ${banner.time}`, bottom + size + 4, "#fff8dc", half * 2);

    // A gold rule on each side of the heading, tipped with a faceted diamond.
    const axis = Math.floor(center);
    const inset = Math.min(half - 6, Math.ceil(ctx.measureText("Journey Complete").width / 2) + 10);
    const mid = top - Math.round(size / 2) - (compact ? 6 : 10);
    for (const side of [-1, 1]) {
      const x = axis + side * half;
      ctx.fillStyle = "#633860";
      ctx.fillRect(x, mid, -side * (half - inset), 4);
      ctx.fillStyle = "#fac16e";
      ctx.fillRect(x, mid, -side * (half - inset), 2);
      for (let i = -4; i <= 4; i++) {
        const r = 4 - Math.abs(i);
        ctx.fillStyle = i <= 0 ? "#ffeb9c" : "#e78a50";
        ctx.fillRect(x - r, mid + i, r * 2 + 1, 1);
      }
      if (perfect) sparkles.push([x - side * 8, top + 12, side], [x, bottom - 8, side * 3]);
    }
    if (perfect) {
      const crown = [
        "............Y............",
        "...........YYY...........",
        "Y.........YGGGY.........Y",
        "YY........YGGGY........YY",
        "YGYY.....YGGGGGY.....YYGY",
        "YGGGYY..YGGGYGGGY..YYGGGY",
        ".GGGGGYYGGGYBYGGGYYGGGGG.",
        ".GGGGGGGGGYBCBYGGGGGGGGG.",
        ".gGGGGGGGGGYBYGGGGGGGGGg.",
        "..gGGGGGGGGGYGGGGGGGGGg..",
        "..ggggggggggggggggggggg..",
        "..YYYYYYYYYYYYYYYYYYYYY..",
        "..GGGGGGGGGGGGGGGGGGGGG..",
        "..ggggggggggggggggggggg..",
      ];
      const x = axis - 12;
      const y = top - size - (compact ? 24 : 30);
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
    const clearWidth = 2 * (castleLeft - center - 10);
    const maxWidth = Math.min(castleLeft - 10, clearWidth + 132);
    const compact = maxWidth < 360 || sunY - sunRadius < 152;
    let skyRoom = sunY - sunRadius - 6;
    let introRoom = 0;
    if (!result) {
      intro.hidden = false;
      intro.style.maxWidth = `${Math.floor(maxWidth * cell)}px`;
      introRoom = Math.ceil(intro.offsetHeight / cell) + 10;
      if (clearWidth * cell < intro.scrollWidth) skyRoom = Math.min(skyRoom, gateTop - 4);
    } else if (clearWidth < (compact ? 170 : 220)) {
      skyRoom = Math.min(skyRoom, gateTop - 4);
    }
    const crownRoom = banner.score === steps ? 20 : 0;
    const padding = compact ? 28 : 38;
    const highest = result ? Math.max(34, skyRoom - padding * 2 - crownRoom) : skyRoom - introRoom - 6;
    const styles = result ? [[grand, 1], [large, 1], [medium, 1], [compactScore, 1], [small, 1]] : [
      [large, 2, true], [large, 1, true], [medium, 1, true], [compactScore, 1, true],
      [large, 1, false], [medium, 1, false], [small, 1, true], [small, 1, false],
    ];
    const options = styles.map(([type, zoom, joined]) => {
      const lines = joined ? [bannerLines.join(" ")] : bannerLines;
      plan.font = type.font;
      const width = Math.ceil(Math.max(...lines.map((line) => plan.measureText(line).width))) + 4;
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
    const filled = (x, y) => data[(y * width + x) * 4 + 3] > 127;

    const ctx = layers.banner;
    const left = Math.round(center - width * zoom / 2);
    const top = result ? padding + crownRoom + Math.max(0, Math.round((highest - height) / 2)) :
      Math.round(clamp((skyRoom - height * zoom - introRoom) / 2, 4, 120));
    if (!result) intro.style.top = `${(top + height * zoom + 10) * cell}px`;
    // Use a sharper backing canvas for the small labels. Keep the score on the art grid.
    const scale = result ? clamp(Math.round(cell * devicePixelRatio), 1, 2) : 1;
    ctx.canvas.width = columns * scale;
    ctx.canvas.height = (top + height * zoom + padding + 6) * scale;
    ctx.scale(scale, scale);
    if (result) drawResultFrame(ctx, center, top, height, compact, maxWidth);
    // Draw whole runs of pixels, first the dark outline and shadow, then the letters.
    for (const letters of [false, true]) {
      const grow = letters ? 0 : 2;
      for (let y = 0; y < height; y++) {
        ctx.fillStyle = letters ? (y % type.leading < type.ascent * 0.62 ? "#fff8dc" : "#ffd7aa") : "#311d50";
        for (let x = 0; x < width; x++) {
          if (!filled(x, y)) continue;
          const start = x;
          while (x + 1 < width && filled(x + 1, y)) x++;
          ctx.fillRect(left + start * zoom - grow, top + y * zoom - grow,
            (x - start + 1) * zoom + grow * 2, zoom + grow * 2 + (letters ? 0 : zoom * 2));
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
      knight.draw(0, false, calm.matches);
      return;
    }
    const stage = shore.offsetTop + shore.offsetHeight;
    if (size === `${width},${height},${stage}`) return;
    size = `${width},${height},${stage}`;

    const ratio = devicePixelRatio || 1;
    const ideal = clamp(Math.sqrt((width / 440) * (stage / 175)), 2, 8);
    // Keep the layout on whole device pixels. Each layout unit holds 2 × 2 art pixels.
    const maxUnit = Math.floor(Math.min(width / 160, stage / 108) * ratio);
    const unit = clamp(Math.round(Math.round(ideal) * ratio), 1, Math.max(1, maxUnit)) / ratio;
    cell = unit / 2;
    const layoutColumns = Math.ceil(width / unit);
    columns = 2 * layoutColumns;
    rows = 2 * Math.ceil(height / unit);
    const stageRows = Math.floor(stage / unit);
    skyHeight = 2 * (stageRows - clamp(Math.round(stageRows * 0.17), 12, 34));
    deckRow = skyHeight - 2 * clamp(Math.round(stageRows * 0.19), 23, 40);
    castleLeft = 2 * Math.round(layoutColumns - clamp(layoutColumns * 0.35, 66, 142));
    bridgeStart = 2 * (Math.round(clamp(layoutColumns * 0.08, 20, 38)) + 9);
    spacing = (castleLeft - bridgeStart) / steps;

    // Reserve sky for the opening and results on short screens. Slide it out of
    // view during play so the knight and castle keep their size and alignment.
    extraSky = Math.max(0, 2 * Math.min(145, Math.ceil(342 / unit)) - deckRow);
    holder.style.setProperty("--sky-offset", `${-extraSky * cell}px`);
    rows += extraSky;
    waterRow = skyHeight + extraSky;
    deckRow += extraSky;

    for (const [name, { canvas }] of Object.entries(layers)) {
      canvas.width = columns;
      // The banner and lilies occupy narrow strips and set their own heights.
      canvas.height = name === "banner" || name === "lilies" ? 1 : rows;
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
