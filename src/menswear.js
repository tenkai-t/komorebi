import { arc, mix, sqrt } from "./geometry.js";
import { gold } from "./adorn.js";

// Place trim over a loft's elliptical sections using its radius at each height.
export function garmentFront(profile) {
  return (x, y, d = 0.005) => {
    let j = 1;
    while (j < profile.length - 1 && profile[j][0] < y) j++;
    const a = profile[j - 1],
      b = profile[j],
      t = arc(a[0], b[0], y);
    const w = mix(a[1], b[1], t),
      r = mix(a[2], b[2], t);
    return [x, y, r * sqrt(Math.max(0, 1 - (x / w) ** 2)) + d];
  };
}

// Keep the original joint positions for the bike, carried items and poses.
export function trousers(g, { hip, knee }, x, cloth) {
  g.loft(
    (u, v, p) => [knee, hip, arc(0.36, 0.49, p[1])],
    cloth,
    [
      [0.111, 0.065, 0.068, 0, x],
      [0.13, 0.069, 0.072, 0, x],
      [0.148, 0.065, 0.069, -0.003, x],
      [0.17, 0.069, 0.073, 0.003, x],
      [0.19, 0.065, 0.07, 0, x],
      [0.34, 0.068, 0.073, 0, x],
      [0.399, 0.069, 0.071, 0.006, x],
      [0.427, 0.066, 0.071, 0.009, x],
      [0.47, 0.07, 0.072, 0.006, x],
      [0.58, 0.077, 0.082, 0, x],
      [0.703, 0.085, 0.099, 0, x],
      [0.788, 0.089, 0.105, 0, x],
      [0.856, 0.068, 0.084, 0, x],
    ],
    18,
  );
}
export function sleeves(g, arm, armX, outfit, { main, light, accent }) {
  const casual = outfit === "casual",
    forest = outfit === "forest";
  if (!casual && !forest) return;
  const fit = (p) => [
    p[0] + armX(p),
    p[1] - 0.012 * arc(1.265, 1.3, p[1]),
    p[2],
  ];
  g.loft(
    arm,
    forest ? light : main,
    [
      [1.075, 0.076, 0.078],
      [1.185, 0.075, 0.083],
      [1.242, 0.069, 0.079],
      [1.278, 0.051, 0.062],
      [1.3, 0.025, 0.037],
      [1.303, 0.003, 0.006],
    ],
    18,
    fit,
  );
  g.loft(
    arm,
    forest ? accent : light,
    [
      [1.074, 0.077, 0.08],
      [1.091, 0.078, 0.082],
    ],
    18,
    fit,
  );
}

export function jacket(g, B, outfit, p) {
  const { chest } = B,
    { loft, oval, strand, grid, blend } = g,
    { main, accent, dark, light } = p,
    blazer = outfit === "blazer",
    forest = outfit === "forest",
    tee = outfit === "casual",
    pj = outfit === "pajama";
  const waist = forest ? 0.953 : blazer ? 0.817 : 0.85;
  const fabric = pj ? main : dark;
  loft(
    B.pelvis,
    fabric,
    [
      [0.722, 0.048, 0.054],
      [0.761, 0.144, 0.098],
      [0.79, 0.17, 0.115],
      [0.831, 0.177, 0.124],
      [0.911, 0.17, 0.115],
      [0.963, 0.154, 0.109],
    ],
    30,
  );
  if (forest) {
    for (const [i, s] of [-1, 1].entries()) {
      const x = s * B.legWidth,
        bone = B.sides[i].hip;
      loft(
        bone,
        dark,
        [
          [0.553, 0.089, 0.089, 0, x],
          [0.69, 0.087, 0.093, 0, x],
          [0.783, 0.089, 0.101, 0, x],
          [0.828, 0.077, 0.087, 0, x],
        ],
        18,
      );
      loft(
        bone,
        blend(dark, accent, 0.16),
        [
          [0.547, 0.091, 0.094, 0, x],
          [0.579, 0.091, 0.095, 0, x],
        ],
        18,
      );
    }
    loft(
      chest,
      "#75482d",
      [
        [0.905, 0.179, 0.124],
        [0.952, 0.181, 0.126],
      ],
      26,
    );
    oval(chest, gold, [0, 0.93, 0.126], [0.033, 0.022, 0.008], 8, 5, 0, 0.6);
  }
  // Model the unbroken shoulder line first. All front panels follow this surface.
  const profile = [
    [waist, 0.181, 0.132],
    [waist + 0.027, 0.18, 0.132],
    [0.995, 0.17, 0.119],
    [1.098, 0.184, 0.126],
    [1.178, 0.199, 0.132],
    [1.246, 0.21, 0.119],
    [1.278, 0.209, 0.105],
    [1.295, 0.184, 0.097],
    [1.313, 0.116, 0.086],
    [1.32, 0.085, 0.079],
    [1.321, 0, 0],
  ];
  loft(chest, main, profile, 36);
  const front = garmentFront(profile);
  const seam = (c, points, width = 0.003, d = 0.009) =>
    strand(
      chest,
      c,
      points.map(([x, y]) => front(x, y, d)),
      width,
      6,
      10,
      0.57,
    );
  const tab = (color, rows, dist = 0.006) => {
    for (let j = 0; j < rows.length - 1; j++) {
      const [y0, l0, r0] = rows[j],
        [y1, l1, r1] = rows[j + 1];
      grid(
        6,
        Math.max(1, Math.ceil(Math.abs(y1 - y0) * 64)),
        (u, v) =>
          front(mix(mix(l0, r0, u), mix(l1, r1, u), v), mix(y0, y1, v), dist),
        color,
        chest,
      );
    }
  };
  const button = (y, x = 0, c = gold) =>
    oval(chest, c, front(x, y, 0.01), [0.011, 0.011, 0.006], 10, 6, 0, 0.75);
  const pocket = (c) => {
    tab(c, [
      [1.097, 0.102, 0.103],
      [1.119, 0.064, 0.143],
      [1.181, 0.064, 0.143],
    ]);
    seam(
      blend(c, light, 0.35),
      [
        [0.064, 1.172],
        [0.102, 1.172],
        [0.143, 1.172],
      ],
      0.003,
      0.009,
    );
  };
  if (tee) {
    loft(
      chest,
      accent,
      [
        [1.301, 0.142, 0.121],
        [1.317, 0.123, 0.105],
        [1.33, 0.089, 0.089],
        [1.333, 0.066, 0.065],
      ],
      30,
      (p, a, v) => [
        p[0],
        p[1] - (0.025 - 0.016 * v) * Math.max(0, Math.cos(a)) ** 3,
        p[2],
      ],
    );
    pocket(blend(main, "#813f37", 0.22));
    tab(
      light,
      [
        [1.144, 0.117, 0.137],
        [1.158, 0.117, 0.137],
      ],
      0.012,
    );
    loft(
      chest,
      blend(main, dark, 0.12),
      [
        [waist, 0.183, 0.134],
        [waist + 0.013, 0.182, 0.134],
      ],
      32,
    );
    return;
  }
  const trim = blazer
    ? blend(main, "#798bbf", 0.24)
    : forest
      ? blend(main, dark, 0.35)
      : light;
  loft(
    chest,
    light,
    [
      [1.294, 0.119, 0.105],
      [1.325, 0.087, 0.078],
      [1.344, 0.077, 0.075],
    ],
    30,
  );
  const shirt = blend(light, blazer ? "#7e99c1" : dark, 0.19);
  tab(shirt, [
    [1.062, 0, 0],
    [1.237, -0.068, 0.068],
    [1.303, -0.082, 0.082],
    [1.318, -0.052, 0.052],
  ]);
  for (const s of [-1, 1]) {
    if (blazer || forest) {
      tab(
        trim,
        [
          [1.05, 0, s * 0.001],
          [1.215, s * 0.045, s * 0.121],
          [1.239, s * 0.056, s * 0.095],
          [1.249, s * 0.061, s * 0.129],
          [1.302, s * 0.077, s * 0.097],
        ],
        0.011,
      );
      seam(
        blend(main, "#19192d", 0.28),
        [
          [0, 1.05],
          [s * 0.059, 1.147],
          [s * 0.121, 1.215],
        ],
        0.0025,
        0.013,
      );
    }
    tab(
      light,
      [
        [1.228, s * 0.057, s * 0.058],
        [1.284, s * 0.012, s * 0.085],
        [1.306, s * 0.008, s * 0.072],
        [1.318, s * 0.046, s * 0.064],
      ],
      0.013,
    );
    seam(
      blend(shirt, main, 0.31),
      [
        [s * 0.018, 1.279],
        [s * 0.038, 1.254],
        [s * 0.057, 1.228],
      ],
      0.002,
      0.016,
    );
  }
  if (blazer) {
    tab(
      accent,
      [
        [1.073, 0, 0.001],
        [1.123, -0.023, 0.023],
        [1.257, -0.013, 0.013],
        [1.285, -0.024, 0.024],
      ],
      0.012,
    );
    tab(
      blend(accent, dark, 0.24),
      [
        [1.253, -0.014, 0.014],
        [1.287, -0.024, 0.024],
      ],
      0.018,
    );
    seam(
      "#e99885",
      [
        [-0.018, 1.168],
        [0, 1.18],
        [0.018, 1.192],
      ],
      0.003,
      0.015,
    );
    seam("#202a45", [
      [0, waist],
      [0, 0.948],
      [0, 1.05],
    ]);
    button(1.018);
    button(0.93);
    seam(
      trim,
      [
        [0.079, 1.164],
        [0.11, 1.166],
        [0.149, 1.17],
      ],
      0.007,
      0.007,
    );
    for (const s of [-1, 1])
      seam(
        trim,
        [
          [s * 0.058, 0.914],
          [s * 0.101, 0.917],
          [s * 0.145, 0.919],
        ],
        0.009,
      );
  } else {
    seam(
      pj ? light : trim,
      [
        [0, waist],
        [0, 0.989],
        [0, 1.054],
      ],
      0.006,
    );
    if (pj) {
      pocket(blend(main, dark, 0.35));
      loft(
        chest,
        light,
        [
          [waist, 0.183, 0.134],
          [waist + 0.009, 0.182, 0.134],
        ],
        32,
      );
    }
    for (const y of [0.976, 1.044, 1.114, 1.181])
      button(y, 0, pj ? accent : gold);
    if (forest) {
      for (const s of [-1, 1])
        seam(
          trim,
          [
            [s * 0.052, 1.018],
            [s * 0.091, 1.035],
            [s * 0.127, 1.054],
          ],
          0.009,
        );
      oval(
        chest,
        gold,
        front(0.121, 1.184, 0.009),
        [0.016, 0.024, 0.01],
        8,
        6,
        -0.56,
        0.42,
      );
    }
  }
}
