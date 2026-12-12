import { Group, InstancedMesh, Matrix4, type Object3D, type Color, InstancedBufferAttribute } from "three";

// A moving parent drives its entire skeleton, including unmarked joints,
// props, wheel hubs and even empty attachment points such as a rod tip.
export function pruneScenery(node: Object3D): boolean {
  if (node.userData.moving) return true;
  for (const child of [...node.children]) {
    if (!pruneScenery(child)) node.remove(child);
  }
  return !(node instanceof Group) || node.children.length > 0;
}

type Joint = { parent: Group; local: Matrix4 };
type Range = { lot: Group; moving: boolean; start: number; count: number };

// Keep one draw per finish across the whole map. Compact visible lots only
// when the camera crosses a lot boundary. Moving instances come first so a
// normal frame uploads one contiguous prefix and leaves the scenery alone.
export function instanceBatch(mesh: InstancedMesh) {
  const ranges: Range[] = [];
  const joints: Joint[] = [];
  const active: Joint[] = [];
  const matrix = new Matrix4();
  const colors = new Float32Array(mesh.count * 3);
  const scenery = new Float32Array(mesh.count * 16);
  const tint = new InstancedBufferAttribute(new Float32Array(colors.length), 3);
  mesh.instanceColor = tint;
  let size = 0;
  function append(lot: Group, parent: Group, local: Matrix4, color: Color, moving: boolean) {
    const last = ranges.at(-1);
    if (last?.lot === lot && last.moving === moving) last.count++;
    else ranges.push({ lot, moving, start: size, count: 1 });
    color.toArray(colors, size * 3);
    if (moving) joints.push({ parent, local });
    else matrix.multiplyMatrices(parent.matrixWorld, local).toArray(scenery, size * 16);
    size++;
  }
  function sync(repack: boolean) {
    if (repack) {
      mesh.count = active.length = 0;
      for (const { lot, moving, start, count } of ranges) {
        if (!lot.visible) continue;
        const end = start + count;
        tint.array.set(colors.subarray(start * 3, end * 3), mesh.count * 3);
        if (moving) {
          for (let i = start; i < end; i++) active.push(joints[i]);
        } else {
          mesh.instanceMatrix.array.set(scenery.subarray(start * 16, end * 16), mesh.count * 16);
        }
        mesh.count += count;
      }
      mesh.visible = mesh.count > 0;
      tint.clearUpdateRanges();
      tint.addUpdateRange(0, mesh.count * 3);
      tint.needsUpdate = true;
    }
    for (let i = 0; i < active.length; i++) {
      const { parent, local } = active[i];
      mesh.setMatrixAt(i, matrix.multiplyMatrices(parent.matrixWorld, local));
    }
    const count = repack ? mesh.count : active.length;
    if (count) {
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, count * 16);
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { append, sync };
}
