import { garmentFront, jacket, sleeves, trousers } from "./menswear.js";

export function kimono(g, B, p) {
  const { main, dark, accent, light } = p,
    { skirt, chest, back, boy } = B;
  const { strand, loft, oval, grid, steps, blend } = g;
  const point = (a, v, off = 0) => {
    let r = 0.006 * cos(8 * a + v) * (0.8 - v * 0.68);
    return [
      (0.201 - 0.039 * v + r + off) * sin(a),
      0.167 + 0.814 * v,
      (0.157 - 0.042 * v + r + off) * cos(a),
    ];
  };
  grid(steps(50), 12, (u, v) => point(u * tau, v), main, skirt, 0, true);
  grid(
    steps(22),
    12,
    (u, v) => point(-0.49 + 2.15 * u - 0.13 * v, v, 0.005),
    (u, v) => (u < 0.045 || v < 0.05 ? "#9a3545" : main),
    skirt,
  );
  grid(
    steps(52),
    2,
    (u, v) => point(u * tau, 0.012 + 0.014 * v, 0.007),
    light,
    skirt,
    0,
    true,
  );
  const profile = [
    [0.913, 0.166, 0.126],
    [1.08, 0.154, 0.117],
    [1.188, 0.182, 0.129],
    [1.243, 0.182, 0.119],
    [1.282, 0.15, 0.095],
    [1.313, 0.072, 0.066],
  ];
  if (boy) {
    for (const row of profile)
      row[1] *= 1.087 + 0.13 * arc(1.243, 1.281, row[0]);
  }
  loft(chest, main, profile, 32);
  const front = garmentFront(profile);
  for (const s of [-1, 1]) {
    if (boy) {
      // Only the outer lapel continues down to the belt.
      grid(
        8,
        26,
        (u, v) => {
          const y = mix(1.313, s > 0 ? 0.996 : 1.193, v);
          const t = arc(1.313, 0.996, y);
          const x = s * (0.056 - 0.112 * t - 0.076 * t * t + (u - 0.5) * 0.057);
          return front(x, y, s > 0 ? 0.012 : 0.005);
        },
        (u) => (u < 0.25 ? light : accent),
        chest,
      );
      continue;
    }
    const path = [
      [s * 0.071, 1.316, 0.051],
      [s * 0.044, 1.252, 0.126],
      [0, 1.193, 0.136],
      [-s * 0.097, 1.099, 0.101],
    ];
    grid(
      6,
      13,
      (u, v) => {
        let [x, y, z] = curve(path, v);
        return [
          x + s * (u - 0.5) * 0.041,
          y - (u - 0.5) * 0.028,
          z + 0.008 * s,
        ];
      },
      (u) => (u < 0.32 ? light : accent),
      chest,
    );
  }
  if (boy) {
    // A low, narrow obi with a flat folded knot at the back.
    loft(
      chest,
      dark,
      [
        [0.898, 0.19, 0.142],
        [0.94, 0.19, 0.141],
        [1.002, 0.184, 0.136],
      ],
      32,
    );
    for (const y of [0.914, 0.985])
      loft(
        chest,
        accent,
        [
          [y, 0.192, 0.144],
          [y + 0.007, 0.192, 0.144],
        ],
        32,
      );
    oval(chest, dark, [-0.053, 0.95, -0.14], [0.093, 0.051, 0.032], 8, 5, 0.22);
    oval(
      chest,
      accent,
      [-0.053, 0.951, -0.161],
      [0.027, 0.046, 0.018],
      8,
      5,
      -0.2,
    );
  } else {
    loft(
      chest,
      dark,
      [
        [0.91, 0.18, 0.142],
        [0.949, 0.177, 0.142],
        [1.046, 0.168, 0.139],
        [1.102, 0.169, 0.136],
      ],
      32,
    );
    loft(
      chest,
      accent,
      [
        [0.992, 0.18, 0.145],
        [1.007, 0.18, 0.145],
      ],
      32,
    );
    bow(g, chest, 0.064, 1.003, 0.149, 0.53, 1, accent, light, -0.15);
    bow(g, back, 0, 1.023, -0.153, 1.41, -1, accent, light);
  }
  for (const [i, s] of [-1, 1].entries()) {
    let b = B.sides[i].arm;
    loft(
      (u, v, p) => [B.sides[i].fore, b, arc(0.9, 1.106, p[1])],
      main,
      [
        [0.832, 0.052, 0.069, 0, s * 0.204],
        [0.851, 0.082, 0.093, 0, s * 0.203],
        [1.02, 0.082, 0.092, 0, s * 0.201],
        [1.194, 0.088, 0.098, 0, s * 0.188],
        [1.253, 0.066, 0.076, 0, s * 0.173],
        [1.277, 0.01, 0.012, 0, s * 0.16],
      ],
      16,
      boy
        ? (p) => [p[0] + s * 0.026 * arc(0.91, 1.22, p[1]), p[1], p[2]]
        : null,
    );
    loft(
      boy ? B.sides[i].fore : b,
      dark,
      [
        [0.83, 0.056, 0.076, 0, s * 0.204],
        [0.842, 0.077, 0.087, 0, s * 0.203],
      ],
      16,
    );
    if (!boy) petals(g, b, 0.21 * s, 1.123, 0.099, 0.81, 1, light);
  }
  for (const [i, [a, v]] of [
    [-0.18, 0.19],
    [0.52, 0.29],
    [0.29, 0.64],
    [-0.65, 0.46],
    [-0.18, 0.89],
    [0.98, 0.77],
    [1.99, 0.34],
    [2.86, 0.7],
    [3.3, 0.27],
    [-2.9, 0.88],
    [-2.29, 0.51],
    [-1.4, 0.19],
  ].entries()) {
    const mark = (x, y) => point(a + x, (boy ? 0.93 : 1) * v + y, 0.011);
    if (i % 3 !== 2) {
      grid(
        10,
        6,
        (u, f) => {
          let t = u * 2 - 1;
          return mark(
            t * 0.167,
            0.023 * (1 - t * t) +
              0.021 * abs(t) +
              f * 0.035 * (1 - t * t) -
              0.03 * abs(t),
          );
        },
        light,
        skirt,
      );
      strand(
        skirt,
        light,
        [mark(-0.15, -0.006), mark(0, 0.009), mark(0.15, -0.006)],
        0.003,
        5,
        6,
      );
      oval(skirt, "#ffcf79", mark(0.103, 0.026), [0.009, 0.009, 0.01], 7, 5);
    } else
      for (let q = 0; q < 3; q++)
        strand(
          skirt,
          light,
          [-2, -1, 0, 1, 2].map((j) =>
            mark(0.082 * j, 0.013 * cos(j) + q * 0.012),
          ),
          0.0026,
          5,
          8,
        );
  }
}
export function accents(g, B, look, p, who) {
  const { strand, loft, oval, grid, steps, blend } = g,
    { chest, head } = B,
    { accent, main, light, dark } = p;
  const a = look.accessory;
  if (a === "glasses") {
    const y = B.boy ? 1.573 : 1.535;
    for (const s of [-1, 1]) {
      strand(
        head,
        "#71423b",
        Array.from({ length: 17 }, (_, i) => {
          const x = 0.08 + 0.064 * cos((i * PI) / 8);
          return [s * x, y + 0.052 * sin((i * PI) / 8), 0.219 - 0.19 * x];
        }),
        0.0045,
        6,
        32,
        1,
        0.45,
      );
      strand(
        head,
        gold,
        [
          [s * 0.139, y + 0.015, 0.19],
          [s * 0.199, y + 0.02, 0.116],
          [s * 0.213, 1.544, 0.024],
        ],
        0.004,
        6,
        9,
      );
    }
    strand(
      head,
      gold,
      [
        [-0.017, y, 0.216],
        [0, y + 0.009, 0.216],
        [0.017, y, 0.216],
      ],
      0.0045,
      7,
      6,
    );
  } else if (a === "straw" || a === "cap") {
    const straw = a === "straw",
      c = straw ? "#efc16c" : "#3e6888";
    loft(
      head,
      c,
      [
        [1.732, 0.233, 0.231],
        [1.806, 0.23, 0.209],
        [1.874, 0.164, 0.168],
        [1.9, 0.071, 0.072],
        [1.903, 0.01, 0.01],
      ],
      36,
    );
    if (straw)
      loft(
        head,
        c,
        [
          [1.72, 0.325, 0.313],
          [1.731, 0.334, 0.318],
          [1.755, 0.219, 0.224],
        ],
        36,
      );
    else oval(head, c, [0, 1.732, 0.199], [0.205, 0.012, 0.147], 30, 6);
    loft(
      head,
      straw ? ruby : light,
      [
        [1.753, 0.243, 0.24],
        [1.793, 0.236, 0.222],
      ],
      34,
    );
  } else if (a === "flowercrown") {
    for (let i = 0; i < 16; i++) {
      const r = (i * tau) / 16;
      petals(
        g,
        head,
        0.221 * sin(r),
        1.74 + 0.011 * cos(4 * r),
        0.228 * cos(r),
        1.37,
        cos(r) > 0 ? 1 : -1,
        i % 2 ? "#fff0d1" : "#fda7af",
      );
    }
  } else if (a === "backpack") {
    loft(
      chest,
      "#964938",
      [
        [0.847, 0.127, 0.072, -0.199],
        [0.911, 0.173, 0.118, -0.197],
        [1.147, 0.17, 0.105, -0.2],
        [1.216, 0.126, 0.079, -0.185],
        [1.232, 0, 0, -0.185],
      ],
      22,
    );
    oval(chest, "#cd7250", [0, 0.959, -0.286], [0.132, 0.083, 0.042], 18, 9);
    oval(chest, gold, [0, 0.99, -0.334], [0.011, 0.011, 0.006], 9, 6, 0, 0.8);
    for (const s of [-1, 1])
      strand(
        chest,
        "#a95849",
        [
          [s * 0.14, 1.108, -0.19],
          [s * 0.127, 1.307, 0],
          [s * 0.124, 1.221, 0.109],
          [s * 0.135, 1.013, 0.097],
          [s * 0.16, 0.96, -0.18],
        ],
        0.019,
        8,
        16,
      );
  } else if (a === "muffler") {
    loft(
      chest,
      "#c54252",
      [
        [1.237, 0.134, 0.136],
        [1.255, 0.148, 0.14],
        [1.312, 0.146, 0.139],
        [1.361, 0.121, 0.122],
      ],
      30,
    );
    strand(
      chest,
      "#c54252",
      [
        [0.088, 1.285, 0.116],
        [0.09, 1.16, 0.144],
        [0.127, 1.083, 0.146],
        [0.128, 1.029, 0.174],
      ],
      0.041,
      8,
      12,
      0.36,
    );
  } else if (a === "catears")
    for (const s of [-1, 1]) {
      loft(
        head,
        "#523342",
        [
          [1.738, 0.084, 0.069, 0, s * 0.145],
          [1.806, 0.066, 0.061, 0, s * 0.157],
          [1.922, 0.006, 0.008, 0, s * 0.19],
        ],
        14,
      );
      loft(
        head,
        "#ffb3a4",
        [
          [1.768, 0.045, 0.016, 0.063, s * 0.158],
          [1.885, 0.003, 0.01, 0.017, s * 0.184],
        ],
        12,
      );
    }
  else if (a === "ribbon")
    bow(g, head, 0, 1.799, -0.131, 1.39, -1, ruby, "#ff8e99");
  if (look.outfit === "marine") {
    for (const s of [-1, 1])
      strand(
        chest,
        light,
        [
          [0.14 * s, 1.274, -0.059],
          [0.15 * s, 1.255, 0.082],
          [0.105 * s, 1.206, 0.117],
          [0, 1.173, 0.143],
        ],
        0.033,
        8,
        10,
        0.19,
      );
    bow(g, chest, 0, 1.175, 0.157, 0.72, 1, accent, "#ffbd8e");
  }
  if (look.outfit === "maid" && !["straw", "cap", "flowercrown"].includes(a))
    for (let i = -5; i <= 5; i++)
      oval(
        head,
        light,
        [0.213 * sin(i * 0.27), 1.595 + 0.244 * cos(i * 0.27), 0.057],
        [0.044, 0.05, 0.033],
        8,
        6,
        -i * 0.27,
      );
  if (look.outfit === "forest" && !B.boy) {
    loft(
      chest,
      "#734729",
      [
        [0.913, 0.169, 0.122],
        [0.951, 0.171, 0.124],
      ],
      22,
    );
    oval(chest, gold, [0, 0.936, 0.124], [0.036, 0.026, 0.008], 8, 4, 0, 0.65);
  }
}

import {
  PI,
  sin,
  cos,
  tau,
  abs,
  arc,
  mix,
  curve,
  bell,
  max,
} from "./geometry.js";
import { gold, skin, pearl, ruby, bow, petals } from "./adorn.js";
export function limbs(g, B, look, p) {
  const { loft, oval, strand } = g,
    { main, dark, light, accent } = p,
    casual = look.outfit === "casual",
    suit = look.outfit === "blazer",
    pj = look.outfit === "pajama";
  for (const [i, s] of [-1, 1].entries()) {
    const { hip, knee, ankle, arm, fore, hand } = B.sides[i];
    const x = s * B.legWidth,
      X = s * 0.209;
    const pants = pj || suit || casual,
      cloth = pj ? main : dark;
    if (B.boy && pants) trousers(g, B.sides[i], x, cloth);
    else
      loft(
        (u, v, p) => [knee, hip, arc(0.377, 0.479, p[1])],
        pants ? cloth : skin,
        [
          [0.051, 0.04, 0.052, 0, x],
          [0.153, 0.044, 0.046, 0, x],
          [0.258, 0.059, 0.062, -0.008, x],
          [0.336, 0.055, 0.059, 0, x],
          [0.389, 0.055, 0.059, 0.009, x],
          [0.428, 0.057, 0.063, 0.01, x],
          [0.469, 0.06, 0.063, 0.006, x],
          [0.59, 0.071, 0.076, 0, x],
          [0.726, 0.082, 0.084, 0, x],
          [0.808, 0.081, 0.072, 0, x],
          [0.855, 0.052, 0.059, 0, x],
        ].filter(([y]) => {
          if (B.robe || look.outfit === "evening") return y <= 0.34;
          // End the thigh inside the shorts, including when seated or cycling.
          return !B.boy || look.outfit !== "forest" || y <= 0.59;
        }),
        16,
      );
    if (!B.robe && !(B.boy && pants)) {
      loft(
        knee,
        pants ? cloth : light,
        [
          [0.077, 0.057, 0.061, 0, x],
          [0.135, 0.051, 0.056, 0, x],
          [0.238, 0.063, 0.067, -0.005, x],
          [0.309, 0.064, 0.065, 0, x],
          [0.326, 0.065, 0.065, 0, x],
        ],
        14,
      );
      loft(
        knee,
        pants ? cloth : accent,
        [
          [0.314, 0.065, 0.066, 0, x],
          [0.319, 0.066, 0.067, 0, x],
          [0.324, 0.065, 0.066, 0, x],
        ],
        14,
      );
    }
    const shoe = pj ? accent : B.robe ? skin : "#512f39";
    loft(
      ankle,
      "#412631",
      [
        [0.001, 0.057, 0.099, 0.039, x],
        [0.008, 0.068, 0.123, 0.044, x],
        [0.028, 0.07, 0.126, 0.044, x],
        [0.034, 0.069, 0.12, 0.044, x],
      ],
      20,
    );
    loft(
      ankle,
      shoe,
      [
        [0.03, 0.068, 0.122, 0.044, x],
        [0.051, 0.07, 0.122, 0.044, x],
        [0.073, 0.068, 0.113, 0.042, x],
        [0.086, 0.056, 0.091, 0.029, x],
        [0.102, 0.048, 0.061, 0, x],
        [0.109, 0, 0, 0, x],
      ],
      20,
      null,
      0.15,
    );
    if (B.robe) {
      for (let k of [-1, 1])
        strand(
          ankle,
          accent,
          [
            [x + k * 0.061, 0.046, 0.021],
            [x + k * 0.038, 0.089, 0.076],
            [x, 0.083, 0.127],
            [x, 0.044, 0.138],
          ],
          0.009,
          7,
          8,
        );
    } else {
      loft(
        ankle,
        shoe,
        [
          [0.079, 0.059, 0.079, 0.009, x],
          [0.123, 0.057, 0.066, 0, x],
          [0.134, 0.059, 0.064, 0, x],
        ],
        16,
      );
      oval(
        ankle,
        gold,
        [x + s * 0.054, 0.117, 0.024],
        [0.01, 0.011, 0.01],
        8,
        5,
        0,
        0.7,
      );
      if (B.boy && !pj) {
        for (let j = 0; j < 3; j++) {
          const z = 0.068 + j * 0.019,
            y = 0.106 - j * 0.006;
          strand(
            ankle,
            suit ? "#926555" : light,
            [
              [x - 0.035, y - 0.009, z],
              [x, y, z + 0.005],
              [x + 0.035, y - 0.009, z],
            ],
            0.004,
            5,
            6,
          );
        }
      } else if (!pants)
        bow(g, ankle, x, 0.085, 0.108, 0.355, 1, accent, light);
    }
    const cuff = B.robe ? main : pj || suit ? main : light,
      armX = (p) =>
        X -
        s * 0.041 * arc(1.05, 1.27, p[1]) +
        (B.boy
          ? s *
            (0.027 * arc(0.865, 1.225, p[1]) - 0.012 * arc(1.245, 1.297, p[1]))
          : 0);
    loft(
      (u, v, p) => [fore, arm, arc(1.005, 1.104, p[1])],
      casual ? skin : cuff,
      [
        [0.84, 0.036, 0.039, 0],
        [0.86, 0.045, 0.047, 0],
        [0.921, 0.056, 0.052, 0],
        [1.013, 0.055, 0.058, 0],
        [1.052, 0.053, 0.054, 0],
        [1.094, 0.056, 0.06, 0],
        [1.161, 0.059, 0.064, 0],
        [1.218, 0.058, 0.058, 0],
        [1.273, 0.045, 0.048, 0],
        [1.3, 0.004, 0.012, 0],
      ],
      16,
      (p) => [
        p[0] * (B.boy ? 1.06 : 1) + armX(p),
        p[1] - (B.boy ? 0.012 * arc(1.26, 1.3, p[1]) : 0),
        p[2],
      ],
    );
    if (B.boy && !B.robe) {
      sleeves(g, arm, armX, look.outfit, p);
    } else if (!B.robe && !suit) {
      loft(
        arm,
        casual ? main : cuff,
        [
          [1.087, 0.062, 0.067],
          [1.108, 0.067, 0.073],
          [1.16, 0.081, 0.087],
          [1.222, 0.079, 0.084],
          [1.27, 0.062, 0.071],
          [1.294, 0.046, 0.052],
          [1.307, 0.009, 0.009],
        ],
        20,
        (p, a, v) => [
          armX(p) + p[0] * (1 + 0.049 * cos(9 * a)),
          p[1],
          p[2] * (1 + 0.049 * cos(9 * a)),
        ],
      );
      loft(
        arm,
        casual ? light : accent,
        [
          [1.082, 0.07, 0.073, 0, s * 0.203],
          [1.099, 0.073, 0.077, 0, s * 0.201],
        ],
        16,
      );
    }
    if (!casual) {
      loft(
        fore,
        cuff,
        [
          [0.834, 0.047, 0.052, 0, X],
          [0.874, 0.048, 0.054, 0, X],
        ],
        16,
      );
      loft(
        fore,
        B.robe ? dark : accent,
        [
          [0.837, 0.049, 0.054, 0, X],
          [0.846, 0.05, 0.055, 0, X],
        ],
        16,
      );
      oval(
        fore,
        gold,
        [X + s * 0.047, 0.862, 0.013],
        [0.008, 0.008, 0.008],
        7,
        4,
        0,
        0.7,
      );
    }
    loft(
      (u, v, p) => [hand, fore, arc(0.814, 0.862, p[1])],
      skin,
      [
        [0.747, 0.018, 0.027, 0, X],
        [0.768, 0.024, 0.039, 0, X],
        [0.8, 0.025, 0.039, 0, X],
        [0.835, 0.025, 0.032, 0, X],
        [0.864, 0.026, 0.031, 0, X],
      ],
      12,
    );
    for (let j = 0; j < 4; j++) {
      let z = (j - 1.5) * 0.017,
        L = [0.045, 0.056, 0.062, 0.055][j];
      strand(
        hand,
        skin,
        [
          [X, 0.774, z],
          [X, 0.747, z],
          [X - 0.009 * s, 0.75 - L * 0.78, z * 1.06],
          [X - 0.018 * s, 0.749 - L, z * 1.06],
        ],
        [0.012, 0.011, 0.01, 0.005],
        7,
        6,
      );
    }
    strand(
      hand,
      skin,
      [
        [X, 0.81, 0.024],
        [X - 0.02 * s, 0.788, 0.043],
        [X - 0.029 * s, 0.764, 0.047],
        [X - 0.029 * s, 0.752, 0.044],
      ],
      [0.016, 0.015, 0.012, 0.006],
      8,
      6,
    );
  }
}
export function bodice(g, B, look, p) {
  const { loft, oval, strand, blend } = g,
    { main, dark, light, accent } = p;
  const { chest, skirt, back } = B,
    uniform = look.outfit === "patisserie",
    evening = look.outfit === "evening";
  const apron = uniform || ["garden", "maid", "sakura"].includes(look.outfit);
  const rows = [
    [0.878, 0.166, 0.116],
    [0.959, 0.142, 0.1],
    [1, 0.135, 0.097],
    [1.098, 0.16, 0.118],
    [1.187, 0.182, 0.122],
    [1.244, 0.184, 0.111],
    [1.271, 0.168, 0.097],
    [1.309, 0.098, 0.077],
    [1.325, 0.068, 0.059],
    [1.326, 0, 0],
  ];
  if (!B.boy) loft(chest, apron ? light : main, rows, 28);
  loft(
    chest,
    skin,
    [
      [1.27, 0.071, 0.066],
      [1.332, 0.059, 0.064],
      [1.41, 0.064, 0.067],
      [1.442, 0.077, 0.075],
    ],
    20,
    B.boy ? (p) => [p[0] * 1.105, p[1], p[2] * 1.04] : null,
  );
  if (B.robe) return;
  if (B.boy) return jacket(g, B, look.outfit, p);
  if (apron) {
    for (const s of [-1, 1]) {
      for (const k of [-1, 1]) {
        const path = [
          [s * 0.085, 0.948, k * 0.094],
          [s * 0.098, 1.105, k * 0.101],
          [s * 0.104, 1.226, k * 0.103],
          [s * 0.119, 1.275, k * 0.065],
          [s * 0.121, 1.31, 0],
        ];
        g.grid(
          3,
          16,
          (u, v) => {
            let [x, y, z] = curve(path, v);
            return [
              x + (u - 0.5) * 0.047,
              y,
              z - k * (u - 0.5) * s * 0.021 * (1 - v ** 6),
            ];
          },
          main,
          chest,
        );
        g.grid(
          4,
          g.steps(52),
          (u, v) => {
            let [x, y, z] = curve(path, v),
              r = 0.006 * cos(v * PI * 19);
            return [
              x + s * (0.021 + u * (0.03 + r)),
              y + u * (v ** 6 * 0.02 + 0.008 * sin(v * 58)),
              z + k * u * (r + 0.011),
            ];
          },
          (u, v) => blend("#de937b", light, 0.77 + 0.21 * sin(v * 60)),
          chest,
        );
      }
      oval(
        chest,
        gold,
        [s * 0.084, 1.024, 0.108],
        [0.012, 0.012, 0.006],
        10,
        6,
        0,
        0.76,
      );
    }
    g.grid(
      16,
      5,
      (u, v) => {
        let a = (u - 0.5) * 1.92;
        return [
          0.15 * sin(a),
          0.968 + v * (0.078 + 0.012 * cos(2 * a)),
          0.122 * cos(a),
        ];
      },
      main,
      chest,
    );
    for (let j = 0; j < 4; j++)
      oval(
        chest,
        gold,
        [0, 1.056 + 0.044 * j, 0.12 + 0.003 * j],
        [0.008, 0.008, 0.008],
        9,
        6,
        0,
        0.83,
      );
  }
  if (!B.pants) {
    const high = evening ? 0.17 : 0.565,
      width = evening ? 0.382 : 0.378,
      depth = evening ? 0.311 : 0.295,
      base = 0.967;
    const skirtPoint = (a, v, dist = 0) => {
      const f = 1 - v,
        w = sin(14 * a + 0.6 * f),
        t = 0.48 * f + 0.52 * f ** 0.72,
        r = 1 + 0.058 * w * f;
      return [
        (mix(0.141, width, t) * r + dist) * sin(a),
        mix(high, base, v) + 0.005 * w * f * f,
        (mix(0.099, depth, t) * r + dist) * cos(a) - 0.016 * f,
      ];
    };
    const surface = (a, b, col, dist = 0, rows = 3) =>
      g.grid(
        g.steps(84),
        rows,
        (u, v) => skirtPoint(tau * u, mix(a, b, v), dist),
        col,
        skirt,
        0,
        true,
      );
    surface(
      0,
      1,
      (u, v) => blend(dark, main, 0.81 + 0.18 * cos(u * 14 * tau)),
      0,
      22,
    );
    surface(0.039, 0.076, accent, 0.004);
    surface(0.102, 0.114, light, 0.004);
    g.grid(
      g.steps(96),
      4,
      (u, v) => {
        const a = tau * u,
          pt = skirtPoint(a, 0, -0.019 + 0.005 * cos(a * 27));
        pt[1] += (v - 0.55) * 0.058 + 0.008 * cos(a * 27);
        return pt;
      },
      (u, v) => blend("#cc9483", light, 0.75 + 0.24 * sin(u * 27 * tau)),
      skirt,
      0,
      true,
    );
    loft(
      skirt,
      dark,
      [
        [high + 0.01, 0.004, 0.004],
        [high + 0.026, width * 0.868, depth * 0.84],
        [high + 0.063, width * 0.82, depth * 0.79],
      ],
      40,
    );
    if (apron) {
      g.grid(
        g.steps(46),
        16,
        (u, v) => {
          const a = (u - 0.5) * 1.94,
            dy = 0.117 + 0.1 * abs(2 * u - 1) ** 5;
          return skirtPoint(a, mix(dy, 1, v), 0.011);
        },
        (u, v) =>
          u < 0.036 || u > 0.964 || v < 0.09 ? accent : uniform ? dark : light,
        skirt,
      );
      for (const s of [-1, 1]) {
        let p = skirtPoint(s * 0.49, 0.52, 0.016);
        g.grid(
          12,
          6,
          (u, v) =>
            skirtPoint(
              s * (0.345 + 0.33 * u),
              mix(0.408 + 0.04 * (2 * u - 1) ** 2, 0.623, v),
              0.019,
            ),
          (_, v) => (v > 0.87 ? accent : main),
          skirt,
        );
        oval(
          skirt,
          gold,
          [p[0], p[1] + 0.018, p[2] + 0.01],
          [0.01, 0.011, 0.008],
          8,
          6,
          0,
          0.69,
        );
      }
    }
    loft(
      chest,
      accent,
      [
        [0.925, 0.17, 0.12],
        [0.962, 0.154, 0.113],
        [0.983, 0.148, 0.11],
      ],
      36,
    );
    bow(g, back, 0, 0.955, -0.116, 1.09, -1, accent, light);
  } else
    loft(
      chest,
      dark,
      [
        [0.71, 0.163, 0.111],
        [0.873, 0.171, 0.127],
        [0.97, 0.146, 0.108],
      ],
      22,
    );
  const collar = apron ? light : "#fff2e1";
  loft(
    chest,
    collar,
    [
      [1.274, 0.119, 0.098],
      [1.32, 0.089, 0.08],
      [1.354, 0.081, 0.078],
    ],
    40,
    (p, a, v) => [
      p[0] * (1 + 0.07 * cos(16 * a)),
      p[1] + 0.008 * cos(16 * a),
      p[2] * (1 + 0.08 * cos(16 * a)),
    ],
  );
  loft(
    chest,
    main,
    [
      [1.306, 0.105, 0.097],
      [1.328, 0.096, 0.094],
    ],
    30,
  );
  if (look.outfit === "blazer") {
    g.grid(
      5,
      10,
      (u, v) => [
        (u - 0.5) * (0.049 + 0.05 * v),
        1.005 + v * 0.301,
        0.13 - 0.022 * v ** 6,
      ],
      light,
      chest,
    );
    strand(
      chest,
      accent,
      [
        [0, 1.293, 0.115],
        [0, 1.15, 0.147],
        [0, 1.05, 0.138],
      ],
      [0.023, 0.017, 0.024],
      7,
      8,
      0.29,
    );
  } else if (!B.pants || look.outfit === "forest")
    bow(
      g,
      chest,
      0,
      1.267,
      0.118,
      0.81,
      1,
      uniform ? ruby : accent,
      uniform ? "#f992a7" : light,
    );
}
