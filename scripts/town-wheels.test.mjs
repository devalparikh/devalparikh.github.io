import test from "node:test";
import assert from "node:assert/strict";
import { BoxGeometry, Color, Group, InstancedMesh, Matrix4, MeshBasicMaterial } from "three";
import { fitWheels } from "../src/components/photography/town/wheels.ts";
import { instanceBatch, pruneScenery } from "../src/components/photography/town/instance-batch.ts";
import { blockLoop, lapDistance } from "../src/components/photography/town/motion.ts";

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) < tolerance, `Expected ${expected}, got ${actual}`);
}

test("tread follows road distance through a stop, a reversal and a turn at miniature scale", () => {
  const radius = 0.18, track = 0.31;
  const body = new Group();
  body.scale.setScalar(0.4);
  const model = { group(x, y, z, parent) {
    const hub = new Group();
    parent.add(hub);
    hub.position.set(x, y, z);
    return hub;
  } };
  const roll = fitWheels(model, body, radius, [{ x: -0.46, track }, { x: 0.46, track }], () => {});
  const lap = 2 * Math.PI * radius * body.scale.x;
  roll(lap);
  for (const hub of body.children) near(hub.rotation.z, -2 * Math.PI);
  roll(lap);
  for (const hub of body.children) near(hub.rotation.z, -2 * Math.PI);
  roll(-lap);
  for (const hub of body.children) near(hub.rotation.z, 2 * Math.PI);

  const turn = Math.PI / 2;
  roll(lap, turn);
  for (const hub of body.children)
    near(-hub.rotation.z * radius, lap / body.scale.x + hub.position.z * turn);
});

test("graded route distance follows the surface and stays continuous between laps", () => {
  // A unit circle in a tilted plane still travels one circumference per lap.
  const distance = lapDistance(u => {
    const a = u * 2 * Math.PI;
    return [Math.cos(a), Math.sin(a) * 0.6, Math.sin(a) * 0.8];
  });
  for (const lap of [0, 0.25, 0.9999, 1, 1.0001, 2.3])
    near(distance(lap), 2 * Math.PI * lap, 0.0001);
});

test("baking preserves the hubs and the passenger's nested joints through a turn", () => {
  const block = new Group();
  block.position.z = -29.16;
  const body = new Group();
  body.userData.moving = true;
  block.add(body, new Group());
  const model = { group(x, y, z, parent) {
    const child = new Group();
    child.position.set(x, y, z);
    parent.add(child);
    return child;
  } };
  const roll = fitWheels(model, body, 0.18, [{ x: -0.5, track: 0.36 }, { x: 0.5, track: 0.36 }], () => {});
  const chest = model.group(0, 0.4, 0, body);
  const head = model.group(0, 0.4, 0, chest);
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 5);
  const parts = instanceBatch(mesh);
  const axle = new Matrix4();
  for (const hub of body.children.slice(0, 4)) parts.append(block, hub, axle, new Color(), true);
  parts.append(block, head, axle, new Color(), true);
  block.updateMatrixWorld();
  pruneScenery(block);
  assert.equal(block.children.length, 1);
  body.position.set(1, 0, 6);
  body.rotation.y = Math.PI / 2;
  roll(1, Math.PI / 2);
  block.updateMatrixWorld();
  parts.sync(true);
  const matrix = new Matrix4();
  for (let i = 0; i < 5; i++) {
    mesh.getMatrixAt(i, matrix);
    near(matrix.elements[12], i === 4 ? 1 : 1 + (i % 2 ? 0.36 : -0.36), 1e-5);
    near(matrix.elements[13], i === 4 ? 0.8 : 0.18, 1e-5);
    near(matrix.elements[14], -23.16 + (i === 4 ? 0 : i < 2 ? 0.5 : -0.5), 1e-5);
  }
});

test("repacking preserves static scenery and colours when a lot leaves and returns", () => {
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshBasicMaterial(), 4);
  const parts = instanceBatch(mesh);
  const a = new Group(), b = new Group();
  b.position.x = 10;
  b.updateMatrixWorld();
  for (const moving of [true, false]) {
    for (const lot of [a, b]) {
      parts.append(lot, lot, new Matrix4().makeTranslation(moving ? 1 : 2, 0, 0),
        new Color(lot === a ? "red" : "blue"), moving);
    }
  }
  parts.sync(true);
  a.visible = false;
  parts.sync(true);
  assert.equal(mesh.count, 2);
  b.position.x = 7;
  b.updateMatrixWorld();
  parts.sync(false);
  assert.equal(mesh.instanceMatrix.array[12], 8);
  assert.equal(mesh.instanceMatrix.array[28], 12);
  assert.deepEqual([...mesh.instanceColor.array.slice(0, 6)], [0, 0, 1, 0, 0, 1]);
  a.visible = true;
  parts.sync(true);
  assert.equal(mesh.count, 4);
  assert.deepEqual([12, 28, 44, 60].map(i => mesh.instanceMatrix.array[i]), [1, 8, 2, 12]);
});

test("street routes meet at the same speed and heading on both sides of each corner", () => {
  const route = blockLoop(7.17, 4.97, 0.52);
  const step = 0.0001;
  for (const start of [0, route.south, route.length / 2, route.length / 2 + route.south, route.length]) {
    for (const s of [start, start - 0.52 * Math.PI / 2]) {
      const a = route.at(s - step), b = route.at(s + step);
      near(Math.hypot(a.x - b.x, a.z - b.z), 2 * step);
      near(Math.cos(b.heading - a.heading), 1, 1e-7);
    }
  }
});
