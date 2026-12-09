function createCheckoutScene(THREE, host, positionQuestion, positionShopSpots) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .05, 40);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sphere = new THREE.SphereGeometry(1, 32, 24);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 28);
  const torus = new THREE.TorusGeometry(1, .11, 8, 40);
  const rng = (() => {
    let seed = 387;
    return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  })();

  function surface(color, extras = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness: .81, ...extras });
  }
  function canvasTexture(width, height, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext("2d"), width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  function relief(type) {
    const texture = canvasTexture(128, 128, (ctx, width, height) => {
      ctx.fillStyle = "#777";
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 3800; i++) {
        ctx.fillStyle = rng() > .53 ? "rgba(255,255,255,.19)" : "rgba(0,0,0,.24)";
        const x = rng() * width, y = rng() * height;
        ctx.fillRect(x, y, type === "wood" ? 6 + rng() * 55 : 1, 1 + rng() * 2);
      }
      if (type === "cord") {
        for (let x = 0; x < width; x += 6) {
          ctx.fillStyle = "#aaa9"; ctx.fillRect(x, 0, 2, height);
          ctx.fillStyle = "#2229"; ctx.fillRect(x + 3, 0, 1, height);
        }
      }
    });
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    return texture;
  }
  function mesh(parent, geo, material, x, y, z, w, h, d, shadow = true) {
    const shape = new THREE.Mesh(geo, material);
    shape.position.set(x, y, z);
    shape.scale.set(w, h, d);
    shape.castShadow = shadow;
    shape.receiveShadow = true;
    parent.add(shape);
    return shape;
  }
  const cube = (parent, mat, x, y, z, w, h, d, shadow = true) => mesh(parent, box, mat, x, y, z, w, h, d, shadow);
  const ellipsoid = (parent, mat, x, y, z, w, h, d, shadow = true) => mesh(parent, sphere, mat, x, y, z, w, h, d, shadow);
  const drum = (parent, mat, x, y, z, w, h, d) => mesh(parent, cylinder, mat, x, y, z, w, h, d);
  function group(parent, x, y, z) {
    const node = new THREE.Group();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  function sign(text, bg, fg, parent, x, y, z, w, h, font = 62) {
    const texture = canvasTexture(512, 160, (ctx, width, height) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = fg;
      ctx.globalAlpha = .58;
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, width - 20, height - 20);
      ctx.globalAlpha = 1;
      ctx.fillStyle = fg;
      ctx.font = "bold " + font + "px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, width / 2, height / 2 + 1, width - 34);
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    return mesh(parent, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture }), x, y, z, w, h, 1, false);
  }
  const wood = relief("wood"), fiber = relief("fur"), cord = relief("cord");
  const oak = surface("#ab764a", { bumpMap: wood, bumpScale: .027 });
  const walnut = surface("#664a32", { bumpMap: wood, bumpScale: .031 });
  const sage = surface("#416657", { bumpMap: fiber, bumpScale: .027 });
  const jade = surface("#244c3f", { bumpMap: wood, bumpScale: .019 });
  const plaster = surface("#baa88e", { bumpMap: fiber, bumpScale: .043 });
  const porcelain = surface("#f2d2a4");
  const cream = surface("#f7e5c9", { bumpMap: fiber, bumpScale: .036 });
  const coat = surface("#326658", { bumpMap: cord, bumpScale: .074, roughness: .97 });
  const pumpkin = surface("#bd532a", { bumpMap: fiber, bumpScale: .042, roughness: .97 });
  const copper = surface("#a34427", { bumpMap: fiber, bumpScale: .045, roughness: 1 });
  const almond = surface("#f2d1a0", { bumpMap: fiber, bumpScale: .043, roughness: .95 });
  const espresso = surface("#36231f", { bumpMap: fiber, bumpScale: .039 });
  const eye = surface("#151717", { roughness: .14 });
  const twinkle = new THREE.MeshBasicMaterial({ color: "#fff9dc" });
  const brass = surface("#c49a5c", { metalness: .42, roughness: .38 });
  const charcoal = surface("#34413c", { bumpMap: fiber, bumpScale: .014, roughness: .47 });

  const store = group(scene, 0, 0, 0);
  cube(store, jade, 0, -.18, .25, 8.7, .30, 6.8);
  cube(store, walnut, 0, -.028, .25, 8.52, .04, 6.64);
  const tiles = ["#a4a58c", "#c6af8d", "#ada98d", "#d3bca0"].map(color =>
    surface(color, { bumpMap: fiber, bumpScale: .026 }));
  for (let x = 0; x < 14; x++) {
    for (let z = 0; z < 11; z++) {
      const tile = tiles[((x + z) % 2) + (rng() > .6 ? 2 : 0)];
      cube(store, tile, (x - 6.5) * .6, -.012, (z - 5) * .6 + .25, .59, .029, .59, false);
    }
  }
  cube(store, plaster, 0, 1.75, -2.83, 8.53, 3.5, .2);
  cube(store, sage, 0, .46, -2.7, 8.52, .91, .07);
  cube(store, walnut, 0, .92, -2.65, 8.52, .07, .10);
  cube(store, jade, 0, 3.48, -2.72, 8.54, .10, .21);
  cube(store, plaster, -4.23, 1.74, -1.64, .19, 3.5, 2.55);
  cube(store, sage, -4.11, .45, -1.64, .11, .9, 2.55);
  cube(store, walnut, -4.05, .92, -1.64, .11, .08, 2.55);
  const shopWindow = group(store, -2.67, 1.98, -2.68);
  cube(shopWindow, walnut, 0, 0, 0, 1.88, 1.63, .12);
  const daylight = canvasTexture(256, 256, (ctx, width, height) => {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#b5d4d1"); sky.addColorStop(.65, "#e8e0b9"); sky.addColorStop(1, "#718e64");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 36; i++) {
      ctx.fillStyle = ["#66856c75", "#a7bb8175", "#98a26975"][i % 3];
      ctx.beginPath(); ctx.arc(rng() * width, 155 + rng() * 110, 8 + rng() * 44, 0, Math.PI * 2); ctx.fill();
    }
  });
  daylight.colorSpace = THREE.SRGBColorSpace;
  mesh(shopWindow, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: daylight }), 0, 0, .069, 1.7, 1.44, 1, false);
  cube(shopWindow, oak, 0, 0, .086, .052, 1.5, .043);
  cube(shopWindow, oak, 0, 0, .087, 1.73, .044, .043);
  cube(shopWindow, oak, 0, -.79, .14, 2.0, .077, .30);

  const shelf = group(store, .80, 0, -2.28);
  cube(shelf, walnut, 0, 1.45, -.19, 3.92, 2.67, .12);
  for (const x of [-1.97, -.65, .65, 1.97]) cube(shelf, oak, x, 1.48, 0, .08, 2.82, .63);
  for (const y of [.34, .92, 1.49, 2.08, 2.67]) {
    cube(shelf, oak, 0, y, .034, 4, .072, .67);
    cube(shelf, walnut, 0, y - .034, .38, 4, .063, .032);
  }
  const groceries = ["#c47b58", "#8a9d72", "#d5a953", "#688999", "#ad6756", "#cfba88"].map(color =>
    surface(color, { bumpMap: fiber, bumpScale: .025 }));
  const groceryLabel = surface("#ead9ae", { bumpMap: fiber, bumpScale: .018 });
  const labelPlane = new THREE.PlaneGeometry(1, 1);
  const pantryLabels = [
    ["OATS", "#e2c38f", "#774b36"], ["TEA", "#dce6aa", "#405d42"], ["HONEY", "#f2d18d", "#735223"],
    ["MILK", "#e4edf0", "#335c76"], ["JAM", "#f1cfb7", "#7c463b"], ["FLOUR", "#efdfbe", "#6d543c"]
  ].map(([name, paper, ink]) => {
    const texture = canvasTexture(128, 96, (ctx, w, h) => {
      ctx.fillStyle = paper; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "bold 24px Georgia";
      ctx.fillText(name, w / 2, h * .45);
      ctx.fillRect(w * .24, h * .67, w * .52, 2);
      ctx.fillRect(w * .35, h * .78, w * .30, 1);
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    return surface("#ffffff", { map:texture, roughness:.96 });
  });

  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 15; i++) {
      const x = -1.79 + i * .254 + (rng() - .5) * .035;
      const y = .38 + row * .576;
      const height = .19 + rng() * .19;
      const color = groceries[(i + row * 2) % groceries.length];
      const z = .13 + rng() * .04;
      if ((row + i) % 3 === 0) {
        drum(shelf, color, x, y + height / 2, z, .083, height, .083);
        drum(shelf, porcelain, x, y + height + .012, z, .071, .027, .071);
        drum(shelf, groceryLabel, x, y + height * .46, z, .085, .077, .085);
        mesh(shelf, labelPlane, pantryLabels[(i + row) % pantryLabels.length], x, y + height * .46, z + .087, .104, .071, 1, false);
      } else {
        cube(shelf, color, x, y + height / 2, z, .16, height, .17, false);
        mesh(shelf, labelPlane, pantryLabels[(i + row * 2) % pantryLabels.length], x, y + height * .54, z + .088, .127, .094, 1, false);
      }
    }
  }
  const raspberry = surface("#b76d78", { bumpMap:wood, bumpScale:.019 });
  const palePink = surface("#e8b5ae", { bumpMap:cord, bumpScale:.020 });
  const lemon = surface("#dfb869", { bumpMap:fiber, bumpScale:.020 });
  cube(store, raspberry, .85, 3.075, -2.65, 3.13, .62, .14);
  cube(store, brass, .85, 3.075, -2.575, 2.98, .52, .022);
  sign("PURR-CHASE MARKET", "#6c374b", "#fff0cf", store, .85, 3.075, -2.561, 2.91, .46, 53);
  for (const side of [-1, 1]) {
    const x = .85 + side * 1.47;
    ellipsoid(store, porcelain, x, 3.075, -2.555, .030, .030, .013, false);
  }

  const awning = group(store, -2.68, 2.88, -2.45);
  const canopy = [cream, palePink];
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * .207;
    const panel = cube(awning, canopy[i % 2], x, 0, .07, .205, .046, .56);
    panel.rotation.x = -.22;
    ellipsoid(awning, canopy[i % 2], x, -.064, .329, .102, .067, .026, false);
  }
  for (const x of [-.99, .99]) {
    const pin = cube(awning, walnut, x, .015, .04, .04, .04, .62);
    pin.rotation.x = -.22;
  }
  sign("FRESH PRODUCE", "#587059", "#f3e2ba", store, -2.72, .61, -2.61, 1.47, .27, 51);

  const basket = group(store, -2.9, 0, -.81);
  cube(basket, walnut, 0, .33, 0, 1.25, .59, .94);
  cube(basket, oak, 0, .66, 0, 1.32, .11, 1.02);
  for (let i = 0; i < 5; i++) cube(basket, oak, (i - 2) * .25, .35, .48, .052, .57, .033);
  for (let i = 0; i < 27; i++) {
    const x = (i % 7 - 3) * .158, z = (Math.floor(i / 7) - 1.5) * .18;
    ellipsoid(basket, i % 5 ? groceries[2] : groceries[0], x, .73 + rng() * .06, z, .09, .08, .09);
    ellipsoid(basket, jade, x + .025, .83, z, .026, .01, .015, false).rotation.z = .6;
  }
  const produce = group(store, 3.30, 0, -1.03);
  const appleRed = surface("#ab4136", { roughness:.40, bumpMap:fiber, bumpScale:.006 });
  const appleGold = surface("#dbb455", { roughness:.49, bumpMap:fiber, bumpScale:.009 });
  const spinach = surface("#57743a", { roughness:.91, bumpMap:fiber, bumpScale:.038 });
  const parsley = surface("#769454", { roughness:.91, bumpMap:fiber, bumpScale:.024 });
  const baguette = surface("#c58b4c", { roughness:.9, bumpMap:fiber, bumpScale:.047 });
  const loafCrumb = surface("#e9bd78", { roughness:.94, bumpMap:fiber, bumpScale:.029 });
  const carrot = surface("#cf733a", { roughness:.83, bumpMap:fiber, bumpScale:.021 });
  const taperedRoot = new THREE.CylinderGeometry(.066, .023, .38, 16);
  const produceCloth = canvasTexture(128, 128, (ctx, width, height) => {
    ctx.fillStyle = "#efe5bd"; ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 8; i += 2) {
      ctx.fillStyle = "#83967c83"; ctx.fillRect(i * 16, 0, 16, height); ctx.fillRect(0, i * 16, width, 16);
    }
  });
  produceCloth.colorSpace = THREE.SRGBColorSpace;
  const gingham = surface("#ffffff", { map:produceCloth, bumpMap:cord, bumpScale:.021 });
  cube(produce, walnut, 0, .37, 0, .91, .73, .72);
  cube(produce, gingham, 0, .755, 0, .95, .039, .76);
  cube(produce, gingham, 0, .68, .36, .86, .15, .02);
  for (const x of [-.44, .44]) cube(produce, oak, x, .46, .0, .073, .83, .79);
  for (const z of [-.355, .355]) cube(produce, oak, 0, .85, z, .96, .145, .073);
  for (let i = 0; i < 12; i++) {
    const x = (i % 4 - 1.5) * .179;
    const z = (Math.floor(i / 4) - 1) * .177;
    const y = .85 + (.025 * (i % 3));
    ellipsoid(produce, i % 5 === 1 ? appleGold : appleRed, x, y, z, .092, .081, .086);
    drum(produce, walnut, x, y + .074, z, .009, .040, .009);
    ellipsoid(produce, spinach, x + .033, y + .087, z, .038, .01, .016, false).rotation.z = .5;
  }
  sign("ORCHARD APPLES", "#394f3b", "#f6e6ae", produce, 0, .865, .395, .70, .12, 51);
  sign("$3.50 / kg", "#e8d7a7", "#513d2a", produce, .13, .63, .379, .48, .13, 57);

  const bakery = group(store, -3.22, 0, .40);
  for (const y of [.12, .30, .52]) cube(bakery, oak, 0, y, 0, .73, .15, .57);
  cube(bakery, walnut, 0, .57, 0, .62, .065, .48);
  for (let i = 0; i < 4; i++) {
    const loaf = group(bakery, (i - 1.5) * .145, .71, -.07 + .07 * (i % 2));
    loaf.rotation.set(-.29 + (i % 2) * .20, .14 * i, -.22 + .14 * i);
    ellipsoid(loaf, baguette, 0, 0, 0, .070, .268, .065);
    for (let j = 0; j < 4; j++) {
      const scoring = ellipsoid(loaf, loafCrumb, 0, -.131 + .083 * j, .057, .040, .016, .012, false);
      scoring.rotation.z = -.43;
    }
  }
  sign("BAKED TODAY", "#5d4935", "#f5dfad", bakery, 0, .48, .292, .54, .115, 55);
  for (let i = 0; i < 8; i++) {
    const root = group(basket, -.42 + i * .108, .79, -.24);
    root.rotation.set(.43 + (i % 2) * .2, .11 * i, -.48 + i * .12);
    mesh(root, taperedRoot, carrot, 0, .02, 0, 1, 1, 1);
    for (let j = -1; j < 2; j++) {
      const leaf = ellipsoid(root, j === 0 ? parsley : spinach, j * .038, .25, .012, .023, .096, .014);
      leaf.rotation.z = j * -.42;
    }
  }
  sign("CARROTS", "#916447", "#ffe2b6", basket, -.04, .55, .502, .53, .13, 64);
  function plant(parent, x, y, z, scale) {
    const pot = group(parent, x, y, z);
    pot.scale.setScalar(scale);
    drum(pot, copper, 0, .14, 0, .19, .28, .19);
    drum(pot, espresso, 0, .29, 0, .16, .047, .16);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399;
      const leaf = ellipsoid(pot, i % 3 ? sage : groceries[1], Math.cos(a) * .22, .47 + rng() * .27, Math.sin(a) * .21, .085, .23, .035);
      leaf.rotation.set(Math.sin(a) * .66, -a, -Math.cos(a) * .72);
    }
  }
  plant(store, -3.75, 0, -1.89, 1.2);
  plant(store, 2.43, 1.28, -.45, .62);

  const station = group(store, 1.33, 0, .45);
  cube(station, walnut, 0, .09, 0, 2.45, .15, 1.47);
  cube(station, jade, 0, .63, 0, 2.34, 1.03, 1.36);
  cube(station, oak, 0, 1.18, 0, 2.55, .12, 1.57);
  cube(station, porcelain, 0, 1.239, 0, 2.43, .036, 1.45);
  for (let i = 0; i < 19; i++) cube(station, sage, (i - 9) * .12, .64, .697, .028, .82, .035);
  for (const x of [-1.14, 1.14]) cube(station, oak, x, .64, .703, .063, .96, .041);
  sign("CHECKOUT", "#305847", "#f2e1b5", station, .15, .72, .729, 1.04, .27, 76);
  const garland = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-1.1, 1.10, .758), new THREE.Vector3(0, .89, .758), new THREE.Vector3(1.1, 1.10, .758));
  mesh(station, new THREE.TubeGeometry(garland, 24, .010, 5, false), cream, 0, 0, 0, 1, 1, 1, false);
  const pennant = new THREE.Shape();
  pennant.moveTo(-.067, 0); pennant.lineTo(.067, 0); pennant.lineTo(0, -.11); pennant.closePath();
  const pennantGeometry = new THREE.ShapeGeometry(pennant);
  const pennantPalette = [palePink, lemon, cream];
  pennantPalette.forEach(material => { material.side = THREE.DoubleSide; });
  for (let i = 0; i < 11; i++) {
    const point = garland.getPoint((i + 1) / 12);
    mesh(station, pennantGeometry, pennantPalette[i % 3], point.x, point.y, point.z + .012, 1, 1, 1, false);
  }
  const register = group(store, .59, 1.28, .91);
  register.rotation.y = -.31;
  cube(register, charcoal, 0, .039, 0, .49, .078, .43);
  cube(register, charcoal, 0, .18, -.13, .11, .26, .095);
  const terminal = group(register, 0, .35, -.13);
  terminal.rotation.x = -.12;
  cube(terminal, charcoal, 0, 0, 0, .51, .30, .079);
  const screen = canvasTexture(256, 128, () => {});
  screen.colorSpace = THREE.SRGBColorSpace;
  mesh(terminal, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: screen }), 0, 0, .041, .444, .23, 1, false);
  const keys = [];
  for (let i = 0; i < 12; i++) {
    keys.push(cube(register, i === 11 ? sage : porcelain, (i % 4 - 1.5) * .074, .092, .085 + Math.floor(i / 4) * .047, .056, .023, .038, false));
  }
  const receiptStrip = group(register, .185, .083, -.05);
  for (let i = 0; i < 8; i++) {
    const strip = cube(receiptStrip, cream, 0, i * .012, -i * i * .0024, .105, .004, .033, false);
    strip.rotation.x = i * .1;
  }
  const kraft = surface("#c0a076", { bumpMap:fiber, bumpScale:.045, roughness:.98 });
  const bag = group(station, .80, 1.255, -.39);
  cube(bag, kraft, 0, .17, 0, .32, .34, .20);
  for (const x of [-.16, .16]) cube(bag, walnut, x, .17, 0, .014, .31, .205, false);
  for (const z of [-.078, .078]) {
    const handle = mesh(bag, torus, walnut, 0, .34, z, .092, .103, .065);
    handle.scale.z = .06;
  }
  sign("PURR-CHASE", "#caad81", "#58462d", bag, 0, .19, .102, .24, .085, 70);
  const tote = group(station, .62, 1.25, .25);
  cube(tote, oak, 0, .122, 0, .43, .238, .30);
  const toteHandle = mesh(tote, torus, walnut, 0, .24, 0, .147, .163, .090);
  toteHandle.rotation.y = .06;
  for (let i = 0; i < 4; i++) ellipsoid(tote, groceries[i], (i - 1.5) * .088, .23, 0, .059, .063, .06);

  const shopper = group(scene, -2.15, .01, 1.28);
  const torso = group(shopper, 0, 0, 0);
  ellipsoid(torso, coat, 0, .88, 0, .43, .50, .28);
  ellipsoid(torso, cream, 0, 1.18, .22, .17, .13, .10);
  const seam = ellipsoid(torso, sage, 0, .83, .281, .018, .31, .021, false);
  seam.rotation.z = -.025;
  for (const y of [.66, .82, .98]) ellipsoid(torso, brass, .057, y, .289, .034, .034, .022, false);
  for (const x of [-.19, .19]) {
    const pocket = ellipsoid(torso, sage, x, .72, .246, .12, .086, .031, false);
    pocket.rotation.z = x > 0 ? -.24 : .24;
  }
  const arms = [-1, 1].map(side => {
    const arm = group(torso, .34 * side, 1.10, .014);
    arm.rotation.z = .26 * side;
    ellipsoid(arm, coat, side * .04, -.19, 0, .125, .235, .121);
    ellipsoid(arm, sage, side * .05, -.33, .008, .122, .068, .118);
    ellipsoid(arm, espresso, side * .05, -.41, .018, .103, .106, .104);
    return arm;
  });
  const feet = [-1, 1].map(side => {
    const foot = group(shopper, .20 * side, .47, .02);
    ellipsoid(foot, espresso, 0, -.18, -.016, .13, .223, .13);
    ellipsoid(foot, espresso, 0, -.36, .075, .158, .101, .193);
    return foot;
  });
  const head = group(torso, 0, 1.64, .052);
  ellipsoid(head, pumpkin, 0, 0, 0, .55, .42, .40);
  for (const side of [-1, 1]) {
    const ear = ellipsoid(head, copper, .386 * side, .308, -.015, .185, .211, .116);
    ear.rotation.z = -.32 * side;
    const earInner = ellipsoid(head, almond, .39 * side, .322, .064, .115, .128, .064);
    earInner.rotation.z = -.33 * side;
    const cheek = ellipsoid(head, cream, .362 * side, -.129, .213, .204, .16, .174);
    cheek.rotation.z = .13 * side;
    const patch = ellipsoid(head, copper, .24 * side, .025, .315, .14, .169, .091);
    patch.rotation.z = .19 * side;
    ellipsoid(head, almond, .229 * side, .145, .36, .102, .049, .045).rotation.z = -.21 * side;
    ellipsoid(head, eye, .213 * side, .018, .393, .055, .067, .043);
    ellipsoid(head, twinkle, .213 * side - .018, .043, .432, .017, .019, .009, false);
  }
  ellipsoid(head, almond, -.080, -.145, .346, .135, .105, .117);
  ellipsoid(head, almond, .080, -.145, .346, .135, .105, .117);
  ellipsoid(head, eye, 0, -.101, .461, .068, .049, .041);
  ellipsoid(head, twinkle, -.013, -.083, .498, .020, .009, .005, false);

  const furPoints = [], furColors = [];
  for (let i = 0; i < 5600; i++) {
    const y = rng() * 2 - 1;
    const a = rng() * Math.PI * 2;
    const radius = Math.sqrt(1 - y * y);
    const x = Math.cos(a) * radius, z = Math.sin(a) * radius;
    if (z > .56 && y < .42) continue;
    const length = .012 + rng() * .024;
    furPoints.push(x * .548, y * .418, z * .398,
      x * (.548 + length), y * (.418 + length) - .005, z * (.398 + length));
    const shade = new THREE.Color(i % 4 ? "#b9663a" : "#eaa570").multiplyScalar(.8 + rng() * .3);
    furColors.push(shade.r, shade.g, shade.b, shade.r, shade.g, shade.b);
  }
  const furGeometry = new THREE.BufferGeometry();
  furGeometry.setAttribute("position", new THREE.Float32BufferAttribute(furPoints, 3));
  furGeometry.setAttribute("color", new THREE.Float32BufferAttribute(furColors, 3));
  head.add(new THREE.LineSegments(furGeometry, new THREE.LineBasicMaterial({ vertexColors:true, transparent:true, opacity:.52 })));

  const tail = group(shopper, -.24, .63, -.19);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-.28, -.13, -.13), new THREE.Vector3(-.67, -.16, -.16),
    new THREE.Vector3(-.99, -.06, -.10), new THREE.Vector3(-1.14, .11, .02)
  ]);
  const tube = new THREE.TubeGeometry(curve, 48, .142, 14, false);
  const position = tube.attributes.position;
  const colors = [];
  for (let ring = 0; ring <= 48; ring++) {
    const center = curve.getPointAt(ring / 48);
    const radiusScale = Math.max(.15, Math.sin(Math.PI * (ring / 48) ** 1.3) ** .44) * 1.28;
    const color = new THREE.Color(Math.floor(ring / 6) % 2 ? "#9c4228" : "#c97240");
    for (let segment = 0; segment < 15; segment++) {
      const i = ring * 15 + segment;
      position.setXYZ(i, center.x + (position.getX(i) - center.x) * radiusScale,
        center.y + (position.getY(i) - center.y) * radiusScale, center.z + (position.getZ(i) - center.z) * radiusScale);
      colors.push(color.r, color.g, color.b);
    }
  }
  tube.computeVertexNormals();
  tube.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh(tail, tube, surface("#ffffff", { vertexColors:true, bumpMap:fiber, bumpScale:.034 }), 0, 0, 0, 1, 1, 1);

  const clerk = group(scene, 1.43, .47, -.23);
  const catFur = surface("#e7cbb0", { bumpMap:fiber, bumpScale:.038 });
  const catPatch = surface("#a76342", { bumpMap:fiber, bumpScale:.038 });
  const catDark = surface("#60554e", { bumpMap:fiber, bumpScale:.033 });
  const earPink = surface("#bd817b", { bumpMap:fiber, bumpScale:.029 });
  ellipsoid(clerk, catFur, 0, .69, 0, .29, .41, .24);
  ellipsoid(clerk, groceries[0], 0, .66, .203, .206, .268, .052);
  ellipsoid(clerk, brass, -.135, .79, .24, .026, .026, .016, false);
  ellipsoid(clerk, brass, .135, .79, .24, .026, .026, .016, false);
  const clerkArm = group(clerk, -.21, .91, .075);
  ellipsoid(clerkArm, catFur, 0, -.16, .008, .086, .181, .087);
  ellipsoid(clerkArm, almond, 0, -.35, .02, .081, .083, .079);
  const clerkHand = group(clerkArm, 0, -.355, .033);
  const catHead = group(clerk, 0, 1.20, 0);
  ellipsoid(catHead, catFur, 0, 0, 0, .333, .258, .247);
  const earProfile = new THREE.Shape();
  earProfile.moveTo(-.105, -.025);
  earProfile.quadraticCurveTo(-.12, .03, -.075, .12);
  earProfile.lineTo(-.022, .259);
  earProfile.quadraticCurveTo(0, .296, .025, .248);
  earProfile.lineTo(.102, .025);
  earProfile.quadraticCurveTo(.108, -.025, .069, -.035);
  earProfile.closePath();
  const catEar = new THREE.ExtrudeGeometry(earProfile, { depth:.045, bevelEnabled:true, bevelSize:.017,
    bevelThickness:.012, bevelSegments:3, curveSegments:12 });
  for (const side of [-1, 1]) {
    const ear = group(catHead, side * .218, .153, -.026);
    ear.rotation.z = -.30 * side;
    mesh(ear, catEar, side < 0 ? catPatch : catDark, 0, 0, 0, 1, 1, 1);
    mesh(ear, catEar, earPink, .004, .027, .051, .63, .68, .20, false);
    const patch = ellipsoid(catHead, side < 0 ? catPatch : catDark, side * .208, .12, .129, .125, .137, .091);
    patch.rotation.z = -.27 * side;
    ellipsoid(catHead, eye, side * .113, .007, .222, .042, .056, .047);
    ellipsoid(catHead, twinkle, side * .113 - .013, .028, .263, .011, .014, .007, false);
    ellipsoid(catHead, cream, side * .064, -.089, .222, .092, .072, .065);
    for (let i = 0; i < 3; i++) {
      const whisker = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(side * .103, -.085 + i * .019, .280),
        new THREE.Vector3(side * .223, -.070 + i * .015, .286),
        new THREE.Vector3(side * (.345 + i * .012), -.128 + i * .057, .246)
      );
      mesh(catHead, new THREE.TubeGeometry(whisker, 10, .0036, 5, false), cream, 0, 0, 0, 1, 1, 1, false);
    }
  }
  ellipsoid(catHead, earPink, 0, -.062, .286, .045, .029, .025);
  const shopperHand = group(arms[1], .052, -.414, .040);

  const tray = group(scene, 0, 0, 0);
  cube(tray, walnut, 0, .029, 0, .39, .063, .29);
  for (const side of [-1, 1]) {
    cube(tray, oak, 0, .083, .14 * side, .40, .073, .026);
    cube(tray, oak, .19 * side, .083, 0, .027, .073, .28);
  }
  ellipsoid(tray, groceries[2], -.108, .125, .033, .067, .064, .060);
  ellipsoid(tray, sage, -.11, .185, .035, .027, .014, .013, false);
  drum(tray, groceries[3], .106, .144, .021, .053, .19, .053);
  drum(tray, cream, .106, .245, .021, .040, .026, .040);

  const carton = group(scene, 0, 0, 0);
  cube(carton, groceries[0], 0, .094, 0, .13, .181, .107);
  cube(carton, porcelain, 0, .194, 0, .11, .020, .093);
  sign("OATS", "#b77852", "#fff0c8", carton, 0, .100, .054, .111, .074, 70);
  const scanner = group(station, -.12, 1.263, .23);
  cube(scanner, charcoal, 0, .011, 0, .32, .032, .22);
  const scannerGlow = new THREE.MeshBasicMaterial({ color:"#663e3b" });
  cube(scanner, scannerGlow, 0, .030, 0, .224, .004, .027, false);
  const coupon = group(scene, 0, 0, 0);
  cube(coupon, cream, 0, 0, 0, .31, .176, .009, false);
  const couponArt = {
    valid: sign("SAVE10", "#e8bb63", "#3a301f", coupon, 0, 0, .006, .296, .159, 77),
    typo: sign("SAV10", "#e2b463", "#432e18", coupon, 0, 0, .006, .296, .159, 75),
    minimum: sign("MIN60", "#a5b9a0", "#234936", coupon, 0, 0, .006, .296, .159, 75),
    excluded: sign("FOOD10", "#8e9ead", "#132f3d", coupon, 0, 0, .006, .296, .159, 75),
    expired: sign("EXPIRED", "#ad695b", "#fff0da", coupon, 0, 0, .006, .296, .159, 71),
    custom: sign("COUPON", "#e8bb63", "#3a301f", coupon, 0, 0, .006, .296, .159, 74)
  };
  coupon.visible = false;

  for (const x of [-1.76, 1.33]) {
    drum(store, walnut, x, 3.16, -.67, .018, .61, .018);
    const pendant = mesh(store, new THREE.CylinderGeometry(.11, .32, .25, 36), brass, x, 2.83, -.67, 1, 1, 1);
    pendant.castShadow = false;
    ellipsoid(store, new THREE.MeshBasicMaterial({ color:"#ffe8b6" }), x, 2.72, -.67, .23, .027, .23, false);
    const glow = new THREE.PointLight("#ffd8ad", 2.1, 3.5);
    glow.position.set(x, 2.64, -.67);
    scene.add(glow);
  }
  scene.add(new THREE.HemisphereLight("#fff0d4", "#677864", 2.1));
  const key = new THREE.DirectionalLight("#ffe3bb", 3.0);
  key.position.set(-3, 6.4, 4.0);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  Object.assign(key.shadow.camera, { left:-5, right:5, top:5, bottom:-5, near:.1, far:16 });
  key.shadow.normalBias = .029;
  key.shadow.radius = 3;
  key.shadow.bias = -.00015;
  scene.add(key);
  const fill = new THREE.DirectionalLight("#bcdde4", 1.0);
  fill.position.set(4, 3, -1.5);
  scene.add(fill);

  const target = new THREE.Vector3(), desired = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3(), focusTarget = new THREE.Vector3();
  const orbitUp = new THREE.Vector3(0, 1, 0);
  const projected = new THREE.Vector3();
  const shopAnchors = {
    bakery:new THREE.Vector3(-3.20, 1.27, .48),
    produce:new THREE.Vector3(3.31, 1.29, -1.01),
    cashier:new THREE.Vector3(1.42, 2.08, -.05)
  };
  const registerAnchor = new THREE.Vector3();
  const presentation = { walk:.14, reach:0, camera:0, tilt:0, zoom:1, explore:false, focus:"", register:"ready", total:"$50.00", phase:"ready", coupon:"valid" };
  const counterTray = new THREE.Vector3(.44, 1.272, 1.03);
  const scanSpot = new THREE.Vector3(1.21, 1.34, .68);
  const packingSpot = new THREE.Vector3(1.62, 1.253, 1.02);
  const couponSpot = new THREE.Vector3(.63, 1.41, .84);
  const readerSpot = new THREE.Vector3(.80, 1.36, .62);
  const handPosition = new THREE.Vector3(), clerkPosition = new THREE.Vector3();
  const trayOffset = new THREE.Vector3(.068, -.075, .045);
  const cartonOffset = new THREE.Vector3(.006, .063, -.044);
  const couponOffset = new THREE.Vector3(.060, .065, .060);
  const shopperTarget = new THREE.Vector3(), clerkTarget = new THREE.Vector3();
  const pickupSpot = new THREE.Vector3(), propTarget = new THREE.Vector3();
  const armDown = new THREE.Vector3(0, -1, 0), armDirection = new THREE.Vector3();
  const armRotation = new THREE.Quaternion();
  let previousTime = 0;
  let liveDelivery = 0, liveScan = 0, livePacked = 0, liveCoupon = 0, liveRead = 0;

  function aimArm(arm, point, weight) {
    arm.parent.worldToLocal(armDirection.copy(point));
    armDirection.sub(arm.position).normalize();
    armRotation.setFromUnitVectors(armDown, armDirection);
    arm.quaternion.slerp(armRotation, weight);
  }
  let previousScreen = "";
  let lastPose = .14, liveWalk = .14, liveReach = 0, liveCamera = 0;
  let liveTilt = 0, liveZoom = 1, liveFocus = 0;
  let width = 0, height = 0;
  function updateScreen() {
    const stamp = presentation.register + presentation.total + (presentation.expected || "");
    if (stamp === previousScreen) return;
    previousScreen = stamp;
    const ctx = screen.image.getContext("2d");
    ctx.fillStyle = presentation.register === "expired" ? "#512b26" : "#19372d";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#d8f0c5";
    ctx.font = "bold 20px monospace";
    const labels = { ready:"REGISTER OPEN", scanning:"SCANNING ITEMS", subtotal:"SUBTOTAL", typing:"CHECKING COUPON",
      calculating:"DISCOUNT FOUND", valid:"CODE APPLIED", expired:"REVIEW NEEDED", resolved:"EXPECTED RESULT" };
    ctx.fillText(labels[presentation.register], 12, 32);
    if (presentation.register === "resolved") {
      ctx.font = "16px sans-serif";
      const lines = [""];
      for (const word of presentation.expected.trim().split(/\s+/)) {
        const i = lines.length - 1;
        const line = lines[i] ? lines[i] + " " + word : word;
        if (lines[i] && ctx.measureText(line).width > 231) lines.push(word);
        else lines[i] = line;
      }
      for (const [index, line] of lines.slice(0, 3).entries()) {
        ctx.fillText(line + (index === 2 && lines.length > 3 ? "…" : ""), 12, 58 + 22 * index, 230);
      }
    } else {
      ctx.font = "bold 46px monospace";
      ctx.fillText(presentation.total || "—", 12, 94, 229);
    }
    screen.needsUpdate = true;
  }
  function draw(time) {
    const nextWidth = host.clientWidth, nextHeight = host.clientHeight;
    if (nextWidth !== width || nextHeight !== height) {
      width = Math.max(1, nextWidth); height = Math.max(1, nextHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.fov = width / height < 1.35 ? 44 : 36;
      camera.updateProjectionMatrix();
    }
    const delta = Math.min(.1, (time - previousTime) / 1000 || .016);
    previousTime = time;
    const ease = reducedMotion ? 1 : 1 - Math.exp(-delta * 5);
    liveCamera = THREE.MathUtils.lerp(liveCamera, presentation.camera, ease);
    liveTilt = THREE.MathUtils.lerp(liveTilt, presentation.tilt, ease);
    liveZoom = THREE.MathUtils.lerp(liveZoom, presentation.zoom, ease);
    const pointOfInterest = shopAnchors[presentation.focus];
    if (pointOfInterest) focusTarget.copy(pointOfInterest);
    liveFocus = THREE.MathUtils.lerp(liveFocus, pointOfInterest ? 1 : 0, ease);
    const paused = presentation.register === "expired";
    if (!presentation.paused) {
      const walkEase = reducedMotion ? 1 : 1 - Math.exp(-delta * 2.0);
      liveWalk = THREE.MathUtils.lerp(liveWalk, presentation.walk, walkEase);
      liveReach = THREE.MathUtils.lerp(liveReach, presentation.reach, ease);
      const moving = Math.min(1, Math.abs(liveWalk - lastPose) / Math.max(delta, .012) * 2.4);
      lastPose = liveWalk;
      const t = reducedMotion ? 0 : time / 1000;
      const idle = paused ? 0 : 1;
      shopper.position.x = -2.34 + liveWalk * 2.12;
      shopper.position.z = 1.34 - liveWalk * .26;
      shopper.rotation.y = .25 + .37 * liveReach + moving * .38;
      torso.position.y = idle * (Math.sin(t * 3.1) * .012 + Math.abs(Math.sin(t * 10)) * .065 * moving);
      head.rotation.z = paused ? .15 : Math.sin(t * 1.9) * .036;
      head.rotation.x = .29 * liveReach - (paused ? .09 : 0);
      tail.rotation.y = liveReach * -.38 + idle * Math.sin(t * 3.9) * (.08 + .17 * moving);
      tail.rotation.z = idle * Math.sin(t * 3.4) * .035;
      for (let i = 0; i < feet.length; i++) {
        const swing = idle * Math.sin(t * 10 + i * Math.PI) * moving;
        feet[i].rotation.x = swing * .48;
        arms[i].rotation.x = -swing * .43;
      }
      const phase = presentation.phase;
      const carrying = phase === "ready" || phase === "approach";
      const scanning = phase === "scan";
      const packed = ["offer", "read", "math", "done", "expired", "resolved"].includes(phase);
      const offering = phase === "offer";
      const reading = ["read", "math", "done", "expired", "resolved"].includes(phase);
      liveDelivery = THREE.MathUtils.lerp(liveDelivery, carrying ? 0 : 1, ease);
      liveScan = THREE.MathUtils.lerp(liveScan, scanning || packed ? 1 : 0, ease);
      livePacked = THREE.MathUtils.lerp(livePacked, packed ? 1 : 0, ease);
      liveCoupon = THREE.MathUtils.lerp(liveCoupon, offering || reading ? 1 : 0, ease);
      liveRead = THREE.MathUtils.lerp(liveRead, reading ? 1 : 0, ease);
      arms[1].rotation.z = .26;
      shopperTarget.set(shopper.position.x + .37, .97, shopper.position.z + .39);
      if (phase === "handoff") shopperTarget.lerp(counterTray, .88);
      if (offering) shopperTarget.lerp(couponSpot, .78);
      aimArm(arms[1], shopperTarget, carrying || phase === "handoff" || offering ? .93 : liveReach * .18);
      shopperHand.getWorldPosition(handPosition);
      pickupSpot.copy(handPosition).add(trayOffset);
      tray.position.copy(pickupSpot).lerp(counterTray, liveDelivery);
      tray.rotation.y = -.14 * (1 - liveDelivery);
      carton.position.copy(tray.position).add(cartonOffset);
      propTarget.copy(scanSpot).lerp(packingSpot, livePacked);
      carton.position.lerp(propTarget, liveScan);
      carton.position.y += Math.sin(liveScan * Math.PI) * .21 + Math.sin(livePacked * Math.PI) * .14;
      carton.rotation.y = -.15 + Math.sin(liveScan * Math.PI) * .7;
      carton.rotation.z = scanning ? Math.sin(t * 5) * .08 : 0;

      const showingResult = phase === "resolved";
      terminal.rotation.y = THREE.MathUtils.lerp(terminal.rotation.y, showingResult ? -.24 : 0, ease);
      catHead.rotation.y = showingResult ? -.47 : presentation.focus === "cashier" ? .22 : -.19 - (scanning || offering || reading ? .23 : 0);
      catHead.rotation.x = scanning ? .25 : reading ? .19 : 0;
      catHead.rotation.z = idle * Math.sin(t * 1.7) * .035;
      clerkArm.rotation.set(-.12, 0, -.16);
      clerkTarget.copy(scanning ? carton.position : reading ? readerSpot : couponSpot);
      clerkTarget.y += scanning ? .12 : .033;
      aimArm(clerkArm, clerkTarget, scanning || offering || phase === "read" ? .95 : .11);
      clerkHand.getWorldPosition(clerkPosition);
      coupon.visible = liveCoupon > .05;
      coupon.scale.setScalar(Math.max(.02, liveCoupon));
      coupon.position.copy(handPosition).add(couponOffset);
      coupon.position.lerp(couponSpot, .40 + liveRead * .60).lerp(readerSpot, liveRead);
      if (phase === "read") coupon.position.lerp(clerkPosition, liveRead * .28);
      coupon.rotation.set(-.36 - liveRead * .47, .24, -.12 + Math.sin(liveRead * Math.PI) * .20);
      for (const [kind, art] of Object.entries(couponArt)) art.visible = kind === presentation.coupon;
      scannerGlow.color.set(scanning ? "#ff6257" : phase === "read" ? "#70c978" : "#663e3b");
      keys[11].position.y = .092 - liveReach * .013;
      receiptStrip.scale.setScalar(presentation.register === "valid" ? 1 : .27);
      updateScreen();
    }

    const close = liveWalk * .29;
    target.set(-.26 + close * .75, 1.39, -.05 + close * 1.8);
    desired.set(4.10 - close, 3.36 - close * .8, 8.03 - close * 3.5);
    if (camera.aspect < 1.2) {
      desired.x -= .55;
      desired.z += 1.5;
      target.x -= .08;
    }
    cameraOffset.copy(desired).sub(target).applyAxisAngle(orbitUp, liveCamera);
    cameraOffset.y += liveTilt;
    target.lerp(focusTarget, liveFocus * .72);
    camera.position.copy(target).add(cameraOffset);
    const zoom = liveZoom * (1 + liveFocus * .18);
    if (Math.abs(camera.zoom - zoom) > .001) {
      camera.zoom = zoom;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(target);
    renderer.render(scene, camera);
    if (presentation.explore) {
      for (const [name, point] of Object.entries(shopAnchors)) {
        projected.copy(point).project(camera);
        positionShopSpots(name, (projected.x + 1) * 50, (1 - projected.y) * 50);
      }
    }
    if (paused) {
      terminal.getWorldPosition(registerAnchor).project(camera);
      const x = THREE.MathUtils.clamp((registerAnchor.x + 1) * 50, 22, 78);
      const y = THREE.MathUtils.clamp((1 - registerAnchor.y) * 50, 27, 71);
      positionQuestion(x, y);
    }
  }

  let visible = true;
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  observer.observe(host);
  renderer.setAnimationLoop((clock) => {
    if (visible && !document.hidden) draw(clock);
  });
  draw(0);
  return (next) => {
    if (next.restart) {
      liveWalk = lastPose = next.walk;
      liveDelivery = liveScan = livePacked = liveCoupon = liveRead = liveReach = 0;
    }
    Object.assign(presentation, next);
  };
}
