import * as T from "three";
import { instanceBatch, pruneScenery } from "./instance-batch";
import { vehicleShapes } from "./vehicles";
import { printTexture, type Surface } from "./print";
import { spruceWhorl, inkCreases, arcade, mansard, bridgeArch, frond, gable, hull, ridge } from "./contours";

// Floodlit iron keeps its printed daytime pigment and gains amber fill at dusk.
type Pigment = string | { floodlit: string };

// Static details share geometry and instance buffers. Moving parts have their
// own local group, so an entire skiff or tree moves as one object.
export function model() {
  const root = new T.Group();
  let origin = root;
  const shapes = {
    ...vehicleShapes(),
    octagon: inkCreases(new T.CylinderGeometry(0.5, 0.5, 1, 8)),
    octagonalRoof: inkCreases(new T.ConeGeometry(0.5, 1, 8)),
    cupola: inkCreases(new T.LatheGeometry(
      [[0.5, 0], [0.46, 0.28], [0.37, 0.56], [0.23, 0.82], [0.08, 1]].map(([x, y]) => new T.Vector2(x, y)),
      8,
    )),
    obelisk: inkCreases(new T.CylinderGeometry(0.25, 0.37, 1, 4).rotateY(Math.PI / 4)),
    spruce: spruceWhorl(),
    basalt: new T.DodecahedronGeometry(0.53),
    arcade: inkCreases(arcade()),
    mansard: inkCreases(mansard()),
    hull: hull(),
    bridge: inkCreases(bridgeArch()),
    gable: inkCreases(gable()),
    rim: new T.TorusGeometry(0.46, 0.042, 5, 22),
    ridge: ridge(false),
    summit: ridge(true),
    frond: frond(),
    parasolPanel: new T.ConeGeometry(0.5, 1, 2, 1, true, 0, Math.PI / 4),
    canopyPanel: new T.ConeGeometry(0.5, 1, 1, 1, true, 0, Math.PI / 6),
    pool: new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    box: new T.BoxGeometry(1, 1, 1),
    leaf: new T.IcosahedronGeometry(0.53, 1),
    // Distant infill foliage and windows: a faceted crown and a single quad.
    canopy: new T.IcosahedronGeometry(0.53, 0),
    pane: new T.PlaneGeometry(1, 1),
    post: new T.CylinderGeometry(0.5, 0.5, 1, 6),
    // Soft hem, fitted waist and rounded shoulders, also used by the
    // lighter street figures. The profile closes at the collar.
    coat: new T.LatheGeometry(
      [[0, -0.5], [0.46, -0.48], [0.43, -0.1], [0.5, 0.27], [0.43, 0.41], [0, 0.53]]
        .map(([r, y]) => new T.Vector2(r, y)), 10,
    ),
    bead: new T.SphereGeometry(0.5, 8, 6),
    round: new T.SphereGeometry(0.5, 14, 10),
    drum: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    cone: new T.ConeGeometry(0.5, 1, 12),
    spire: inkCreases(new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4)),
  };
  // Keep the fill aliases for scenery. Most can now share the same draw
  // as moving parts because only the moving prefix is uploaded per frame.
  const aliases: Record<string, keyof typeof shapes | Surface> = {
    fillBox: "box", fillMasonry: "masonry", fillSlate: "slate", fillSetts: "setts",
    fillMeadow: "meadow", fillLagoon: "lagoon", fillSpruce: "spruce",
    fillDrum: "post", fillRound: "round", fillGable: "gable", fillMansard: "mansard",
    fillCone: "cone", fillOctagon: "octagon", fillSpire: "octagonalRoof", fillHull: "hull",
  };
  // At map scale a head or lantern is only a few pixels wide. Share simpler
  // profiles for those batches, keeping their original silhouettes up close.
  const mapProfiles = new Map<T.BufferGeometry, T.BufferGeometry>([
    [shapes.bead, new T.SphereGeometry(0.5, 6, 4)],
    [shapes.round, new T.SphereGeometry(0.5, 9, 6)],
    [shapes.drum, new T.CylinderGeometry(0.5, 0.5, 1, 10)],
    [shapes.rim, new T.TorusGeometry(0.46, 0.042, 3, 12)],
  ]);
  const profileBatches: { mesh: T.InstancedMesh; near: T.BufferGeometry; far: T.BufferGeometry }[] = [];
  let distant = false;
  function setMapScale(next: boolean) {
    if (next === distant) return;
    distant = next;
    for (const { mesh, near, far } of profileBatches) mesh.geometry = next ? far : near;
  }
  const wash = { value: 1 };
  const waterTime = { value: 0 };
  function illustratedMaterial(ruled: boolean, surface?: Surface, creases = false, lamps = false, floodlit = false) {
    const material = new T.MeshLambertMaterial();
    if (surface) material.map = printTexture(surface);
    const projectUV = Boolean(surface && surface !== "foliage");
    material.customProgramCacheKey = () => `${ruled}-${surface === "lagoon"}-${projectUV}-${creases}-${lamps}-${floodlit}`;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { wash, waterTime });
      const varyings = "varying vec3 localPoint; varying vec3 faceNormal;\n";
      shader.vertexShader =
        varyings +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        localPoint = position; faceNormal = normal;

      `,
        );
      if (projectUV) {
        shader.vertexShader = shader.vertexShader.replace(
          "#include <uv_vertex>",
          `
          #include <uv_vertex>
          vec3 dimensions = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vec3 page = position * dimensions;
          vMapUv = (abs(normal.y) > 0.5 ? page.xz : abs(normal.x) > 0.5 ? page.zy : page.xy) * 0.5;
        `,
        );
      }
      if (surface === "lagoon") {
        shader.vertexShader = "uniform float waterTime;\n" + shader.vertexShader.replace(
          "#include <color_vertex>",
          "#include <color_vertex>\nvMapUv += vec2(waterTime * 0.075, waterTime * 0.042 + 0.035 * sin(vMapUv.x * 3.0 + waterTime));",
        );
      }
      if (lamps) {
        shader.vertexShader = "attribute float lamp; varying float lensLight;\n" +
          shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nlensLight = lamp;");
        shader.fragmentShader = "varying float lensLight;\n" + shader.fragmentShader;
      }
      if (creases) {
        shader.vertexShader = "attribute vec3 crease; varying vec3 inkEdge;\n" +
          shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ninkEdge = crease;");
        shader.fragmentShader = "varying vec3 inkEdge;\n" + shader.fragmentShader;
      }
      const lines = ruled
        ? `
        vec3 dist = (0.5 - abs(localPoint)) / max(fwidth(localPoint), vec3(0.0001)) + abs(faceNormal) * 1000.0;
        float nearest = min(dist.x, min(dist.y, dist.z));
        vec3 footprint = fwidth(localPoint);
        float width = 1.0 / max(max(footprint.x, footprint.y), max(footprint.z, 0.0001));
        stroke = max(stroke, (1.0 - smoothstep(0.0, 1.15, nearest)) * smoothstep(2.0, 8.0, width));
      `
        : creases ? `
        vec3 edgePx = inkEdge / max(fwidth(inkEdge), vec3(0.0001));
        stroke = max(stroke, 0.84 * (1.0 - smoothstep(0.12, 1.22, min(edgePx.x, min(edgePx.y, edgePx.z)))));
        ` : "";
      shader.fragmentShader =
        varyings +
        "uniform float wash;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          outgoingLight = mix(outgoingLight, diffuseColor.rgb, wash * 0.56);
          ${lamps ? "outgoingLight += diffuseColor.rgb * lensLight * (1.0 - wash) * 1.1;" : ""}
          ${floodlit ? "outgoingLight += vec3(1.0, 0.46, 0.095) * (1.0 - wash) * (0.32 + 1.35 * diffuseColor.r + 0.22 * abs(faceNormal.y));" : ""}
          float stroke = 0.58 * (1.0 - smoothstep(0.02, 0.22, abs(normal.z)));
          ${lines}
          outgoingLight = mix(outgoingLight, vec3(0.046, 0.041, 0.032), stroke * 0.98);
          #include <opaque_fragment>
        `,
        );
    };
    return material;
  }
  const paint = illustratedMaterial(false),
    ruled = illustratedMaterial(true);
  const thinPaint = illustratedMaterial(false);
  thinPaint.side = T.DoubleSide;
  const contourPaint = illustratedMaterial(false, undefined, true);
  const groundPaint = illustratedMaterial(false);
  groundPaint.vertexColors = true;
  const carTrim = illustratedMaterial(false, undefined, false, true);
  carTrim.vertexColors = true;
  const landforms: T.BufferGeometry[] = [];
  function ground(geometry: T.BufferGeometry) {
    landforms.push(geometry);
    const mesh = new T.Mesh(geometry, groundPaint);
    mesh.castShadow = mesh.receiveShadow = true;
    origin.add(mesh);
  }
  const leafPaint = illustratedMaterial(false, "foliage");
  const papers: T.MeshLambertMaterial[] = [];
  // One feathered ink wash for reflected lamplight on flat paving.
  const halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  const ctx = halo.getContext("2d")!;
  const falloff = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  falloff.addColorStop(0, "#ffdb9aff");
  falloff.addColorStop(0.52, "#ffcb855c");
  falloff.addColorStop(1, "#ffcb8500");
  ctx.fillStyle = falloff;
  ctx.fillRect(0, 0, 64, 64);
  const poolMap = new T.CanvasTexture(halo);
  poolMap.colorSpace = T.SRGBColorSpace;
  const pool = new T.MeshBasicMaterial({ map: poolMap, transparent: true, opacity: 0, depthWrite: false });
  const bulb = new T.MeshStandardMaterial({ color: "#e0d4b3", emissive: "#ffd490", emissiveIntensity: 0 });
  const finishes = new Map<string, T.Material>([
    ["teslaTrim", carTrim], ["carreraTrim", carTrim], ["ferrariTrim", carTrim], ["jeepTrim", carTrim],
    ["teslaWheel", carTrim], ["carreraWheel", carTrim], ["ferrariWheel", carTrim], ["jeepWheel", carTrim],
    ["pool", pool], ["round-bulb", bulb], ["box-bulb", bulb],
    ["box-floodlit", illustratedMaterial(true, undefined, false, false, true)],
    ["drum-floodlit", illustratedMaterial(false, undefined, false, false, true)],
    ["box", ruled], ["leaf", leafPaint], ["canopy", leafPaint], ["pane", ruled], ["hull", thinPaint], ["frond", thinPaint], ["parasolPanel", thinPaint],
  ]);
  const lit = new T.MeshStandardMaterial({ color: "#ffffff", emissive: "#ffae4c", emissiveIntensity: 0 });
  const glazing = new T.MeshStandardMaterial({
    color: "#b8d9cf",
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    roughness: 0.28,
  });
  const batches = new Map<
    T.Group,
    Map<
      string,
      {
        geometry: T.BufferGeometry;
        glow: boolean;
        glazed: boolean;
        transforms: T.Matrix4[];
        colors: T.Color[];
      }
    >
  >();
  const temp = new T.Object3D();
  const choreographies: ((t: number) => void)[] = [];
  const trees: T.Group[] = [];
  let seed = 93;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  function group(x: number, y: number, z: number, parent = origin) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function form(
    shape: keyof typeof shapes | Surface | keyof typeof aliases,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Pigment,
    parent = origin,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    // Finger joints, fruit and facial features occupy only a few pixels even in
    // the close-up. Reserve the smooth sphere profile for larger silhouettes.
    if (shape === "round" && typeof color === "string" && color !== "bulb" && Math.max(w, h, d) <= 0.22) shape = "bead";
    const look = aliases[shape] ?? shape;
    const geometry = look in shapes ? shapes[look as keyof typeof shapes] : shapes.box;
    if (!(look in shapes) && !finishes.has(look)) {
      const material = illustratedMaterial(true, look as Surface);
      papers.push(material);
      finishes.set(look, material);
    }
    let batch = batches.get(parent);
    if (!batch) batches.set(parent, (batch = new Map()));
    const glow = color === "glass";
    const fixture = color === "bulb";
    const glazed = color === "glazing";
    const key = look + (typeof color === "object" ? "-floodlit" : fixture ? "-bulb" : glow ? "-lit" : glazed ? "-glazed" : "");
    let parts = batch.get(key);
    if (!parts) batch.set(key, (parts = { geometry, glow, glazed, transforms: [], colors: [] }));
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    parts.transforms.push(temp.matrix.clone());
    // Most panes hold the sky; roughly one in five shows a lamp-lit room.
    const pane = glow ? (Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1 < 0.21 ? "#f4cf96" : "#8eafb0") : "";
    parts.colors.push(new T.Color(typeof color === "object" ? color.floodlit : glow ? pane : glazed || fixture ? "white" : color));
  }
  function beam(a: number[], b: number[], width: number, color: Pigment, parent = origin) {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b);
    const axis = end.clone().sub(start);
    const angles = new T.Euler().setFromQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize()),
    );
    start.lerp(end, 0.5);
    form(
      "drum",
      start.x,
      start.y,
      start.z,
      width,
      axis.length(),
      width,
      color,
      parent,
      angles.x,
      angles.y,
      angles.z,
    );
  }
  const textures: T.CanvasTexture[] = [];
  const signs: T.Material[] = [];
  function sign(
    word: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color: string,
    parent = origin,
  ) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#e8d7ae";
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, 502, 86);
    ctx.fillStyle = "#fff3d2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 50px Georgia";
    ctx.fillText(word, 256, 50, 454);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    textures.push(map);
    const material = new T.MeshBasicMaterial({ map });
    signs.push(material);
    const plaque = new T.Mesh(shapes.box, material);
    plaque.position.set(x, y, z);
    plaque.scale.set(w, h, 0.05);
    parent.add(plaque);
  }
  const lots: { group: T.Group; bounds?: T.Box3; start: number }[] = [];
  function place(x: number, z: number, height = 8) {
    origin = group(x, 0, z, root);
    // Include both lanes, the tallest roofs and the shadows they cast to
    // ground (+X, -Z). Sea and forest slabs span many lots (height 0).
    const bounds = !height ? undefined : new T.Box3(
      new T.Vector3(x - 7.5, -0.5, z - 8 - height * 0.53),
      new T.Vector3(x + 12 + height * 0.75, height, z + 8),
    );
    lots.push({ group: origin, bounds, start: choreographies.length });
    return origin;
  }
  const frustum = new T.Frustum();
  const projection = new T.Matrix4();
  const draws = new Map<string, ReturnType<typeof instanceBatch>>();
  let repack = true;
  function sync(camera: T.Camera, time: number) {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (let i = 0; i < lots.length; i++) {
      const { group, bounds, start } = lots[i];
      const visible = !bounds || frustum.intersectsBox(bounds);
      if (visible !== group.visible) repack = true;
      group.visible = visible;
      if (!visible) continue;
      // All routes are functions of absolute time, so returning to a street
      // picks up its current pose without stepping through missed frames.
      const end = lots[i + 1]?.start ?? choreographies.length;
      for (let j = start; j < end; j++) choreographies[j](time);
      group.updateMatrixWorld();
    }
    for (const draw of draws.values()) draw.sync(repack);
    repack = false;
  }
  function finish() {
    root.updateMatrixWorld(true);
    const counts = new Map<string, number>();
    for (const batch of batches.values())
      for (const [key, p] of batch) counts.set(key, (counts.get(key) ?? 0) + p.transforms.length);
    const entries = Array.from(batches, ([parent, batch]) => {
      let moving = Boolean(parent.userData.moving);
      let lot = parent;
      parent.traverseAncestors(a => {
        if (a.userData.moving) moving = true;
        if (a.parent === root) lot = a as T.Group;
      });
      return { parent, lot, moving, batch };
    });
    entries.sort((a, b) => Number(b.moving) - Number(a.moving));
    for (const { parent, lot, moving, batch } of entries) {
      for (const [key, p] of batch) {
        let draw = draws.get(key);
        if (!draw) {
          const mesh = new T.InstancedMesh(
            p.geometry,
            p.glow
              ? lit
              : p.glazed
                ? glazing
                : (finishes.get(key) ?? (p.geometry.hasAttribute("crease") ? contourPaint : paint)),
            counts.get(key)!,
          );
          const far = mapProfiles.get(p.geometry);
          if (far) profileBatches.push({ mesh, near: p.geometry, far });
          mesh.frustumCulled = false;
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
          // Tiny details (eyes, hands, wire hoops) fit inside the
          // shadows of their owners at the sun's texel size.
          mesh.castShadow = !p.glow && !p.glazed && key !== "pool" && key !== "bead" && key !== "rim";
          mesh.receiveShadow = true;
          draw = instanceBatch(mesh);
          draws.set(key, draw);
          root.add(mesh);
        }
        for (const [i, local] of p.transforms.entries()) draw.append(lot, parent, local, p.colors[i], moving);
      }
    }
    batches.clear();
    pruneScenery(root);
  }
  const onDispose: (() => void)[] = [];
  function dispose() {
    for (const cleanup of onDispose) cleanup();
    root.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) obj.dispose();
    });
    mapProfiles.forEach(g => g.dispose());
    Object.values(shapes).forEach((g) => g.dispose());
    textures.forEach((t) => t.dispose());
    signs.forEach((m) => m.dispose());
    papers.forEach((material) => {
      material.map?.dispose();
      material.dispose();
    });
    leafPaint.map?.dispose();
    leafPaint.dispose();
    landforms.forEach(g => g.dispose());
    groundPaint.dispose();
    carTrim.dispose();
    contourPaint.dispose();
    thinPaint.dispose();
    finishes.get("box-floodlit")!.dispose();
    finishes.get("drum-floodlit")!.dispose();
    ruled.dispose();
    paint.dispose();
    poolMap.dispose();
    pool.dispose();
    bulb.dispose();
    lit.dispose();
    glazing.dispose();
  }
  return {
    wash,
    waterTime,
    root,
    ground,
    place,
    sync,
    setMapScale,
    group,
    form,
    beam,
    sign,
    finish,
    dispose,
    onDispose,
    random,
    lit,
    bulb,
    pool,
    trees,
    choreographies,
  };
}
export type Model = ReturnType<typeof model>;
