// The traveler faces right. The anchor keeps his stance centered over the bridge.
const knight = (() => {
  const canvas = document.getElementById("knight");
  const ctx = canvas.getContext("2d");
  const anchor = 40;
  canvas.width = 70;
  canvas.height = 99;
  ctx.imageSmoothingEnabled = false;

  const colors = {
    K: "#241733", V: "#150f32", S: "#392952", D: "#534771", E: "#766b99",
    M: "#9993be", L: "#e2e3ee", H: "#fff9e9", W: "#ffffff", t: "#c3c3d9",
    b: "#233590", d: "#3345c1", B: "#235ded", c: "#3e97ff", C: "#62c9ff", I: "#ccf4ff",
    r: "#713747", g: "#aa5b44", o: "#db944d", G: "#ffd078", Y: "#ffed9a",
  };

  const frame = (rows, palette = colors) => {
    const image = document.createElement("canvas");
    image.width = rows[0].length;
    image.height = rows.length;
    const paint = image.getContext("2d");
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      paint.fillStyle = palette[pixel];
      paint.fillRect(x, y, 1, 1);
    }));
    return image;
  };

  // The winged helm, breastplate and tabard move together.
  const armor = frame([
    "....KK..................................",
    "....KHK.................................",
    "....KLHK................................",
    ".....KHHK...............................",
    "..KK.KLHHK........KKKKKK................",
    "..KHKKLHHHK.....KKMtLLHLKK..............",
    "..KLHKKLHHHK...KEMtLLHHWHLK.............",
    "...KLHHKLHHHKKKDEMtLLHHHWHLK............",
    "...KtLHHKLHHKKSDEMMttLLHLLtK............",
    "....KtLLHKgGYKSDgGYYtLLHLYGK............",
    ".....KKtLLoGYKSDKKKoGYLHYGKK............",
    ".......KKKgGgKSDbCIKKoGHGKIK............",
    "..........KKKKSDKcIWWKKHKWCK............",
    ".............KSDEKKCICKHKIKK............",
    ".............KSDEMMKKKMHLKLK............",
    "..............KSDEMMMttHHHLK............",
    "...............KSDEMKMtWHHK.............",
    "...............KKSDEMMtHHKK.............",
    "...............KbdKKEMtHKVK.............",
    "..............KbbdBVKKKKVVK...KKKKK.....",
    "..........KKbbdBBccCCCccBBdbKKtLHHLK....",
    "..........KSbbddBBccCcBgGGgBKMtLHWHLK...",
    "..........KSSDEMttLLHHHGCIGtKEMtLHHLK...",
    "...........KSDEMttLLHHHgGGgLKDEMtLLtK...",
    "...........KSDEMtLLHHHHHWHLtKgGYYYGoK...",
    "...........KSDEMtLLHHHHHWHLtMKDMtLLtK...",
    "...........KSDEMtLLHHHHHHHLtMKSEMttMK...",
    "...........KSDEMttLLHHHLHHLtMKgGYYGoK...",
    "...........KSDEMMttLLLLLHHLtMKKKKKKK....",
    "...........KSDDEMMttLLLtHHLtMK..........",
    "...........KSDDEMMMttttMHLttMK..........",
    "...........KSSDEEMMMMMMEHLtMEK..........",
    "...........KSSDDEEEEEEEDLtMMEK..........",
    "............KSDEMtLLLHHHHHLtK...........",
    "............KSDEMttLLLHHHHLtK...........",
    "............KSDEMMttLLLLHLtMK...........",
    ".............KSDEMttLLLtHLtK............",
    ".............KSSDDEEMMMELMEK............",
    "..............KSDEMtLLHHHHLK............",
    "..............KSDEMMttLLHLtK............",
    "..............KSSDDEEMMELMEK............",
    "..............KSDEMtLLHHHHK.............",
    "..............KSDEMttLLLHLK.............",
    "..............KSDDEMMtttLtK.............",
    ".............KggoGGGGYYYYGoK............",
    ".............KrgooGGGYYCIYoK............",
    ".............KrrgooGGGGYYGgK............",
    "............KSDEMtLKbdBccCBdK...........",
    "............KSDEMtLKbdBcCCBdK...........",
    "...........KSSDEMtLKbdBcCCBdK...........",
    "...........KrgoGGYGKbdBcCCBdK...........",
    "...........KSDEMtLLKbdBcCcBdK...........",
    "...........KSDEMtLLKbdBcCcBdK...........",
    "...........KSDEMtLLKbdBBccBdK...........",
    "...........KSDDEMtLKbdBBccBdK...........",
    "...........KgoGGYYGKbdBBccBdK...........",
    "...........KKKKKKKKKbdBBccBdK...........",
    "...................KbdBBccBdK...........",
    "...................KbdBBccBdK...........",
    "...................KbdBBccBdK...........",
    "...................KgbdBccdgK...........",
    "...................KGgbBccgGK...........",
    "....................KGgbcgGK............",
    ".....................KGooGK.............",
    "......................KGoK..............",
    ".......................KK...............",
  ]);

  const pauldron = frame([
    ".....KKKKKK....",
    "...KKLHHHHLKK..",
    "..KtLHHWWWHHLK.",
    ".KMtLHHWWHHHLLK",
    "KEMtLLHHHHHHLLK",
    "KDMttLLHHHLLLtK",
    "KDEMttLLLLLttMK",
    "KgDEMMtttttMMoK",
    "KGgGYYYYYYGGooK",
    ".KKogGGGGGooKK.",
    "..KDEMtLLtMEK..",
    "..KSDEMttMEDK..",
    "..KgGYYYGGogK..",
    "...KKKKKKKKK...",
  ]);

  // Paint each limb once in light and once in shadow for the far side.
  const shade = {
    ...colors, M: colors.D, t: colors.E, L: colors.M, H: colors.t,
    Y: colors.G, G: colors.o, o: colors.g,
  };
  const arm = [
    "...KKKKKK...",
    "..KSDEMtLK..",
    ".KSDEMtLLLK.",
    ".KSDEMtLLLK.",
    ".KSDEMtLLLK.",
    ".KSDEMtLLLK.",
    ".KSDEMtLLLK.",
    ".KSDEMtLHLK.",
    ".KSDEMtLHLK.",
    ".KSDEMtLLLK.",
    ".KSDEMttLLK.",
    ".KSDEMMttLK.",
    ".KSSDEMMttK.",
    "..KSSDEMMK..",
    ".KKgGYYGoKK.",
    "KMtLHHHHHLK.",
    "KEMtLLWLttMK",
    "KDEMtLLttMK.",
    ".KDDMMMEEK..",
    ".KEMtLLHHLK.",
    ".KEMtLLHHLK.",
    ".KDMtLLHHLK.",
    ".KDMtLLHLtK.",
    ".KDEMtLHLtK.",
    "..KEMtLLtMK.",
    "..KDEMtLtMK.",
    "..KSDMtLtK..",
    "..KggGYYgK..",
    "..KogGGooK..",
    "...KSSDDDK..",
    "...KMLHHHLK.",
    "...KtLLttMLK",
    "...KLMtLKLLK",
    "...KMEMEKttK",
    "....KMDMKMK.",
    ".....KKKKK..",
  ];
  const nearArm = frame(arm);
  const farArm = frame(arm, { ...colors, E: colors.D, M: colors.E, t: colors.M, L: colors.t, H: colors.L, W: colors.H });

  const leg = [
    ...Array(8).fill("KSDEMtLLLtK....."),
    ...Array(8).fill("KSDMtLLLtK......"),
    "KSDMtLLtMK......",
    "KSDEMMMMEK......",
    "KSSggGYYGgK.....",
    "KSDgGYYGGgK.....",
    "KDMtLHHHHtLK....",
    "KDMtLHWHHtLK....",
    "KDMtLHHHLtLK....",
    "KSDMtLLLtMK.....",
    "KSDDEMtMEK......",
    "KSSSDDEEK.......",
    "KKSSSSSDK.......",
    "KMMMMtLLtK......",
    "KDMLLHHHLK......",
    "KDMtLLHHLK......",
    ...Array(3).fill("KSDMtLHLtK......"),
    ...Array(5).fill("KSDMtLLMK......."),
    ...Array(2).fill("KSDMtLtMK......."),
    "KggGYYGGgK......",
    "KoGYYGoooK......",
    "KSDMtLLLtK......",
    "KSDDMtLLMtKK....",
    "KSDMtKEMLLHtKK..",
    "KSDMtLKtLLHHHLK.",
    "KSDDDEKMtLLLLtMK",
    "KSSSSSSDDDDEEEEK",
    "KKKKKKKKKKKKKKKK",
  ];
  const near = frame(leg);
  const far = frame(leg, shade);
  const knee = 21;
  const ankle = 40;

  // Each pose gives the horizontal positions of the knee and ankle, then the foot lift.
  // Shift the rows above and below the knee separately. Keep the boot rigid.
  const legs = (nearPose, farPose) => {
    const image = document.createElement("canvas");
    image.width = canvas.width;
    image.height = leg.length;
    const paint = image.getContext("2d");
    const drawLeg = (sprite, hip, [kneeX, ankleX, lift]) => {
      for (let i = 0; i < sprite.height; i++) {
        const x = i < knee ? hip + (kneeX - hip) * i / knee :
          kneeX + (ankleX - kneeX) * Math.min(1, (i - knee) / (ankle - knee));
        const y = i - Math.round(lift * Math.min(1, i / ankle));
        paint.drawImage(sprite, 0, i, sprite.width, 1, anchor + Math.round(x) - 5, y, sprite.width, 1);
      }
    };
    drawLeg(far, 4, farPose);
    drawLeg(near, -2, nearPose);
    return image;
  };

  // One cycle from heel strike to toe-off and back. The far leg is half a cycle ahead.
  const poses = [
    [8, 11, 0], [6, 5, 0], [1, -1, 0], [-2, -7, 0],
    [-5, -12, 2], [-1, -14, 5], [7, -6, 7], [10, 5, 4],
  ];
  const walk = poses.map((pose, step) => ({
    image: legs(pose, poses[(step + poses.length / 2) % poses.length]),
    swing: Math.cos(step * 2 * Math.PI / poses.length) * 0.35,
    bob: [1, 2, 1, 0][step % 4],
  }));
  const rest = { image: legs([-3, -6, 0], [5, 8, 0]), swing: 0.08, bob: 0 };

  // The cape widens from the shoulders. The darker lining shows between the greaves.
  const cape = frame([
    ...Array(34).fill("KCccBBBBdddcBBdddbbbbdBBddbbbbbbbSSSSSSK"),
    ...Array(8).fill("KCccBBBBddcBBdddbbbbdBBddbbbbbbbSSSSSSSK"),
    "KCccBBBBddcBBdddbbbbdBBddbbbbbbSSSSSSSSK",
    "KCccBBBddcBBBdddbbbdBBddbbbbbbSSSSSSSSSK",
    "KCccBBBddcBBBdddbbbdBBddbbbbbSSSSSSSSSSK",
    "KCccBBBddcBBBddbbbbdBBddbbbbSSSSSSSSSSSK",
    "KCcBBBBddcBBdddbbbdBBddbbbbSSSSSSSSSSSSK",
    "KCcBBBBddcBBdddbbbdBBddbbbbSSSSSSSSSSSSK",
    "KCcBBBddcBBBdddbbbdBBddbbbbSSSSSSSSSSSSK",
    "KCcBBBddcBBBddbbbdBBddbbbbSSSSSSSSSSSSSK",
    "KCcBBBddcBBdddbbbdBBddbbbbSSSSSSSSSSSSSK",
    "KCcBBBddcBBdddbbbdBBddbbbbSSSSSSSSSSSSSK",
    "KCcBBddcBBBdddbbdBBddbbbbSSSSSSSSSSSggoK",
    "KCcBBddcBBBddbbbdBBddbbbSSSSSSSSggoooKKK",
    "KccBBddcBBdddbbbdBBddbbSSSSgggoooKKKK...",
    "KccBBddcBBddbbbdBBddbbSgggoooKKKK.......",
    "KccBddcBBBddbbbdBBddgggoooKKK...........",
    "KccBddcBBBddbbdBBgggoooKKK..............",
    "KGBBddcBBdddbbdBGoogKKK.................",
    "KYGBdcBBBdddbdGGogKK....................",
    "KoYGGcBBdddGGGogKK......................",
    ".KogGYYYYGGoggKK........................",
    "..KKggooooggKK..........................",
    "....KKKKKKKK............................",
  ]);
  const drawCape = (phase, walking, bob) => {
    for (let i = 0; i < cape.height; i++) {
      const t = Math.min(1, i / 56);
      const wave = Math.sin(phase - t * 3) * t * (walking ? 3 : 2);
      const left = Math.round(-16 - t ** 1.25 * (walking ? 17 : 15) + wave);
      const right = Math.round(6 - t * (walking ? 13 : 2));
      ctx.drawImage(cape, 0, i, cape.width, 1, anchor + left, 21 + bob + i, right - left, 1);
    }
  };

  // Each arm turns about its shoulder.
  const drawArm = (sprite, x, bob, angle) => {
    ctx.save();
    ctx.translate(anchor + x, 25 + bob);
    ctx.rotate(angle);
    ctx.drawImage(sprite, -5, -1);
    ctx.restore();
  };

  const draw = (time, moving, reducedMotion) => {
    const walking = moving && !reducedMotion;
    const { image, swing, bob } = walking ? walk[Math.floor(time * 8) % walk.length] : rest;
    const sway = reducedMotion ? 0 : time * (walking ? 9 : 1.9);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCape(sway, walking, bob);
    ctx.drawImage(image, 0, canvas.height - image.height);

    // The arms swing opposite the legs. The near pauldron sits over its arm.
    drawArm(farArm, 12, bob, -swing);
    ctx.drawImage(armor, anchor - 20, bob);
    drawArm(nearArm, -12, bob, swing);
    ctx.drawImage(pauldron, anchor - 19, 18 + bob);
  };

  return { canvas, draw, anchor };
})();
