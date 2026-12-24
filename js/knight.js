// The traveler faces right. The anchor keeps his stance centered over the bridge.
const knight = (() => {
  const canvas = document.getElementById("knight");
  const ctx = canvas.getContext("2d");
  const anchor = 40;
  canvas.width = 74;
  canvas.height = 107;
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

  const helm = frame([
    ".....KKKKKKKKK....",
    "...KKDMtLLHLttKK..",
    "..KSDLttMELHLLtMK.",
    ".KSSDEMMSEtHLtLLtK",
    ".KtSDKDSSDLHMDtLEK",
    "KKMLEDKSKSMtLDtLKK",
    "KSDMLtDSKSDMLtEKKK",
    "KMEKcbbKKSDMMKbbcK",
    "KDtKICCKKKMLKKCCIK",
    ".KMtKccICKKKCIccKK",
    ".KDLtDSKbKKKbKKtHK",
    ".KEDLMtMEDKStLHLtK",
    "..KtDVtMEEDEMHLtK.",
    "..KMDKVtEDEEMHLVK.",
    "...KMDKSDEEMHLtK..",
    "....KMDSDEEMHLK...",
    "......KSDEMHLK....",
    ".......KSDEtK.....",
    ".........KMK......",
  ]);

  const plume = frame([
    ".................SSS...............",
    ".................SLtSS..SSS........",
    ".......SS....SSSSSLLWLSSLLtSS......",
    ".......StSSSLWWWWLLLWWLWWWLLS......",
    "........SLWWWWWLLLttLWWWLLttSS.....",
    ".....SSSStLLtttLWWWWWWWWLWWWWLS....",
    "...StLWWtttLWWWWWWLtttMttLLWWLLS...",
    "..SLWWWWWWWWWLLttMLLWWWWLtMttLWLSS.",
    ".SLttMMMMttMMttLWWWWWLttMtLLLttLLtS",
    ".SS...StttLWWWWWWWLtMMtLttLWWWtStMS",
    ".....StLWWWWWLLtttMMtLLtMtMtLWLtSSS",
    "...SLLWWWLttEMtLLLWWLLtMtS.StLLS...",
    "..SLWWLLttMtLWWWWWLtMtLtS...SMS....",
    "StLtttMEEMLLWWWLttEMtLtS.....S.....",
    "SSSS..StLLWWLtttMEtLtMS............",
    "....SSLWWLLtMMtLLLtMS..............",
    "...StLLttMSttLLWtMMS...............",
    "....SSSSSSttLLtMMStS...............",
    ".........SttMSSS..SS...............",
    "........SMS........................",
    "........SS.........................",
  ]);

  // The scarf, breastplate and tabard move together.
  const armor = frame([
    "......KKKKKKK......KKKK............",
    "....KKdcCccBdK...KVVbBdK...........",
    "...KbBCCcBBBbbKKKVVbdBcBK..........",
    "..KbcCcBBBBddddbbbdBccCdK..........",
    "..KcBBBBddBBBBBBBBccCcbK...........",
    ".KBBdddbbbdBBcccCCCcBgGGgK.........",
    ".KdbbbVVKKbbdBBBBBddgYICGoK........",
    "KbbVSDMttLttKKbbddbgGCIcGoK........",
    "KVSDEtLHHLLLLttMKKbKgGYYgMK........",
    "KSEDtHHLMMLHHHHLLMtLMgggtLK........",
    "KSDMtLLMDMtLLHHWWWHLtLLWHLK........",
    "KSDMttMESDEMtLLHHHWHLLHHLtK........",
    ".KSDEEMEDMDEEMtLLLHLHLLtMEK........",
    ".KSSDEMDSttMDEEMttHtttMEDK.........",
    ".KVSDDEEDMtLLtMEEELMEDDSK..........",
    "..KVSDDMMMDMttLLtttMtMEK...........",
    "..KVSSEEttMDDEEMMMMEDDSK...........",
    "...KSDDDMMtLLLLttMLMtEK............",
    "...KSSDEEMMMttLLHHHLtMK............",
    "...KSVSSDDDEEMMMttLtMEK............",
    "....KDMtLLtMDEEDDDMEDSK............",
    "....KSDEMtLLHHHHLLHLtMK............",
    "....KVSDDEEMMttLLLHtMEK............",
    "....KSDMtMEDDDDEEMMEDSK............",
    "....KSSDEMMttLLLLLHLtMK............",
    "....KVSSDDDEEMMMttLMEK.............",
    "....KrggoogooggGGGGGooK............",
    "...KrrrgggggggGYYHHYGoK............",
    "...KrSrrSrrSrgGYGCCYGgK............",
    "...KSDDgggggggoGYYYGoKgK...........",
    "...KEMtLLLttttMKbdBBddbK...........",
    "..KSDEMttLLLttMKdBccBdbK...........",
    "..KSSDEEMMttLLtKdBCcBdbKK..........",
    "..KgggooooGGGGgKdBCcBdbMK..........",
    "..KVSSEEDDDDSSSKdBCcBdbLK..........",
    ".KSDMtLLtttMDEKbBccBBdbLK..........",
    ".KSDEMttLLLHHLKdBccBBdbMK..........",
    ".KSSDEMMtttLLtKdBccBBdbEK..........",
    ".KggooogGGYYGgKdBccBBdbKK..........",
    ".KKKKKKKgggggKKdBccBBdbK...........",
    "........KKKKKKbBBccBBdbK...........",
    ".............KbBBcBBBdbK...........",
    ".............KdBccBBBdbK...........",
    ".............KdBccBBdboK...........",
    ".............KoBccBBboGK...........",
    ".............KGoBcBboGK............",
    "..............KYoccgGK.............",
    "...............KYGgGK..............",
    "................KGgK...............",
    ".................KK................",
  ]);

  // Paint each limb once in light and once in shadow for the far side.
  const farSteel = { ...colors, E: colors.D, M: colors.E, t: colors.M, L: colors.t, H: colors.L, W: colors.H };
  const pauldron = [
    "......KKKKKK......",
    "....KKMtLLLtKK....",
    "...KMtLHHHHLttKK..",
    "..KEMLHHWWHHLLtMK.",
    ".KDEtLHHHHHLLttMK.",
    ".KDEtLLLLLLttMMEK.",
    "KSDEMtLLLttMMEEEK.",
    "KSDEMMttMMMEEEDDK.",
    "KSDDEEMMMEEEDDDSSK",
    "KSDEMMttttttMMEDSK",
    "KgggoooGGGGGooogSK",
    ".KgggoGGGYYGGooKK.",
    "..KKSSDEEMMMMDKK..",
    "...KDEMtLLHHtMK...",
    "...KgggooGGoogK...",
    "...KgoGGGYYGogK...",
    "....KKKKKKKKKK....",
  ];
  const nearPauldron = frame(pauldron);
  const farPauldron = frame(pauldron, farSteel);

  const arm = [
    "....KKKKKK...",
    "..KKDEMMttKK.",
    ...Array(7).fill("..KSDMtLLLtK."),
    ".KSSDDMMtLLK.",
    ".KSDMttLLLMK.",
    ".KSDEMMLttMK.",
    ".KVSDDMMtEK..",
    ".KVSSSDSEEK..",
    "KKggotLLtMKK.",
    "KEMtLHHHHLtK.",
    "KEMtLHWHLLtMK",
    "KSDMtLLtMMEDK",
    ".KggMEEEDooK.",
    ".KDMMtLLHLtK.",
    ".KDEMtLLHHLK.",
    ".KSDEMtLHLLK.",
    ".KSDEMtLHLtK.",
    ".KSSDMtLHtMK.",
    "..KDEMtLLtEK.",
    "..KSDMtLLtEK.",
    "...KSDEMtMEK.",
    "...KggoGYYGK.",
    "...KSoGGGgoK.",
    "...KVSSDDDSK.",
    "...KEMtLLLtK.",
    "...KDMtLLttMK",
    "...KSSDEMtLtK",
    "...KMEKMEKLtK",
    "....KDSDEKDK.",
    ".....KKKKKK..",
  ];
  const nearArm = frame(arm);
  const farArm = frame(arm, farSteel);

  const shade = {
    ...colors, E: colors.D, M: colors.E, t: colors.E, L: colors.M, H: colors.t, W: colors.L,
    Y: colors.G, G: colors.o, o: colors.g,
  };
  const leg = [
    ".KSSDEMMMtttLK....",
    ...Array(7).fill(".KSDEMMttLLtMK...."),
    ".KSVSDEMMttMtK....",
    ".KVSDKDEMMtLtK....",
    ".KSDtSDMLLLHLK....",
    ...Array(2).fill(".KSDEMStLLHHLK...."),
    ".KSDEMDtLLHLtK....",
    ".KSSDMEMtLLtMK....",
    ".KVSSEEMtttMEK....",
    "..KVSDEEMMMDK.....",
    "..KSSDSSSSDEK.....",
    "..KrgoGGYYGoK.....",
    ".KSDgGYYGttooK....",
    ".KDEMtLLHHWLtK....",
    "KSDMMtLHWHHLLtK...",
    "KDEMttLLHHLLtMK...",
    ".KSDEMMtLLtMDK....",
    "..KSSDMMtMEDK.....",
    "..KVVSSDDESKK.....",
    "...KSSDDEEEK......",
    ".KgoGMMttLLtK.....",
    ".KDEMtLHHWHLK.....",
    ".KSDMtLLHHLtK.....",
    ...Array(2).fill(".KSDEMtLHHLtK....."),
    ...Array(4).fill(".KSDEMtLHLtMK....."),
    "..KSDEMtHLtK......",
    ...Array(2).fill("..KSDMMtLtMK......"),
    "..KSDMMttMEK......",
    "..KgrgoGGYoK......",
    "..KogGGGoooK......",
    "..KSDMtLLtMK......",
    "..KDEMMtLtMMKK....",
    "..KSSSDMtKLLLtKK..",
    ".KDMtLLtEKtMtLHLK.",
    ".KSDMMtMEKKEMtLLtK",
    ".KSSSSSSDDDDDEEMEK",
    ".KKKKKKKKKKKKKKKKK",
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
        paint.drawImage(sprite, 0, i, sprite.width, 1, anchor + Math.round(x) - 7, y, sprite.width, 1);
      }
    };
    drawLeg(far, 5, farPose);
    drawLeg(near, -5, nearPose);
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
  // Center the knees and ankles under the shoulders, one pixel left of the anchor.
  const rest = { image: legs([-9, -11, 0], [7, 9, 0]), swing: 0.06, bob: 0 };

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
      const left = Math.round(-19 - t ** 1.25 * (walking ? 16 : 15) + wave);
      const right = Math.round(6 - t * (walking ? 13 : 2));
      ctx.drawImage(cape, 0, i, cape.width, 1, anchor + left, 29 + bob + i, right - left, 1);
    }
  };

  // Keep the locks over the visor still and let the wind lift the tips.
  const drawPlume = (phase, bob) => {
    for (let x = 0; x < plume.width; x++) {
      const t = Math.max(0, 1 - x / 22);
      const wave = Math.round(2 * t * Math.sin(phase - t * 2));
      ctx.drawImage(plume, x, 0, 1, plume.height, anchor - 24 + x, 1 + bob + wave, 1, plume.height);
    }
  };

  // Each arm turns about its shoulder.
  const drawArm = (sprite, x, bob, angle) => {
    ctx.save();
    ctx.translate(anchor + x, 33 + bob);
    ctx.rotate(angle);
    ctx.drawImage(sprite, -7, -1);
    ctx.restore();
  };

  const draw = (time, moving, reducedMotion) => {
    const walking = moving && !reducedMotion;
    const { image, swing, bob } = walking ? walk[Math.floor(time * 8) % walk.length] : rest;
    const sway = reducedMotion ? 0 : time * (walking ? 9 : 1.9);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCape(sway, walking, bob);
    ctx.drawImage(image, 0, canvas.height - image.height);

    // The arms swing opposite the legs. Both pauldrons sit over their arms.
    drawArm(farArm, 14, bob, -swing);
    ctx.drawImage(farPauldron, anchor + 4, 26 + bob);
    ctx.drawImage(armor, anchor - 14, 24 + bob);
    ctx.drawImage(helm, anchor - 7, 9 + bob);
    drawPlume(sway, bob);
    drawArm(nearArm, -15, bob, swing);
    ctx.drawImage(nearPauldron, anchor - 23, 26 + bob);
  };

  return { canvas, draw, anchor };
})();
