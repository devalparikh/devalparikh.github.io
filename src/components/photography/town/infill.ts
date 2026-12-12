import { blockLoop } from "./motion";
import type { Group } from "three";
import type { Model } from "./model";

// The illustrated districts sit inside a continuous town rather than on bare
// paper. Every free lot in a ring around them is filled: terraced streets to
// the north and south, open sea past the Hawaiian coast, and spruce forest
// beyond the Swiss valley. Everything here is static and drawn through the
// `fill*` batches, so it adds instances but no per-frame work.

export type Grid = {
  pitch: number;
  rowPitch: number;
  curbWidth: number;
  curbDepth: number;
  roadCenterX: number;
  roadHeight: number;
  laneWidth: number;
  boulevardLane: number;
};

const chalk = "#f5deba",
  iron = "#334548",
  wood = "#86674d",
  sea = "#8fc0d8";
const walls = [
  "#c87967", "#b9b5c6", "#d9bd70", "#e3c5a0", "#a5b8b2", "#d3bc94", "#aebfc0", "#cb9580",
  "#e4c579", "#efe2c6", "#dca172", "#c7a39c", "#8fa6b5", "#b45b4a", "#f2eadb", "#47575c",
];
const roofs = ["#506777", "#a24b43", "#536c70", "#70917a", "#3f4a4f", "#8a6a55"];
const shirts = ["#bf5445", "#527f7c", "#dfae54", "#8a6f9e", "#657d89", "#f2eadb", "#c58a4e", "#334548"];
const awnings = ["#bf5445", "#527f7c", "#dfae54", "#657d89", "#a24b43"];

// A cell's terrain follows the neighbourhood it borders.
export type Fill = "city" | "sea" | "forest";
export function fillFor(col: number): Fill {
  if (col <= -2) return "sea";
  if (col >= 2) return "forest";
  return "city";
}

export function infill(m: Model, grid: Grid, occupied: [number, number][], radius = 4) {
  const { form, beam } = m;
  let seed = 4057;
  const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  const pick = <V,>(list: readonly V[]) => list[Math.floor(rand() * list.length)];
  const taken = new Set(occupied.map(([c, r]) => `${c},${r}`));
  const cells: { col: number; row: number; fill: Fill }[] = [];
  for (let row = -radius; row <= radius; row++)
    for (let col = -radius; col <= radius; col++)
      if (!taken.has(`${col},${row}`)) cells.push({ col, row, fill: fillFor(col) });

  const { pitch, rowPitch, curbWidth, curbDepth, roadCenterX, roadHeight } = grid;
  const sidewalk = 0.78;
  const city: { col: number; row: number }[] = [];

  // Sea and forest are each one continuous slab, laid just under the road
  // deck so the districts they surround sit on top without a seam.
  const span = (from: number, to: number, step: number) => [(from - 0.5) * step, (to + 0.5) * step];
  const [north, south] = span(-radius, radius, rowPitch);
  for (const [fill, from, to] of [["sea", -radius, -2], ["forest", 2, radius]] as const) {
    const [west, east] = span(from, to, pitch);
    const slab = m.place(roadCenterX, 0, 0);
    if (fill === "sea") form("fillLagoon", (west + east) / 2, -0.18, (north + south) / 2, east - west, 0.12, south - north, sea, slab);
    else form("fillMeadow", (west + east) / 2, -0.17, (north + south) / 2, east - west, 0.12, south - north, "#9cb298", slab);
  }

  for (const { col, row, fill } of cells) {
    const tall = row === -radius + 1;
    const lot = m.place(col * pitch, row * rowPitch, fill === "city" ? (tall ? 12 : 7) : 5);
    // Forest floors share the lowered slab.
    if (fill === "forest") lot.position.y = -0.11;
    if (fill === "sea") seaCell(lot, col, row);
    else if (fill === "forest") forestCell(lot);
    else {
      // The row just behind the map (north, away from the camera) rises into
      // mid-rise blocks without hiding any district. The rest stay terraces.
      cityCell(lot, tall);
      city.push({ col, row });
    }
  }

  function road(parent: Group) {
    form("fillBox", roadCenterX, roadHeight - 0.12, 0, pitch, 0.24, rowPitch, "#ded8cb", parent);
    form("fillBox", roadCenterX, -0.07, 0, curbWidth, 0.24, curbDepth, chalk, parent);
    for (let x = -4; x <= 8; x += 2)
      form("fillBox", x, roadHeight + 0.0005, rowPitch / 2 - 0.024, 0.79, 0.001, 0.046, "#f6e3ac", parent);
    for (const n of [-4, -2, 0, 2, 4])
      form("fillBox", roadCenterX + pitch / 2 - 0.024, roadHeight + 0.0005, n, 0.046, 0.001, 0.79, "#f6e3ac", parent);
  }

  function seaCell(parent: Group, col: number, row: number) {
    // A few moored skiffs and buoys break up the open water.
    if ((col + row) % 2 === 0) {
      for (let i = 0; i < 2; i++) {
        const x = roadCenterX + (rand() - 0.5) * 9,
          z = (rand() - 0.5) * 7,
          turn = rand() * Math.PI;
        form("fillHull", x, -0.09, z, 1.7, 0.3, 0.5, pick(["#f2eadb", "#bf5445", "#527f7c"]), parent, 0, turn);
        beam([x, 0.05, z], [x, 1.6, z], 0.04, wood, parent);
        form("fillBox", x + 0.25 * Math.cos(turn), 0.75, z - 0.25 * Math.sin(turn), 0.55, 1.1, 0.02, "#f7f1e2", parent, 0, turn);
      }
    }
    form("fillRound", roadCenterX + (rand() - 0.5) * 10, -0.1, (rand() - 0.5) * 8, 0.18, 0.18, 0.18, "#bf5445", parent);
  }

  function spruce(parent: Group, x: number, z: number, height: number) {
    form("fillDrum", x, height * 0.12, z, 0.1, height * 0.24, 0.1, wood, parent);
    for (let i = 0; i < 2; i++) {
      const spread = height * (0.52 - i * 0.17);
      form("fillSpruce", x, height * (0.36 + i * 0.3), z, spread, height * 0.5, spread,
        i % 2 ? "#6f8a6c" : pick(["#5e7d5f", "#7c9672", "#58735c"]), parent, 0, i * 1.27 + x);
    }
  }

  function canopy(parent: Group, x: number, z: number, height: number, color: string) {
    form("fillDrum", x, height * 0.25, z, 0.09, height * 0.5, 0.09, wood, parent);
    for (let j = 0; j < 3; j++) {
      const a = j * 2.1 + x * 3.1;
      form("canopy", x + 0.22 * Math.sin(a), height * (0.62 + j * 0.09), z + 0.22 * Math.cos(a),
        height * 0.42, height * 0.33, height * 0.42, j === 2 ? "#a7b98a" : color, parent, 0.2, a);
    }
  }

  function forestCell(parent: Group) {
    // Spruce stands crowd a clearing with a chalet or two on a gravel track.
    const clearing = { x: roadCenterX + (rand() - 0.5) * 6, z: (rand() - 0.5) * 4 };
    form("fillSetts", clearing.x, 0.07, clearing.z + 1.2, 0.6, 0.02, rowPitch, "#d8c9ac", parent);
    for (let i = 0; i < 46; i++) {
      const x = roadCenterX + (rand() - 0.5) * (pitch - 0.6),
        z = (rand() - 0.5) * (rowPitch - 0.6);
      if (Math.abs(x - clearing.x) < 2.6 && Math.abs(z - clearing.z) < 2.1) continue;
      if (Math.abs(x - clearing.x) < 0.7) continue;
      if (rand() < 0.82) spruce(parent, x, z, 1.5 + rand() * 1.6);
      else canopy(parent, x, z, 1.4 + rand() * 0.8, pick(["#839866", "#97a873", "#a2b97e"]));
    }
    chalet(parent, clearing.x - 0.9, clearing.z - 0.2, 1.6, 1.3);
    chalet(parent, clearing.x + 1.1, clearing.z + 0.6, 1.3, 1.1);
  }

  function chalet(parent: Group, x: number, z: number, w: number, h: number) {
    const wall = pick(["#e3c5a0", "#d3bc94", "#f2eadb"]),
      roof = pick(["#a24b43", "#536c70", "#8a6a55"]);
    form("fillMasonry", x, h / 2, z, w, h, 1.4, wall, parent);
    form("fillGable", x, h + 0.25, z, 1.4, 0.5, w, wall, parent, 0, Math.PI / 2);
    for (const side of [-1, 1])
      form("fillSlate", x + side * w * 0.27, h + 0.27, z, w * 0.62, 0.08, 1.62, roof, parent, 0, 0, -side * 0.62);
    for (const dx of [-0.3, 0.3]) {
      form("fillBox", x + dx * w, h * 0.55, z + 0.71, 0.26, 0.34, 0.03, "glass", parent);
      form("fillBox", x + dx * w, h * 0.55 - 0.2, z + 0.75, 0.36, 0.05, 0.1, wood, parent);
    }
    form("fillBox", x, h * 0.62, z + 0.74, w * 0.9, 0.05, 0.16, wood, parent);
  }

  function cityCell(parent: Group, tall: boolean) {
    road(parent);
    form("fillSetts", roadCenterX, 0.045, 0, curbWidth - 0.12, 0.045, curbDepth - 0.12, "#e4daca", parent);
    const W = curbWidth - 2 * sidewalk,
      D = curbDepth - 2 * sidewalk;
    const left = roadCenterX - W / 2;
    // South and north terraces run the full width of the block; east and
    // west terraces fill between them. Each faces its own street.
    const southDepth = 2.5, northDepth = tall ? 3.4 : 2.5;
    terrace(parent, left, D / 2 - southDepth / 2, W, southDepth, 0, false);
    terrace(parent, left + W, -D / 2 + northDepth / 2, W, northDepth, Math.PI, tall);
    const side = D - southDepth - northDepth;
    const z0 = D / 2 - southDepth;
    terrace(parent, roadCenterX + W / 2 - 1.2, z0, side, 2.4, Math.PI / 2, false);
    terrace(parent, roadCenterX - W / 2 + 1.2, z0 - side, side, 2.4, -Math.PI / 2, false);
    // The courtyard behind the terraces is gardens and a few trees.
    const cw = W - 4.8 - 0.4, cd = side - 0.4;
    const cz = (z0 + z0 - side) / 2;
    form("fillMeadow", roadCenterX, 0.08, cz, cw, 0.04, cd, "#a9bd8b", parent);
    for (let i = 0; i < 5; i++)
      canopy(parent, roadCenterX + (rand() - 0.5) * (cw - 1), cz + (rand() - 0.5) * (cd - 0.6),
        1.5 + rand() * 1.1, pick(["#839866", "#97a873", "#7d9a6a", "#a9a86f"]));
    for (let i = 0; i < 2; i++) {
      const x = roadCenterX + (rand() - 0.5) * (cw - 1.2), z = cz + (rand() - 0.5) * (cd - 0.8);
      form("fillBox", x, 0.25, z, 0.7, 0.4, 0.5, pick(["#c7a39c", "#a5b8b2", wood]), parent);
      form("fillBox", x, 0.48, z, 0.8, 0.06, 0.6, pick(roofs), parent);
    }
    walkers(parent, 12);
    // Street trees and lamps stand at the curb edge of every pavement.
    const edge = sidewalk * 0.16;
    const street = (x: number, z: number) => {
      if (rand() < 0.16) lamp(parent, x, z);
      else canopy(parent, x, z, 1.95 + rand() * 0.45, pick(["#839866", "#97b47e", "#8aa06d"]));
    };
    for (let x = left + 0.7; x < left + W - 0.4; x += 1.55 + rand() * 0.4) {
      street(x, curbDepth / 2 - edge);
      street(x, -curbDepth / 2 + edge);
    }
    for (let z = -D / 2 + 0.6; z < D / 2 - 0.4; z += 1.6 + rand() * 0.4) {
      street(roadCenterX + curbWidth / 2 - edge, z);
      street(roadCenterX - curbWidth / 2 + edge, z);
    }
  }

  // Pedestrians loop the pavement, between the street trees and the shop
  // fronts: a simple figure, since at this distance it is a few pixels tall.
  function walkers(parent: Group, count: number) {
    const hx = curbWidth / 2 - 0.55, hz = curbDepth / 2 - 0.55;
    const inner = blockLoop(hx, hz, 0.42), outer = blockLoop(hx + 0.1, hz + 0.1, 0.52);
    let previous = { reverse: false, speed: 0.36, start: 0 };
    for (let i = 0; i < count; i++) {
      const g = m.group(0, 0.07, 0, parent);
      g.userData.moving = true;
      g.scale.setScalar(0.8 + rand() * 0.12);
      const shirt = pick(shirts), legs = pick(["#334548", "#495669", "#7c6a58"]);
      const skin = pick(["#bd8060", "#956446", "#d9a584", "#af765b"]);
      const hair = pick(["#493930", "#684737", "#39383a", "#c9a46a"]);
      form("coat", 0, 0.58, 0, 0.32, 0.38, 0.22, shirt, g);
      form("round", 0, 0.855, 0.01, 0.21, 0.25, 0.2, skin, g);
      form("round", 0, 0.93, -0.014, 0.22, 0.15, 0.218, hair, g);
      form("round", 0, 0.85, 0.108, 0.048, 0.058, 0.05, skin, g);
      if (i % 3 === 0) form("round", 0, 0.91, -0.113, 0.14, 0.15, 0.12, hair, g);
      const bag = rand() < 0.4 ? pick(["#8a6a55", "#f2eadb", "#bf5445"]) : undefined;
      const stride = [-1, 1].map(side => {
        form("round", side * 0.045, 0.872, 0.1, 0.025, 0.029, 0.02, iron, g);
        const arm = m.group(side * 0.154, 0.686, 0, g);
        form("round", 0, -0.093, 0, 0.093, 0.269, 0.11, shirt, arm);
        form("round", 0, -0.243, 0.03, 0.073, 0.108, 0.083, skin, arm);
        if (bag && side === 1) {
          form("box", 0.031, -0.356, 0.032, 0.083, 0.156, 0.186, bag, arm);
          form("rim", 0.031, -0.269, 0.032, 0.117, 0.103, 0.13, wood, arm, 0, Math.PI / 2);
        }
        const hip = m.group(side * 0.069, 0.42, 0, g);
        form("post", 0, -0.186, 0, 0.1, 0.38, 0.104, legs, hip);
        form("round", 0, -0.38, 0.027, 0.116, 0.086, 0.18, iron, hip);
        return { hip, arm, side };
      });
      // Every third walker keeps pace beside the one before, as a couple.
      const couple = i % 3 === 2;
      const reverse = couple ? previous.reverse : i % 2 === 1, loop = reverse ? outer : inner;
      const speed = couple ? previous.speed : 0.32 + rand() * 0.12;
      const start = couple ? previous.start + 0.34 : rand() * loop.length;
      previous = { reverse, speed, start };
      m.choreographies.push(t => {
        const { x, z, heading } = loop.at(start + (reverse ? -1 : 1) * speed * t);
        g.position.x = roadCenterX + x;
        g.position.z = z;
        g.rotation.y = heading + (reverse ? 3 : 1) * Math.PI / 2;
        const swing = Math.sin(t * speed * 10 + start);
        for (const { hip, arm, side } of stride) {
          hip.rotation.x = side * 0.33 * swing;
          arm.rotation.x = -side * 0.29 * swing - 0.1;
        }
        g.position.y = 0.07 - 0.015 * swing * swing;
        g.rotation.z = 0.033 * swing;
      });
    }
  }

  function lamp(parent: Group, x: number, z: number) {
    form("fillDrum", x, 0.75, z, 0.05, 1.45, 0.05, iron, parent);
    form("fillBox", x, 1.52, z, 0.13, 0.16, 0.13, iron, parent);
    form("round", x, 1.47, z, 0.1, 0.11, 0.1, "bulb", parent);
  }

  // A run of narrow houses along one street, starting at (x, z). `turn`
  // rotates the run so local +x follows the street and local +z, the
  // facade, faces it.
  function terrace(parent: Group, x: number, z: number, length: number, depth: number, turn: number, tall: boolean) {
    const g = m.group(x, 0, z, parent);
    g.rotation.y = turn;
    let u = 0;
    while (u < length - 0.5) {
      let w = Math.min(length - u, 1.3 + rand() * 1.1);
      if (length - u - w < 1.1) w = length - u;
      const floors = tall
        ? (rand() < 0.55 ? 5 + Math.floor(rand() * 4) : 2 + Math.floor(rand() * 2))
        : 1 + Math.floor(rand() * 3);
      building(g, u + w / 2, 0, w - 0.02, depth - rand() * 0.25, floors);
      u += w;
    }
  }

  function building(parent: Group, x: number, z: number, w: number, d: number, floors: number) {
    const h = 1.45 + floors * 1.0 + 0.2;
    const wall = pick(walls),
      roof = pick(roofs);
    const b = m.group(x, 0, z, parent);
    form("fillMasonry", 0, h / 2, 0, w, h, d, wall, b);
    form("fillBox", 0, 0.1, 0, w + 0.06, 0.2, d + 0.04, chalk, b);
    form("fillBox", 0, h - 0.08, 0, w + 0.1, 0.16, d + 0.1, chalk, b);
    // Upper floors: framed sash windows, some with balconies or flower boxes.
    const cols = Math.max(1, Math.round(w / 0.62));
    const balconies = rand() < 0.3;
    for (let f = 0; f < floors; f++) {
      const y = 1.95 + f * 1.0;
      for (let i = 0; i < cols; i++) {
        const xx = w * ((i + 0.5) / cols - 0.5);
        form("pane", xx, y, d / 2 + 0.01, 0.36, 0.56, 1, chalk, b);
        form("pane", xx, y, d / 2 + 0.02, 0.27, 0.46, 1, rand() < 0.7 ? "glass" : "#55666b", b);
        if (balconies && f < 2 && i % 2 === 0) form("fillBox", xx, y - 0.3, d / 2 + 0.16, 0.44, 0.04, 0.24, iron, b);
        else if (rand() < 0.18) {
          form("fillBox", xx, y - 0.3, d / 2 + 0.09, 0.36, 0.08, 0.12, "#765742", b);
          form("canopy", xx, y - 0.22, d / 2 + 0.1, 0.34, 0.12, 0.12, rand() < 0.5 ? "#77905b" : "#d28075", b);
        }
      }
      // A couple of windows on the courtyard side read from rotated views.
      form("pane", 0, y, -d / 2 - 0.01, 0.27, 0.46, 1, "glass", b, 0, Math.PI);
    }
    // Ground floor: a shopfront with an awning, or a door and two windows.
    if (rand() < 0.45 && w > 1.1) {
      form("fillBox", 0, 0.7, d / 2 + 0.02, w * 0.86, 1.05, 0.04, iron, b);
      form("fillBox", 0, 0.72, d / 2 + 0.045, w * 0.74, 0.8, 0.02, "glass", b);
      form("fillBox", 0, 1.32, d / 2 + 0.24, w * 0.9, 0.05, 0.48, pick(awnings), b, 0.32);
    } else {
      form("fillBox", -w * 0.2, 0.5, d / 2 + 0.03, 0.3, 0.8, 0.04, pick([iron, "#a24b43", "#527f7c", wood]), b);
      form("fillBox", -w * 0.2, 0.16, d / 2 + 0.08, 0.44, 0.12, 0.16, chalk, b);
      form("fillBox", w * 0.2, 0.8, d / 2 + 0.03, 0.32, 0.5, 0.03, "glass", b);
    }
    // Rooflines: mostly flat with a cornice, some pitched, a few mansards.
    const style = rand();
    if (floors >= 4 || style < 0.55) rooftop(b, w, d, h, roof, floors >= 4);
    else if (style < 0.85) {
      // The same pitch as the district houses: a gable prism under two slopes.
      const k = d / 2.25;
      for (const side of [-1, 1])
        form("fillSlate", 0, h + 0.28, side * 0.62 * k, w + 0.14, 0.12, 1.52 * k, roof, b, side * 0.43);
      form("fillGable", 0, h + 0.25, 0, w, 0.54, d, wall, b);
      chimney(b, w * 0.3, h + 0.35, -d * 0.2);
    } else {
      form("fillMansard", 0, h + 0.35, 0, w + 0.05, 0.7, d + 0.05, roof, b);
      const dormers = Math.max(1, Math.round(w / 0.9));
      for (let i = 0; i < dormers; i++) {
        const xx = w * ((i + 0.5) / dormers - 0.5);
        form("fillBox", xx, h + 0.32, d / 2 - 0.02, 0.3, 0.36, 0.18, chalk, b);
        form("fillBox", xx, h + 0.32, d / 2 + 0.075, 0.2, 0.24, 0.02, "glass", b);
      }
      chimney(b, -w * 0.3, h + 0.55, 0);
    }
  }

  function chimney(parent: Group, x: number, y: number, z: number) {
    form("fillBox", x, y + 0.2, z, 0.26, 0.6, 0.22, "#b45b4a", parent);
    form("fillBox", x, y + 0.52, z, 0.32, 0.06, 0.28, chalk, parent);
    for (const dx of [-0.06, 0.06]) form("fillDrum", x + dx, y + 0.61, z, 0.07, 0.13, 0.07, "#8a6a55", parent);
  }

  // Flat roofs collect the city's clutter: units, vents, skylights, tanks
  // and the odd roof garden.
  function rooftop(parent: Group, w: number, d: number, h: number, roof: string, tall: boolean) {
    form("fillBox", 0, h + 0.03, 0, w - 0.1, 0.06, d - 0.1, roof, parent);
    const spots = Math.max(1, Math.round((w * d) / 1.6));
    for (let i = 0; i < spots; i++) {
      const x = (rand() - 0.5) * (w - 0.5),
        z = (rand() - 0.5) * (d - 0.5),
        kind = rand();
      if (kind < 0.35) {
        form("fillBox", x, h + 0.17, z, 0.34, 0.22, 0.28, "#c9c5b7", parent);
        form("fillDrum", x, h + 0.29, z, 0.2, 0.02, 0.2, "#7c7867", parent);
      } else if (kind < 0.55) {
        form("fillBox", x, h + 0.1, z, 0.5, 0.1, 0.36, "#d5d3c7", parent);
        form("fillBox", x, h + 0.16, z, 0.42, 0.03, 0.28, "glass", parent);
      } else if (kind < 0.7) {
        form("fillDrum", x, h + 0.2, z, 0.08, 0.34, 0.08, "#9b9a8e", parent);
        form("fillCone", x, h + 0.4, z, 0.14, 0.07, 0.14, "#7c7867", parent);
      } else if (kind < 0.85) {
        for (let k = 0; k < 3; k++)
          form("canopy", x + (k - 1) * 0.16, h + 0.16, z, 0.2, 0.2, 0.2, pick(["#77905b", "#98a77b", "#d28075"]), parent);
        form("fillBox", x, h + 0.08, z, 0.55, 0.1, 0.22, "#765742", parent);
      } else chimney(parent, x, h, z);
    }
    if (tall) {
      // A timber water tank on a steel stand.
      const x = (rand() - 0.5) * (w - 1), z = (rand() - 0.5) * (d - 1);
      for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]])
        beam([x + dx, h, z + dz], [x + dx * 0.8, h + 0.6, z + dz * 0.8], 0.04, iron, parent);
      form("fillDrum", x, h + 0.95, z, 0.6, 0.7, 0.6, pick(["#8a6a55", "#9b9a8e", "#a98a6a"]), parent);
      form("fillCone", x, h + 1.45, z, 0.66, 0.3, 0.66, "#506777", parent);
      // A railing around the roof edge.
      form("fillBox", 0, h + 0.2, d / 2 - 0.06, w - 0.1, 0.03, 0.03, iron, parent);
      form("fillBox", w / 2 - 0.06, h + 0.2, 0, 0.03, 0.03, d - 0.1, iron, parent);
    }
  }

  return { city };
}
