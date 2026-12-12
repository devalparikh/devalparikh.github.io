import type { Model } from "./model";

const limestone = "#f3e5cb", shadow = "#c8b699", slate = "#465866", bronze = "#527b73";
const brick = "#b95c43", gold = "#dfad50", timber = "#85573e";

// The Capitol's two wings frame a deep portico. A ring of columns carries
// the white dome, with a second, smaller lantern above the ribs.
export function capitol({ form, group }: Model) {
  const hill = group(5.98, 0.068, -3.88);
  form("fillSetts", 0, 0.03, 0.45, 5.94, 0.06, 3.46, shadow, hill);
  for (let i = 0; i < 5; i++)
    form("fillBox", 0, 0.09 + i * 0.085, 0.42 - i * 0.1, 2.64 - i * 0.09, 0.1, 3.18 - i * 0.17, limestone, hill);
  for (const side of [-1, 1]) {
    const wing = group(side * 1.81, 0, 0, hill);
    form("fillMasonry", 0, 0.87, 0, 1.84, 1.62, 1.81, limestone, wing);
    form("fillBox", 0, 1.68, 0, 1.97, 0.11, 1.94, shadow, wing);
    form("fillBox", 0, 1.79, 0, 1.76, 0.13, 1.65, "#8f9991", wing);
    for (const x of [-0.6, -0.3, 0, 0.3, 0.6]) {
      for (const y of [0.53, 1.19]) form("fillBox", x, y, 0.91, 0.146, 0.39, 0.026, "glass", wing);
      form("fillDrum", x, 1.16, 1.02, 0.102, 0.86, 0.102, limestone, wing);
    }
    form("fillBox", 0, 0.72, 0.99, 1.61, 0.08, 0.29, shadow, wing);
    form("fillBox", 0, 1.57, 0.99, 1.61, 0.1, 0.29, limestone, wing);
  }
  form("fillMasonry", 0, 1.05, 0, 2.01, 2.04, 1.87, limestone, hill);
  form("fillBox", 0, 1.17, 0.94, 1.82, 1.41, 0.05, shadow, hill);
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.261;
    form("fillDrum", x, 1.15, 1.18, 0.137, 1.39, 0.137, limestone, hill);
    form("fillBox", x, 1.83, 1.18, 0.186, 0.084, 0.186, limestone, hill);
  }
  form("fillBox", 0, 1.94, 1.05, 2.21, 0.17, 0.68, limestone, hill);
  form("fillGable", 0, 2.23, 1.05, 0.69, 0.44, 2.19, limestone, hill, 0, Math.PI / 2);
  form("drum", 0, 2.48, 0, 1.42, 0.87, 1.42, "#ab9f8c", hill);
  for (const y of [2.16, 2.83, 2.98]) form("drum", 0, y, 0, 1.86, 0.113, 1.86, limestone, hill);
  form("fillRound", 0, 2.93, 0, 1.64, 1.97, 1.64, "#e5dbc9", hill);
  for (let i = 0; i < 20; i++) {
    const bay = group(0, 0, 0, hill);
    bay.rotation.y = Math.PI * i / 10;
    form("fillDrum", 0, 2.47, 0.799, 0.095, 0.65, 0.095, limestone, bay);
    form("fillRound", 0, 3.38, 0.62, 0.046, 1.17, 0.194, limestone, bay, -0.54);
  }
  form("drum", 0, 3.99, 0, 0.34, 0.34, 0.34, limestone, hill);
  form("drum", 0, 4.18, 0, 0.45, 0.09, 0.45, limestone, hill);
  form("fillCone", 0, 4.38, 0, 0.18, 0.39, 0.18, bronze, hill);
  form("fillRound", 0, 4.59, 0, 0.088, 0.11, 0.088, bronze, hill);
}

// Leave a second arm of the Seine behind the island. The bouquinistes
// occupy the near embankment, with a stone crossing on either flank.
export function cite({ form, group }: Model) {
  form("fillMasonry", 0, 0.15, -1.02, 7.64, 0.26, 3.92, shadow);
  form("fillSetts", 0, 0.275, -1.02, 7.57, 0.018, 3.86, "#dfccb0");
  // The choir projects farther into the channel than the two landings.
  form("fillMasonry", 0.41, 0.15, -3.135, 2.71, 0.256, 0.39, shadow);
  for (const side of [-1, 1]) {
    form("fillMasonry", 3.14 * side, 0.198, -3.37, 1.16, 0.16, 0.92, limestone);
    for (const dx of [-0.55, 0.55])
      form("fillBox", 3.14 * side + dx, 0.364, -3.37, 0.085, 0.21, 0.94, limestone);
  }
  const church = group(-0.27, 0.284, -1.83);
  church.rotation.y = -0.31;
  form("fillMasonry", 0, 1, 0, 1.46, 2, 2.31, limestone, church);
  form("fillGable", 0, 2.39, -0.07, 2.29, 0.81, 1.6, slate, church, 0, Math.PI / 2);
  form("fillSpire", 0, 3.17, -0.27, 0.41, 1.85, 0.41, slate, church);
  form("fillRound", 0, 4.12, -0.27, 0.086, 0.118, 0.086, gold, church);
  for (const side of [-1, 1]) {
    const tower = group(0.761 * side, 0, 0.829, church);
    form("fillMasonry", 0, 1.56, 0, 0.71, 3.12, 0.716, limestone, tower);
    for (const y of [2.1, 3.12]) form("fillBox", 0, y, 0, 0.81, 0.106, 0.802, shadow, tower);
    form("fillBox", 0, 3.183, 0, 0.61, 0.043, 0.577, slate, tower);
    for (let side = 0; side < 4; side++) {
      const wall = group(0, 0, 0, tower);
      wall.rotation.y = side * Math.PI / 2;
      for (const dx of [-0.135, 0.135]) {
        form("fillBox", dx, 2.54, 0.36, 0.165, 0.59, 0.024, slate, wall);
        form("fillRound", dx, 2.835, 0.36, 0.165, 0.3, 0.024, slate, wall);
      }
    }
    for (let i = 0; i < 4; i++) {
      const z = 0.28 - 0.43 * i;
      form("fillBox", 0.74 * side, 1.37, z, 0.038, 0.78, 0.184, "glass", church);
      form("fillBox", 1.08 * side, 0.58, z, 0.139, 1.16, 0.12, shadow, church);
      form("fillBox", 0.925 * side, 1.33, z, 0.098, 0.791, 0.104, limestone, church, 0, 0, side * 0.56);
      form("fillCone", 1.08 * side, 1.28, z, 0.146, 0.48, 0.146, limestone, church);
    }
  }
  // Three recessed doors, the rose and the open gallery below the bells.
  for (const x of [-0.73, 0, 0.73]) {
    form("fillBox", x, 0.426, 1.19, 0.55, 0.85, 0.088, timber, church);
    form("arcade", x, 0, 1.27, 0.724, 0.95, 0.14, limestone, church);
  }
  for (const x of [-0.74, 0.74]) {
    for (const dx of [-0.099, 0.099]) {
      form("fillBox", x + dx, 1.36, 1.196, 0.137, 0.472, 0.028, "glass", church);
      form("fillRound", x + dx, 1.595, 1.196, 0.137, 0.23, 0.028, slate, church);
    }
  }
  for (const x of [-1.08, -0.366, 0.366, 1.08])
    form("fillBox", x, 1.08, 1.24, 0.119, 2.16, 0.29, shadow, church);
  for (const y of [0.991, 1.86, 2.11])
    form("fillBox", 0, y, 1.233, 2.33, 0.096, 0.224, limestone, church);
  for (let i = -7; i <= 7; i++)
    form("fillBox", 0.146 * i, 1.98, 1.258, 0.079, 0.169, 0.09, slate, church);
  form("drum", 0, 1.423, 1.19, 0.684, 0.096, 0.684, "#516883", church, Math.PI / 2);
  form("rim", 0, 1.423, 1.25, 0.737, 0.737, 0.71, shadow, church);
  for (let i = 0; i < 8; i++)
    form("fillBox", 0, 1.423, 1.251, 0.033, 0.633, 0.023, limestone, church, 0, 0, i * Math.PI / 8);
  form("drum", 0, 1.423, 1.27, 0.141, 0.04, 0.141, "glass", church, Math.PI / 2);
}

// Piazza San Marco. White paving bands lead past the brick campanile
// towards the gilded arches and five lead domes of the basilica.
export function sanMarco({ form, group }: Model) {
  const square = group(-1.72, 0.315, -1.65);
  form("fillSetts", 0, 0.006, 0, 5.64, 0.012, 3.08, "#ae9e8d", square);
  for (let i = -4; i <= 4; i++) {
    form("fillBox", i * 0.64, 0.015, 0, 0.056, 0.01, 3.05, limestone, square);
    form("fillBox", i * 0.64, 0.02, 0.94, 0.22, 0.012, 0.22, limestone, square, 0, Math.PI / 4);
  }
  for (const z of [0.42, 0.94, 1.46])
    form("fillBox", 0, 0.016, z, 5.58, 0.009, 0.054, limestone, square);
  const tower = group(-2.01, 0, 0.17, square);
  form("fillMasonry", 0, 1.93, 0, 0.91, 3.86, 0.91, brick, tower);
  for (let i = 0; i < 4; i++) {
    const wall = group(0, 0, 0, tower);
    wall.rotation.y = Math.PI / 2 * i;
    for (let j = -2; j <= 2; j++) {
      form("fillBox", j * 0.166, 1.87, 0.46, 0.037, 3.42, 0.033, "#d8855c", wall);
      form("arcade", j * 0.21, 3.89, 0.48, 0.21, 0.66, 0.102, limestone, wall);
    }
    form("fillBox", 0, 4.77, 0.48, 0.47, 0.19, 0.03, gold, wall);
  }
  for (const y of [0.132, 3.83, 4.58]) form("fillBox", 0, y, 0, 1.13, 0.126, 1.13, limestone, tower);
  form("fillBox", 0, 4.76, 0, 0.94, 0.31, 0.94, shadow, tower);
  form("spire", 0, 5.52, 0, 1.08, 1.28, 1.08, bronze, tower);
  form("fillRound", 0, 6.24, 0, 0.112, 0.27, 0.112, gold, tower);
  const church = group(0.58, 0.02, -0.791, square);
  form("fillMasonry", 0, 0.836, 0, 3.55, 1.67, 1.39, "#d29977", church);
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.706, h = i === 0 ? 2.12 : 1.8;
    form("fillBox", x, 0.39, 0.71, 0.51, 0.76, 0.048, slate, church);
    form("arcade", x, 0, 0.82, 0.71, 1.05, 0.22, limestone, church);
    form("fillRound", x, h - 0.21, 0.694, 0.726, 0.81, 0.216, limestone, church);
    form("fillRound", x, h - 0.204, 0.77, 0.54, 0.59, 0.134, gold, church);
    form("arcade", x, 1.034, 0.826, 0.71, h - 1.1, 0.09, limestone, church);
    form("fillSpire", x + 0.344, h, 0.824, 0.131, 0.55, 0.131, limestone, church);
  }
  form("fillBox", 0, 1.044, 0.833, 3.72, 0.103, 0.42, limestone, church);
  for (const [x, z, y, w] of [[-1.11, 0, 2, 0.99], [1.11, 0, 2, 0.99],
    [0, -0.49, 2.26, 0.88], [0, 0.55, 2.12, 0.96], [0, 0, 2.62, 1.28]]) {
    form("drum", x, (1.66 + y) / 2, z, w * 0.86, y - 1.66, w * 0.86, limestone, church);
    form("cupola", x, y, z, w, w * 0.562, w, "#849994", church);
    form("fillDrum", x, y + w * 0.61, z, 0.078, 0.22, 0.078, gold, church);
  }
}

// The asymmetrical tower, bracketed gallery and clock over the Signoria.
export function vecchio({ form, group }: Model) {
  const palace = group(3.964, 0.068, 3.8);
  form("fillSetts", 0.073, 0.007, -0.27, 3.28, 0.014, 3.49, "#bbac96", palace);
  for (let i = -2; i <= 2; i++) {
    form("fillBox", 0.073 + i * 0.72, 0.016, -0.27, 0.054, 0.006, 3.49, limestone, palace);
    form("fillBox", 0.073, 0.017, -0.27 + i * 0.786, 3.28, 0.006, 0.054, limestone, palace);
  }
  const ochre = "#c38b63";
  function battlements(x: number, y: number, w: number, d: number, count: number) {
    form("fillBox", x, y, 0, w + 0.23, 0.19, d + 0.23, ochre, palace);
    for (let i = 0; i < 4; i++) {
      const wall = group(x, y, 0, palace);
      wall.rotation.y = i * Math.PI / 2;
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) / count - 0.5) * ((i % 2 ? d : w) + 0.21);
        const z = (i % 2 ? w : d) / 2;
        form("fillBox", u, -0.156, z, 0.103, 0.26, 0.177, shadow, wall);
        form("fillBox", u, 0.154, z + 0.05, 0.137, 0.143, 0.124, ochre, wall);
      }
    }
  }
  form("fillMasonry", 0, 1.09, 0, 2.23, 2.18, 1.83, ochre, palace);
  battlements(0, 2.2, 2.23, 1.83, 10);
  form("fillBox", 0, 0.35, 0.928, 0.42, 0.7, 0.053, timber, palace);
  for (const x of [-0.84, -0.42, 0, 0.42, 0.84])
    for (const y of [1, 1.63]) {
      form("fillBox", x, y, 0.926, 0.212, 0.324, 0.048, slate, palace);
      form("fillBox", x, y, 0.953, 0.039, 0.327, 0.036, shadow, palace);
    }
  for (const side of [-1, 1]) {
    for (const z of [-0.613, -0.196, 0.196, 0.613]) {
      for (const y of [1, 1.63]) {
        form("fillBox", side * 1.116, y, z, 0.049, 0.324, 0.17, "glass", palace);
        form("fillBox", side * 1.132, y - 0.174, z, 0.084, 0.048, 0.24, shadow, palace);
      }
    }
  }
  form("fillMasonry", 0.51, 3.24, 0, 0.781, 2.12, 0.78, ochre, palace);
  battlements(0.51, 4.19, 0.78, 0.78, 4);
  form("drum", 0.51, 3.39, 0.406, 0.56, 0.04, 0.56, slate, palace, Math.PI / 2);
  form("rim", 0.51, 3.39, 0.436, 0.581, 0.581, 0.51, gold, palace);
  form("fillBox", 0.51, 3.48, 0.44, 0.039, 0.203, 0.021, gold, palace);
  form("fillBox", 0.565, 3.352, 0.44, 0.037, 0.146, 0.024, gold, palace, 0, 0, 0.97);
  for (const side of [-1, 1]) {
    form("arcade", 0.51, 4.28, side * 0.291, 0.686, 0.766, 0.109, shadow, palace);
    form("arcade", 0.51 + side * 0.291, 4.28, 0, 0.686, 0.766, 0.109, shadow, palace, 0, Math.PI / 2);
  }
  form("spire", 0.51, 5.33, 0, 0.839, 0.65, 0.839, brick, palace);
  form("fillDrum", 0.51, 5.76, 0, 0.04, 0.43, 0.04, gold, palace);
  form("fillBox", 0.628, 5.91, 0, 0.269, 0.126, 0.035, gold, palace);
}

// Lucerne's Kapellbrücke bends at the octagonal Wasserturm. Keep the
// platform promenade on the dry strip between the tracks and the Reuss.
export function chapelBridge({ group, form }: Model) {
  form("fillLagoon", 0.46, 0.073, 4.27, 8.18, 0.035, 2.08, "#81b7bb");
  for (const z of [3.23, 5.26]) form("fillMasonry", 0.46, 0.134, z, 8.19, 0.136, 0.124, shadow);
  for (const [x, z, length, angle, bays] of [[-1.11, 4.26, 5.29, -0.164, 8], [3.08, 4.33, 3.34, 0.216, 5]]) {
    const span = group(x, 0.095, z);
    span.rotation.y = angle;
    form("planks", 0, 0.338, 0, length, 0.132, 0.65, timber, span);
    form("fillGable", 0, 1.41, 0, length + 0.07, 0.378, 0.93, "#a2543e", span);
    for (const side of [-1, 1]) {
      form("planks", 0, 0.521, 0.29 * side, length, 0.263, 0.056, timber, span);
      for (let i = 0; i <= bays; i++) {
        const u = (i / bays - 0.5) * length;
        form("fillBox", u, 0.568, 0.26 * side, 0.086, 1.34, 0.092, timber, span);
        if (i === bays) continue;
        form("fillBox", u + 0.32, 0.59, 0.36 * side, 0.586, 0.145, 0.128, bronze, span);
        for (let j = 0; j < 3; j++)
          form("canopy", u + 0.16 + 0.157 * j, 0.655, 0.402 * side, 0.206, 0.131, 0.118,
            (i + j) % 3 ? "#c94944" : "#f2ae93", span);
      }
    }
  }
  form("fillSetts", -3.54, 0.083, 4.586, 0.82, 0.057, 1.231, shadow);
  for (let i = 0; i < 4; i++) {
    const y = 0.106 + 0.092 * i;
    form("planks", -3.64 - i * 0.024, y, 4.774 - i * 0.153, 0.67, 0.119, 0.16, timber);
    form("planks", 5.19 - i * 0.144, y, 3.89 + i * 0.029, 0.158, 0.119, 0.616, timber);
  }
  const tower = group(1.33, 0.087, 3.67);
  form("fillOctagon", 0, 1.177, 0, 1.36, 2.36, 1.36, "#cebb9d", tower);
  form("fillOctagon", 0, 2.406, 0, 1.42, 0.232, 1.42, timber, tower);
  form("fillSpire", 0, 3.228, 0, 1.72, 1.46, 1.72, "#aa5440", tower);
  form("fillDrum", 0, 3.98, 0, 0.042, 0.31, 0.042, gold, tower);
  for (let i = 0; i < 8; i++) {
    const wall = group(0, 0, 0, tower);
    wall.rotation.y = (i + 0.5) * Math.PI / 4;
    for (const y of [1.32, 2.04])
      form("fillBox", 0, y, 0.63, 0.105, 0.237, 0.028, slate, wall);
  }
}

// Kamakahonu, just across from the pier. The thatched hale at Ahuʻena
// stand on a low lava platform with a split-log perimeter.
export function kamakahonu({ form, group }: Model) {
  const point = group(-1.09, 0.073, 3.37);
  form("fillOctagon", 0, 0.078, 0, 3.81, 0.164, 2.66, "#655c52", point);
  form("fillOctagon", 0, 0.176, 0, 3.51, 0.06, 2.45, "#cfb389", point);
  for (let i = 0; i < 27; i++) {
    const a = i * Math.PI * 2 / 27;
    form("basalt", 1.812 * Math.cos(a), 0.063, 1.23 * Math.sin(a), 0.57, 0.23 + 0.093 * Math.sin(i),
      0.412, i % 2 ? "#716859" : "#514f48", point, 0, a);
  }
  for (const [x, z, scale] of [[-0.46, -0.213, 1], [0.831, 0.151, 0.586]]) {
    const hale = group(x, 0.201, z, point);
    hale.scale.setScalar(scale);
    hale.rotation.y = x < 0 ? -0.31 : 0.44;
    form("planks", 0, 0.264, 0, 1.31, 0.53, 0.964, timber, hale);
    form("fillBox", 0, 0.257, 0.493, 0.437, 0.514, 0.044, "#493b31", hale);
    form("fillGable", 0, 1.023, 0, 1.69, 1.126, 1.46, "#d4a352", hale);
    for (const side of [-1, 1]) {
      form("fillBox", 0, 1.03, side * 0.395, 1.731, 0.103, 1.42, "#c48b47", hale, side * 0.987);
      for (let i = -4; i <= 4; i++)
        form("fillBox", i * 0.193, 1.07, side * 0.432, 0.041, 0.035, 1.42, "#e4bd7b", hale, side * 0.987);
      form("fillDrum", side * 0.73, 1.63, 0, 0.092, 0.44, 0.092, timber, hale);
    }
    form("fillBox", 0, 1.62, 0, 1.85, 0.136, 0.154, timber, hale);
  }
  for (let i = 0; i < 23; i++) {
    const a = (i - 11) * 0.195;
    form("fillDrum", 1.5 * Math.sin(a), 0.392, -1.03 * Math.cos(a), 0.067, i % 4 ? 0.46 : 0.67, 0.067, timber, point);
  }
}
