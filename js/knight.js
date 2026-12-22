// The traveler faces right. Twelve extra pixels on the left give his cape room to billow.
const knight = (() => {
  const canvas = document.getElementById("knight");
  const ctx = canvas.getContext("2d");
  const capeRoom = 12;

  const colors = {
    K: "#251939", V: "#150f32", S: "#342859", D: "#4e457c", E: "#776ca6",
    M: "#908bc2", L: "#d6d8fb", H: "#fff6e9", m: "#655c96", l: "#aaa5d4", h: "#d6d8fb",
    b: "#233590", d: "#3345c1", B: "#235ded", c: "#3e97ff", C: "#62c9ff", I: "#ccf4ff",
    r: "#70394d", g: "#a75954", o: "#dc7b49", G: "#ffb954", Y: "#ffed9a",
  };

  // Paint the armor once. The walking frames share the same upper body.
  const frame = (rows) => {
    const image = document.createElement("canvas");
    image.width = rows[0].length;
    image.height = rows.length;
    const paint = image.getContext("2d");
    rows.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === ".") return;
      paint.fillStyle = colors[pixel];
      paint.fillRect(x, y, 1, 1);
    }));
    return image;
  };

  const armor = frame([
    "...........KKKKKKKKKKKKK................................",
    "........KKKCCCCCCCCCCCBBKKK.............................",
    "......KKCCCCIIIICCCccccBBBBKK...........................",
    "....KKCCCCIIIIICcccccBBBBBBdbK..........................",
    "...KCCcccIIICCccBBBBBBdddBBBBbK.........................",
    "..KcccCCCCCCcBBBBBdddbbbbbBBbbK.........................",
    ".KcccCCBBcBBbbbbbdddbbbbbSSbbbggK.......................",
    ".KcBBdBBBBbbKKKKKKKKKKKKSSbbgGYGoK......................",
    "KcBBdbbbKKKK............KKKggGYGGgKKKKK.................",
    "KBdbbbKK................KKKMMMMllLYGGGoKK...............",
    "KBbbKK.................KmmmMMLLLHHHYYYYGLLK.............",
    "KKKK.................KKmmMMLLHHHHHHLLYoGLHHK............",
    "....................KDDmMMLLLHHHHHLLLLoGYLHHK...........",
    "...................KDDmMMLLLHHHHLLLLLLgYGLHHK...........",
    "............KK.....KDDmMMLLLHLLLLLLLLLLLgYGlLHK.........",
    "............KYKK..KDDmMMLLLLllllllMMMMMMgYGlLHK.........",
    "............KYYGKKSDDmMMLLLLllllMMMMMMMMgYGlLLlK........",
    ".............KYHYGKDDmmMMlllMMMMmmmmmmmMMgYGLllK........",
    ".............KGYYYGKKDmMMMMMMMMMMMMMMMMLLgYGLlMK........",
    "..............KogYYYGGKMMlllllLLLHHHYYYYYYYHYYGLK.......",
    "..............KYGgoYYYGGKKLHHHYYYYYYGGGGGGGGGGYYGoK.....",
    "...............KYYGgoYHGggKYYGGGGGGooooogggggrrrgggK....",
    "................KgoGGGgGYYgKggggrrrrKKKKKKKKKKKKKKKK....",
    "................KYYgogGgYHYgKgKKKKKKVVVVVVVVVVKKK.......",
    "................KKoGgggGYGgoKKVVVVVVVVVVVbCCCKKK........",
    "................KSKgggggooKKDKVVVVVVVVVVbCIIHK..........",
    ".................KSSKKKKKKMmmDKVVVVVVVVVVVVKKKK.........",
    ".................KSSSDDDmmMmmmDDKKKKKSSSSKKLLHK.........",
    "..................KSSDDDDmmLLMmmDmMLLLLHHHHLHLK.........",
    "..................KSSSDDDmmMLLMmmMmLLMHLMLHMLMK.........",
    "...................KSSDDDmmMLLlmMllMLKHLKHLKLLK.........",
    "...................KSSSSDDmlMLLLLMlMLKHLKHLKLLK.........",
    "....................KSSSSDDMlMlLLmMLKLLKLLKLlK..........",
    "...................KKKKKKKKKmmmllmMLMllMllMlK...........",
    ".................KKBBCCCCCCbbbbbKmmmMmlMLLMmK...........",
    "................KBCCCIIICCcccBBbbbbKKKmmmKK.............",
    "...............KccCIIICccBBBBBBBcCcdbbKKK...............",
    "...............KCCcccBBBdddbbbbbbbcCCBBbbK..............",
    "..............KBBbbbbbbSSSSSSSSbbbbbbBBBBgKK............",
    "..............KbSSmmMLLLllMMMMmmmmmSSbbggYGgKK..........",
    "..............KSSDMMlLLHHHLLmKLLllMMMMmKgYHYgDMK........",
    ".............KSDMMLLLHHHLLHmKMMLLLLLHHKgYYGgLllMK.......",
    ".............KDMMMLLLHHLLLLMKDDMLLLHHHLMgGgMLLHHK.......",
    "............KSDmMMLLLLllllMMKDDmMMLLLLHLMmDKDMLLMK......",
    "............KSDmMMllMMMMMMmmKSDDmmMMMLLLMDKgoGYYGK......",
    "............KSDmmMMmmmmDDDDDKSSDmmMmmmmDDSKKggggK.......",
    "............KgGYYYGYYGGGGgggKKKSSDmDDDSSSKKKSDmMK.......",
    "............KogGGGggooooggggKDLKKKSSSSKKLmKKSDlLK.......",
    ".............KSSDDmmmmSSSKKKDmmLmmmmmmlLLMLmKSDLLK......",
    "..............KSDMMLLLlKDDDmmMLLMmMLLLLllMK.KDMMLK......",
    "..............KSDmmlLLlKKKKKKKKggGGYGGGGggK.KMLlMK......",
    "..............KDMMMLHHLlKggggggGYYHYGGGgoK..KDDmMK......",
    "..............KSmmMmlmKbbbbbKKogGYGGgbbbKK..KSSDK.......",
    "...............KDSDDDmKKcCCcBBBbKbbBCCBbbK...KKKK.......",
    "...............KKSSSSKKBCccBBBdbKbbBBccBbK..............",
    "..................KKKKoGGggggooKggGGGGGggK..............",
  ]);
  const standing = frame([
    "....................KKSSSDDDDMMMK.KKSSSDDDmmK...........",
    "....................KDEEEMMMLLLLK.KSDDDmmmllK...........",
    "....................KSDEEMLLLHHLK.KSSDmmllllK...........",
    "....................KSDEEMLLHHHLK..KSDDmmllmK...........",
    "...................KDDDEEMMMMLLK...KSDDDmmmlK...........",
    "..................KDEMMLLLHHHLMK...KSDmmmllhlK..........",
    "..................KSDEMMMLLLLEK....KSSDmmlllmK..........",
    "..................KSSDDEEEMMDMK....KSSSDDmmmDK..........",
    "...................KSDDSEEEDDK......KSSSDDDDK...........",
    "...................KggGYYYGGgK......KggoGGggK...........",
    "...................KDDEEMLLHMK......KSSDmmllK...........",
    "...................KDEEMLLHHLK......KSDDmmllmK..........",
    "...................KDEEMLLHLEK......KSDDmlhlmK..........",
    "...................KSEEMLLLMLKK.....KSDmmllllmKK........",
    "...................KSSDDEMMLLHHKK...KSSDmmmmllhhKK......",
    "...................KSDDEEMMMMLLLLK..KSSDDmmmmlllllK.....",
    "...................KSSSDDDEEEEEEEK..KSSSSDDDDmmmmmK.....",
    "...................KKKKKKKKKKKKKKK..KKKKKKKKKKKKKKK.....",
  ]);
  const stride = [
    ".....................KSSSDDDmmmK.KDDEEEMMMLLLK..........",
    "....................KSSSDDmmmllK..KSDEEMMLLHLK..........",
    "...................KSSDmmmllllK...KSDEEMLLLHLK..........",
    "..................KSSDmmlllllK.....KSDEEMMLLLLK.........",
    ".................KSSDmmmllllK......KSDEMLLLHHLK.........",
    "................KSSDmmlllllK.......KSDEMLLHHHLK.........",
    "...............KSSDDmmllllK........KSDEEMLLLLEK.........",
    "...............KSSSDDmmmllK.........KSSDDEEEMLK.........",
    "..............KSSSDDmmmmK...........KSSDDDDEEMK.........",
    ".............KgoGGgggmKK.............KgggGGYYGgK........",
    "............KSSDmmllhK...............KSDEEMLLHHK........",
    "...........KSSDmmlllK.................KSDEEMLLHLK.......",
    "..........KSSDmmlllK..................KSDEEMLLLLK.......",
    ".........KSSDmmlllK...................KSEEMMLLHHHKK.....",
    ".........KSSDDmmmlKK..................KSSEEMMLLLHHHKK...",
    ".........KSSDDmmmllhKK................KSSDDEEMMLLLLHHK..",
    "..........KSSSDDmmmmmK................KSSSSDDDEEEEEEEK..",
    "...........KKKKKKKKKKK................KKKKKKKKKKKKKKKK..",
  ];
  const pass = [
    "......................KSSDDEEEMLLK.KSSDDDmmK............",
    "......................KSDDEEMLLLLK.KSDmmlllK............",
    "......................KSDEEMLLLHLKKSDmmmlllK............",
    "......................KSDEEMLLHHLKKSDmmmlmlK............",
    "......................KSDEEMLLHHLKKSDmmlllmK............",
    ".....................KSDEMLLLHHLEKSSDmllllK.............",
    ".....................KSDEMLLHHHLEKSSDDmllK..............",
    ".....................KSSDEEMMMLLEKSSDDDmmK..............",
    "......................KSSSDDEEEEKgggGGGGgK..............",
    "......................KggGYYGGggKSDDmmmmmK..............",
    "......................KSDEEMLLHLKSDDmmlllmKK............",
    "......................KSDEEMLLHLKSSSDDmmlllmK...........",
    "......................KSDEEMLLLLKSKKKKKKKKKKK...........",
    "......................KSDEEMLLLLMK......................",
    "......................KSSDDEEEMLLLLKK...................",
    "......................KSDEMMLMLLLLLHHK..................",
    "......................KSSSSDDDEEEEMMMK..................",
    "......................KKKKKKKKKKKKKKKK..................",
  ];
  // Lowercase steel shades mark the leg in shadow as the feet trade places.
  const swap = (rows) => rows.map((row) => row.replace(/[MLHmlh]/g, (c) => c < "a" ? c.toLowerCase() : c.toUpperCase()));
  const walk = [frame(stride), frame(pass), frame(swap(stride)), frame(swap(pass))];
  canvas.width = capeRoom + armor.width;
  canvas.height = armor.height + standing.height;

  // Paint the folds and gold border once, then billow the cape a row at a time.
  const cape = frame([
    ...Array(18).fill("KCCcccBBBBBBdddbbbdcBdddbbbbSSSK"),
    "KCCcccBBBBBBdddbbbdBBdddbbbSSSSK",
    "KCCcccBBBBBBdddbbbdBBdddbbbSSSSK",
    "KCccccBBBBBBddbbbbdBBdddbbbSSSSK",
    "KCccccBBBBBBddbbbbdBBdddbbbSSSGK",
    "KCcccBBBBBBBddbbbdcBBdddbbbSGGoK",
    "KCcccBBBBBBdddbbbdcBBdddbbGGooKK",
    "KCcccBBBBBBdddbbdcBBdddbGGooKK..",
    "KCcccBBBBBdddbbbdcBBddbGooKK....",
    "KCccBBBBBdddbbbdcBBddGGgKK......",
    "KYccBBBBBdddbbbdcBBGGogK........",
    "KoYYGBBBdddbbbGGYYGooKK.........",
    ".KKooYYGGGGGGGooggKKK...........",
    "...KKoooooooooKKKK..............",
    ".....KKKKKKKKK..................",
  ]);
  ctx.imageSmoothingEnabled = false;
  const drawCape = (phase, moving, bob) => {
    const top = 36 + bob - (moving ? 2 : 0);
    for (let i = 0; i < cape.height; i++) {
      const t = Math.min(1, i / 27);
      const wave = Math.sin(phase - t * 3) * t * (moving ? 4 : 2.4);
      const left = Math.round(16 - t ** 1.4 * (moving ? 24 : 18) + wave);
      const right = Math.round(30 - t * (moving ? 10 : 2));
      ctx.drawImage(cape, 0, i, cape.width, 1, capeRoom + left, top + i, right - left, 1);
    }
  };

  const draw = (time, moving, reducedMotion) => {
    const walking = moving && !reducedMotion;
    const step = Math.floor(time * 9) % walk.length;
    const bob = walking && step % 2 === 0 ? 2 : 0;
    const sway = reducedMotion ? 0 : time * (walking ? 9 : 1.9);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawCape(sway, walking, bob);
    ctx.drawImage(walking ? walk[step] : standing, capeRoom, armor.height);
    ctx.drawImage(armor, capeRoom, bob);
  };

  // The center of the stance stays over the same bridge position throughout the stride.
  return { canvas, draw, anchor: capeRoom + 32 };
})();
